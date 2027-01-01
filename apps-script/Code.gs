/**
 * RenewWise - daily reminder digest (Google Apps Script) - reminder job version 3 (1 January 2027), 12 languages
 *
 * Runs every morning, reads RenewWise items from Firestore and sends a push notification for anything
 * overdue, due today or coming up:
 *   - EVERY account (free and premium): push notification to every device they turned push on for (free to send)
 *   - No emails are sent to anyone, and the script has no permission to send email; reminders also show on the app screen
 *   - A problem with one person or one record never stops the others: it is skipped, and people are tried once more at the end
 *   - If someone still could not be reached, the run shows as Failed, so that Google can email you about it
 * To give someone Premium before Play Store billing exists, set their users/{uid} "plan" to "premium" in Firestore.
 *
 * Set these in Apps Script > Project Settings > Script Properties:
 *   PROJECT_ID            (required) your Firebase project ID, e.g. renewwise-12345
 *   APP_URL               (optional) link to your app, e.g. https://yourname.github.io/renewwise/
 *
 * This script must be created with the SAME Google account that owns the Firebase project.
 * It reads Firestore with your own Google permissions, so security rules do not block it.
 */

var DEFAULT_TZ = 'Africa/Lagos';
var RETRY_WAIT_MS = 20000;        // pause before the second try
var STOP_AFTER_MS = 5 * 60000;    // Google stops a run at 6 minutes, so finish tidily before that
var MAX_ITEMS = 1000;             // most records read for one person

// ---------- entry points ----------

/** Run by the daily trigger. Sends each item at most once per day. */
function dailyDigest() {
  runDigest_({ test: false });
}

/** Run this by hand to check everything works. Sends now, even if already sent today. */
function testDigest() {
  var result = runDigest_({ test: true });
  Logger.log('Test finished: ' + JSON.stringify(result));
}

/** Run once to create the 07:00 Africa/Lagos daily trigger (removes old copies first). */
function createDailyTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'dailyDigest') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('dailyDigest').timeBased().atHour(7).nearMinute(0).everyDays(1).inTimezone(DEFAULT_TZ).create();
  Logger.log('Daily trigger created for about 07:00 ' + DEFAULT_TZ + '.');
}

// ---------- main logic ----------

function runDigest_(opts) {
  var started = Date.now();
  var props = PropertiesService.getScriptProperties();
  var projectId = props.getProperty('PROJECT_ID');
  if (!projectId) throw new Error('Set PROJECT_ID in Project Settings > Script Properties first.');
  var appUrl = props.getProperty('APP_URL') || '';
  var late = function () { return Date.now() - started > STOP_AFTER_MS; };

  var users;
  try { users = listUsers_(projectId); }
  catch (e) { Utilities.sleep(RETRY_WAIT_MS); users = listUsers_(projectId); } // a second error ends the run as Failed

  var summary = { usersChecked: users.length, usersDone: 0, usersSkipped: 0, badRecords: 0, itemsIncluded: 0, pushesSent: 0 };
  var waiting = users.map(function (u) { return { user: u, sentTo: {}, items: null }; });

  for (var round = 1; round <= 2 && waiting.length; round++) {
    if (round === 2) {
      if (late()) break;
      Utilities.sleep(RETRY_WAIT_MS);
    }
    waiting = waiting.filter(function (job) {
      if (late()) return true;
      try {
        remindUser_(projectId, job, appUrl, opts, summary);
        summary.usersDone++;
        return false;
      } catch (e) {
        Logger.log('Try ' + round + ', skipped ' + job.user.id + ': ' + String(e && e.message || e).slice(0, 300));
        return true;
      }
    });
  }

  summary.usersSkipped = waiting.length;
  Logger.log('Reminder job finished: ' + JSON.stringify(summary));
  if (waiting.length) {
    throw new Error(waiting.length + ' of ' + users.length + ' people could not be reached today. Everyone else was done.');
  }
  return summary;
}

// Sends one person's reminder. job remembers what was already sent, so that a second try never repeats a notification.
function remindUser_(projectId, job, appUrl, opts, summary) {
  var u = job.user;
  var devices = listDevices_(projectId, u.id);
  if (!devices.length && !job.items) return;

  var today = todayIn_(u.data.timeZone);
  if (!job.items) {
    job.items = dueItems_(projectId, u.id, today).filter(function (it) {
      if ((it.data.status || 'active') !== 'active') return false;
      if (!goodItem_(it)) {
        if (!job.countedBad) summary.badRecords++;
        Logger.log('Left out a badly made record of ' + u.id);
        return false;
      }
      return (opts.test || it.data.lastNotified !== today) && reminderDue_(it.data, today);
    });
    job.countedBad = true;
    summary.itemsIncluded += job.items.length;
  }
  if (!job.items.length) return;

  var groups = { overdue: [], today: [], soon: [] };
  job.items.forEach(function (it) {
    var d = it.data.dueDate;
    if (d < today) groups.overdue.push(it);
    else if (d === today) groups.today.push(it);
    else groups.soon.push(it);
  });
  ['overdue', 'today', 'soon'].forEach(function (k) {
    groups[k].sort(function (a, b) { return a.data.dueDate < b.data.dueDate ? -1 : 1; });
  });

  var push = buildPush_(groups, job.items.length, u.data.language);
  var problem = null;
  devices.forEach(function (dev) {
    if (job.sentTo[dev.id]) return;
    try {
      if (sendPush_(projectId, u.id, dev, push.title, push.body, appUrl)) { job.sentTo[dev.id] = true; summary.pushesSent++; }
    } catch (e) { problem = e; }
  });
  if (Object.keys(job.sentTo).length && !opts.test) markNotified_(projectId, u.id, job.items, today);
  if (problem) throw problem; // one of this person's phones is tried again in the second round
}

function todayIn_(zone) {
  try { if (typeof zone === 'string' && zone) return Utilities.formatDate(new Date(), zone, 'yyyy-MM-dd'); } catch (e) {}
  return Utilities.formatDate(new Date(), DEFAULT_TZ, 'yyyy-MM-dd');
}

// The app always saves a name and a real date. Anything else did not come from the app.
function goodItem_(it) {
  var d = it.data;
  return typeof d.name === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.dueDate) && /^[A-Za-z0-9_-]{1,128}$/.test(it.id);
}

// Items with several reminders (e.g. 90, 30, 7 days) are sent on each reminder date and then daily
// from the last reminder until done. Items with one reminder are sent daily from their reminder date.
function reminderDue_(d, today) {
  var dates = Array.isArray(d.remindDates) ? d.remindDates.slice().sort() : [];
  if (dates.length <= 1) return true;
  if (dates.indexOf(today) >= 0) return true;
  return today >= dates[dates.length - 1];
}

// ---------- Firestore REST helpers ----------

function base_(projectId) {
  return 'https://firestore.googleapis.com/v1/projects/' + projectId + '/databases/(default)/documents';
}

function request_(projectId, url, method, payload) {
  var options = {
    method: method || 'get',
    muteHttpExceptions: true,
    contentType: 'application/json',
    headers: {
      Authorization: 'Bearer ' + ScriptApp.getOAuthToken(),
      'X-Goog-User-Project': projectId // bill API usage to your Firebase project (free quota)
    }
  };
  if (payload) options.payload = JSON.stringify(payload);
  var res = UrlFetchApp.fetch(url, options);
  var code = res.getResponseCode();
  if (code >= 300) throw new Error('Firestore error ' + code + ': ' + res.getContentText().slice(0, 500));
  var text = res.getContentText();
  return text ? JSON.parse(text) : {};
}

function listUsers_(projectId) {
  var out = [], pageToken = '';
  do {
    var url = base_(projectId) + '/users?pageSize=300' + (pageToken ? '&pageToken=' + encodeURIComponent(pageToken) : '');
    var res = request_(projectId, url, 'get');
    (res.documents || []).forEach(function (d) { out.push({ id: idFromName_(d.name), data: decodeFields_(d.fields) }); });
    pageToken = res.nextPageToken || '';
  } while (pageToken);
  return out;
}

// Items whose reminder date has arrived (remindOn <= today).
function dueItems_(projectId, uid, today) {
  var url = base_(projectId) + '/users/' + encodeURIComponent(uid) + ':runQuery';
  var res = request_(projectId, url, 'post', {
    structuredQuery: {
      from: [{ collectionId: 'items' }],
      where: { fieldFilter: { field: { fieldPath: 'remindOn' }, op: 'LESS_THAN_OR_EQUAL', value: { stringValue: today } } },
      limit: MAX_ITEMS
    }
  });
  var out = [];
  (res || []).forEach(function (r) {
    if (r.document) out.push({ id: idFromName_(r.document.name), data: decodeFields_(r.document.fields) });
  });
  return out;
}

// Notes on every item, in one step for up to 400 items, that today's reminder has gone out.
function markNotified_(projectId, uid, items, today) {
  var folder = 'projects/' + projectId + '/databases/(default)/documents/users/' + uid + '/items/';
  for (var i = 0; i < items.length; i += 400) {
    var res = request_(projectId, base_(projectId) + ':batchWrite', 'post', { writes: items.slice(i, i + 400).map(function (it) {
      return { update: { name: folder + it.id, fields: { lastNotified: { stringValue: today } } },
        updateMask: { fieldPaths: ['lastNotified'] }, currentDocument: { exists: true } };
    }) });
    (res.status || []).forEach(function (st) { // 5 and 9 mean the person has just deleted that item
      if (st.code && st.code !== 5 && st.code !== 9) throw new Error('Could not note a sent reminder: ' + st.message);
    });
  }
}

function idFromName_(name) { return name.split('/').pop(); }

function decodeFields_(fields) {
  var out = {};
  Object.keys(fields || {}).forEach(function (k) { out[k] = decodeValue_(fields[k]); });
  return out;
}

function decodeValue_(v) {
  if (v.stringValue !== undefined) return v.stringValue;
  if (v.integerValue !== undefined) return Number(v.integerValue);
  if (v.doubleValue !== undefined) return Number(v.doubleValue);
  if (v.booleanValue !== undefined) return v.booleanValue;
  if (v.timestampValue !== undefined) return v.timestampValue;
  if (v.nullValue !== undefined) return null;
  if (v.mapValue !== undefined) return decodeFields_(v.mapValue.fields);
  if (v.arrayValue !== undefined) return (v.arrayValue.values || []).map(decodeValue_);
  return null;
}

// ---------- message building ----------

function daysBetween_(fromIso, toIso) {
  var a = fromIso.split('-'), b = toIso.split('-');
  return Math.round((Date.UTC(+b[0], b[1] - 1, +b[2]) - Date.UTC(+a[0], a[1] - 1, +a[2])) / 86400000);
}

function niceDate_(iso) {
  var p = iso.split('-');
  var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return Number(p[2]) + ' ' + months[Number(p[1]) - 1] + ' ' + p[0];
}

function money_(amount, currency) {
  var n = Number(amount || 0);
  return (currency || '') + ' ' + n.toLocaleString('en-GB', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

function whenText_(due, today) {
  var d = daysBetween_(today, due);
  if (d === 0) return 'due today';
  if (d === 1) return 'due tomorrow';
  if (d < 0) return Math.abs(d) + ' day' + (d === -1 ? '' : 's') + ' overdue';
  return 'in ' + d + ' days';
}

function escapeHtml_(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

// ---------- Push notifications (Firebase Cloud Messaging) ----------

function listDevices_(projectId, uid) {
  var res = request_(projectId, base_(projectId) + '/users/' + encodeURIComponent(uid) + '/devices?pageSize=50', 'get');
  return (res.documents || []).map(function (d) { return { id: idFromName_(d.name), data: decodeFields_(d.fields) }; })
    .filter(function (d) { return typeof d.data.token === 'string' && d.data.token; });
}

// Notification words: title, overdue, today, coming up. English and French titles are made in buildPush_.
var PUSH_TEXT = {
  en: ['', 'Overdue', 'Today', 'Coming up'],
  fr: ['', 'En retard ', "Aujourd'hui ", 'Bientôt '],
  es: ["Renovaciones que requieren atención: {n}", "Vencidos", "Hoy", "Próximamente"],
  pt: ["Renovações que precisam de atenção: {n}", "Vencidos", "Hoje", "Em breve"],
  de: ["Verlängerungen, die Aufmerksamkeit brauchen: {n}", "Überfällig", "Heute", "Demnächst"],
  tr: ["İlgilenilmesi gereken yenileme: {n}", "Gecikmiş", "Bugün", "Yaklaşan"],
  ru: ["Продления, требующие внимания: {n}", "Просрочено", "Сегодня", "Скоро"],
  id: ["Perpanjangan yang perlu perhatian: {n}", "Terlambat", "Hari ini", "Segera"],
  sw: ["Upyaji unaohitaji kushughulikiwa: {n}", "Zilizochelewa", "Leo", "Zinakuja"],
  ar: ["تجديدات تحتاج إلى انتباهك: {n}", "متأخرة", "اليوم", "قريبًا"],
  hi: ["ध्यान देने योग्य नवीनीकरण: {n}", "देरी", "आज", "आने वाले"],
  zh: ["需要处理的续期：{n}", "已逾期", "今天", "即将到期"]
};

function buildPush_(groups, total, lang) {
  var w = Object.prototype.hasOwnProperty.call(PUSH_TEXT, lang) ? PUSH_TEXT[lang] : PUSH_TEXT.en;
  var title = lang === 'fr' ? total + ' renouvellement' + (total === 1 ? '' : 's') + ' à traiter'
    : w[0] ? w[0].replace('{n}', total)
    : total + (total === 1 ? ' renewal needs attention' : ' renewals need attention');
  var names = groups.overdue.concat(groups.today, groups.soon).slice(0, 3).map(function (it) { return it.data.name.slice(0, 80); });
  var parts = [];
  if (groups.overdue.length) parts.push(w[1] + ': ' + groups.overdue.length);
  if (groups.today.length) parts.push(w[2] + ': ' + groups.today.length);
  if (groups.soon.length) parts.push(w[3] + ': ' + groups.soon.length);
  return { title: title, body: parts.join(' · ') + (names.length ? '\n' + names.join(', ') : '') };
}

// Sends one push. Removes the device record if Google says the token is no longer valid.
// Gives an error for a passing Google problem, so that this phone is tried again.
function sendPush_(projectId, uid, dev, title, body, appUrl) {
  var res = UrlFetchApp.fetch('https://fcm.googleapis.com/v1/projects/' + projectId + '/messages:send', {
    method: 'post', muteHttpExceptions: true, contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), 'X-Goog-User-Project': projectId },
    payload: JSON.stringify({ message: {
      token: dev.data.token,
      webpush: { headers: { Urgency: 'high', TTL: '86400' }, data: { title: title, body: body, url: appUrl || './' } }
    } })
  });
  var code = res.getResponseCode();
  if (code === 200) return true;
  var text = res.getContentText();
  if (code === 404 || text.indexOf('UNREGISTERED') >= 0 || (code === 400 && text.indexOf('registration token') >= 0)) {
    try { request_(projectId, base_(projectId) + '/users/' + encodeURIComponent(uid) + '/devices/' + encodeURIComponent(dev.id), 'delete'); } catch (e) {}
    Logger.log('Removed expired device ' + dev.id);
  } else if (code === 400 || text.indexOf('SENDER_ID_MISMATCH') >= 0) {
    Logger.log('Left out a phone that Google does not accept: ' + text.slice(0, 300));
  } else {
    throw new Error('Push failed (' + code + '): ' + text.slice(0, 300));
  }
  return false;
}
