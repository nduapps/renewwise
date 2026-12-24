/**
 * RenewWise - daily reminder digest (Google Apps Script) - version 2.3.3
 *
 * Runs every morning, reads RenewWise items from Firestore and sends a push notification for anything
 * overdue, due today or coming up:
 *   - EVERY account (free and premium): push notification to every device they turned push on for (free to send)
 *   - No emails are sent to users (removed in 2.3.3); reminders also show on the app screen
 *   - optional Telegram message to the owner
 * To give someone Premium before Play Store billing exists, set their users/{uid} "plan" to "premium" in Firestore.
 *
 * Set these in Apps Script > Project Settings > Script Properties:
 *   PROJECT_ID            (required) your Firebase project ID, e.g. renewwise-12345
 *   APP_URL               (optional) link to your app, e.g. https://yourname.github.io/renewwise/
 *   TELEGRAM_BOT_TOKEN    (optional) from @BotFather
 *   TELEGRAM_CHAT_ID      (optional) your chat ID
 *
 * This script must be created with the SAME Google account that owns the Firebase project.
 * It reads Firestore with your own Google permissions, so security rules do not block it.
 */

var DEFAULT_TZ = 'Africa/Lagos';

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

/** Sends a short Telegram test message, if the Telegram properties are set. */
function testTelegram() {
  var ok = sendTelegram_('RenewWise: Telegram reminders are working.');
  Logger.log(ok ? 'Telegram message sent.' : 'Telegram not set up (check TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID).');
}

// ---------- main logic ----------

function runDigest_(opts) {
  var props = PropertiesService.getScriptProperties();
  var projectId = props.getProperty('PROJECT_ID');
  if (!projectId) throw new Error('Set PROJECT_ID in Project Settings > Script Properties first.');
  var appUrl = props.getProperty('APP_URL') || '';

  var users = listUsers_(projectId);
  var summary = { usersChecked: users.length, itemsIncluded: 0 };

  summary.pushesSent = 0;
  users.forEach(function (u) {
    var isOwner = u.data.plan === 'owner';
    var devices = listDevices_(projectId, u.id);
    if (!devices.length && !isOwner) return;

    var tz = u.data.timeZone || DEFAULT_TZ;
    var today = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
    var items = dueItems_(projectId, u.id, today).filter(function (it) {
      return (it.data.status || 'active') === 'active' && (opts.test || it.data.lastNotified !== today) && reminderDue_(it.data, today);
    });
    if (!items.length) return;

    var groups = { overdue: [], today: [], soon: [] };
    items.forEach(function (it) {
      var d = it.data.dueDate;
      if (d < today) groups.overdue.push(it);
      else if (d === today) groups.today.push(it);
      else groups.soon.push(it);
    });
    ['overdue', 'today', 'soon'].forEach(function (k) {
      groups[k].sort(function (a, b) { return a.data.dueDate < b.data.dueDate ? -1 : 1; });
    });

    if (isOwner) sendTelegram_(buildText_(groups, today, appUrl));

    var push = buildPush_(groups, items.length, u.data.language);
    devices.forEach(function (dev) {
      if (sendPush_(projectId, u.id, dev, push.title, push.body, appUrl)) summary.pushesSent++;
    });

    if (!opts.test) {
      items.forEach(function (it) { markNotified_(projectId, u.id, it.id, today); });
    }
    summary.itemsIncluded += items.length;
  });
  return summary;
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
  var url = base_(projectId) + '/users/' + uid + ':runQuery';
  var res = request_(projectId, url, 'post', {
    structuredQuery: {
      from: [{ collectionId: 'items' }],
      where: { fieldFilter: { field: { fieldPath: 'remindOn' }, op: 'LESS_THAN_OR_EQUAL', value: { stringValue: today } } }
    }
  });
  var out = [];
  (res || []).forEach(function (r) {
    if (r.document) out.push({ id: idFromName_(r.document.name), data: decodeFields_(r.document.fields) });
  });
  return out;
}

function markNotified_(projectId, uid, itemId, today) {
  var url = base_(projectId) + '/users/' + uid + '/items/' + itemId + '?updateMask.fieldPaths=lastNotified';
  request_(projectId, url, 'patch', { fields: { lastNotified: { stringValue: today } } });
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

function buildText_(groups, today, appUrl) {
  var titles = { overdue: 'OVERDUE', today: 'DUE TODAY', soon: 'COMING UP' };
  var lines = ['RenewWise reminders - ' + niceDate_(today)];
  ['overdue', 'today', 'soon'].forEach(function (k) {
    if (!groups[k].length) return;
    lines.push('', titles[k]);
    groups[k].forEach(function (it) {
      var d = it.data;
      lines.push('- ' + d.name + ': ' + niceDate_(d.dueDate) + ' (' + whenText_(d.dueDate, today) + '), ' + money_(d.cost, d.currency));
    });
  });
  if (appUrl) lines.push('', appUrl);
  return lines.join('\n');
}

// ---------- Push notifications (Firebase Cloud Messaging) ----------

function listDevices_(projectId, uid) {
  try {
    var res = request_(projectId, base_(projectId) + '/users/' + uid + '/devices?pageSize=50', 'get');
    return (res.documents || []).map(function (d) { return { id: idFromName_(d.name), data: decodeFields_(d.fields) }; })
      .filter(function (d) { return d.data.token; });
  } catch (e) {
    Logger.log('Could not list devices for ' + uid + ': ' + e.message);
    return [];
  }
}

function buildPush_(groups, total, lang) {
  var fr = lang === 'fr';
  var title = fr ? total + ' renouvellement(s) à traiter' : total + ' renewal' + (total === 1 ? '' : 's') + ' need attention';
  var names = groups.overdue.concat(groups.today, groups.soon).slice(0, 3).map(function (it) { return it.data.name; });
  var parts = [];
  if (groups.overdue.length) parts.push((fr ? 'En retard : ' : 'Overdue: ') + groups.overdue.length);
  if (groups.today.length) parts.push((fr ? "Aujourd'hui : " : 'Today: ') + groups.today.length);
  if (groups.soon.length) parts.push((fr ? 'Bientôt : ' : 'Coming up: ') + groups.soon.length);
  return { title: title, body: parts.join(' · ') + (names.length ? '\n' + names.join(', ') : '') };
}

// Sends one push. Removes the device record if Google says the token is no longer valid.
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
    try { request_(projectId, base_(projectId) + '/users/' + uid + '/devices/' + dev.id, 'delete'); } catch (e) {}
    Logger.log('Removed expired device ' + dev.id);
  } else {
    Logger.log('Push failed (' + code + '): ' + text.slice(0, 300));
  }
  return false;
}

// ---------- Telegram (optional) ----------

function sendTelegram_(text) {
  var props = PropertiesService.getScriptProperties();
  var token = props.getProperty('TELEGRAM_BOT_TOKEN');
  var chatId = props.getProperty('TELEGRAM_CHAT_ID');
  if (!token || !chatId) return false;
  var res = UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
    method: 'post', muteHttpExceptions: true,
    payload: { chat_id: chatId, text: text, disable_web_page_preview: 'true' }
  });
  return res.getResponseCode() === 200;
}
