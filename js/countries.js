// countries.js - every country with its usual currency and time zones, and a guess of the person's own country.
// One line per country: code | name | currency | time zones (the most used one first).
// The name is what is saved in the profile, so do not change the spelling. Screens show it in the person's language.
const LIST = `
AF|Afghanistan|AFN|Asia/Kabul
AX|Åland Islands|EUR|Europe/Mariehamn
AL|Albania|ALL|Europe/Tirane
DZ|Algeria|DZD|Africa/Algiers
AS|American Samoa|USD|Pacific/Pago_Pago
AD|Andorra|EUR|Europe/Andorra
AO|Angola|AOA|Africa/Luanda
AI|Anguilla|XCD|America/Anguilla
AG|Antigua & Barbuda|XCD|America/Antigua
AR|Argentina|ARS|America/Argentina/Buenos_Aires,America/Argentina/Cordoba,America/Argentina/Salta,America/Argentina/Jujuy,America/Argentina/Tucuman,America/Argentina/Catamarca,America/Argentina/La_Rioja,America/Argentina/San_Juan,America/Argentina/Mendoza,America/Argentina/San_Luis,America/Argentina/Rio_Gallegos,America/Argentina/Ushuaia
AM|Armenia|AMD|Asia/Yerevan
AW|Aruba|AWG|America/Aruba
AU|Australia|AUD|Australia/Sydney,Australia/Lord_Howe,Antarctica/Macquarie,Australia/Hobart,Australia/Melbourne,Australia/Broken_Hill,Australia/Brisbane,Australia/Lindeman,Australia/Adelaide,Australia/Darwin,Australia/Perth,Australia/Eucla
AT|Austria|EUR|Europe/Vienna
AZ|Azerbaijan|AZN|Asia/Baku
BS|Bahamas|BSD|America/Nassau
BH|Bahrain|BHD|Asia/Bahrain
BD|Bangladesh|BDT|Asia/Dhaka
BB|Barbados|BBD|America/Barbados
BY|Belarus|BYN|Europe/Minsk
BE|Belgium|EUR|Europe/Brussels
BZ|Belize|BZD|America/Belize
BJ|Benin|XOF|Africa/Porto-Novo
BM|Bermuda|BMD|Atlantic/Bermuda
BT|Bhutan|BTN|Asia/Thimphu
BO|Bolivia|BOB|America/La_Paz
BA|Bosnia & Herzegovina|BAM|Europe/Sarajevo
BW|Botswana|BWP|Africa/Gaborone
BR|Brazil|BRL|America/Sao_Paulo,America/Noronha,America/Belem,America/Fortaleza,America/Recife,America/Araguaina,America/Maceio,America/Bahia,America/Campo_Grande,America/Cuiaba,America/Santarem,America/Porto_Velho,America/Boa_Vista,America/Manaus,America/Eirunepe,America/Rio_Branco
VG|British Virgin Islands|USD|America/Tortola
BN|Brunei|BND|Asia/Brunei
BG|Bulgaria|EUR|Europe/Sofia
BF|Burkina Faso|XOF|Africa/Ouagadougou
BI|Burundi|BIF|Africa/Bujumbura
KH|Cambodia|KHR|Asia/Phnom_Penh
CM|Cameroon|XAF|Africa/Douala
CA|Canada|CAD|America/Toronto,America/St_Johns,America/Halifax,America/Glace_Bay,America/Moncton,America/Goose_Bay,America/Blanc-Sablon,America/Iqaluit,America/Atikokan,America/Winnipeg,America/Resolute,America/Rankin_Inlet,America/Regina,America/Swift_Current,America/Edmonton,America/Cambridge_Bay,America/Inuvik,America/Vancouver,America/Creston,America/Dawson_Creek,America/Fort_Nelson,America/Whitehorse,America/Dawson
CV|Cape Verde|CVE|Atlantic/Cape_Verde
BQ|Caribbean Netherlands|USD|America/Kralendijk
KY|Cayman Islands|KYD|America/Cayman
CF|Central African Republic|XAF|Africa/Bangui
TD|Chad|XAF|Africa/Ndjamena
CL|Chile|CLP|America/Santiago,America/Coyhaique,America/Punta_Arenas,Pacific/Easter
CN|China|CNY|Asia/Shanghai,Asia/Urumqi
CX|Christmas Island|AUD|Indian/Christmas
CC|Cocos (Keeling) Islands|AUD|Indian/Cocos
CO|Colombia|COP|America/Bogota
KM|Comoros|KMF|Indian/Comoro
CG|Congo - Brazzaville|XAF|Africa/Brazzaville
CD|Congo - Kinshasa|CDF|Africa/Kinshasa,Africa/Lubumbashi
CK|Cook Islands|NZD|Pacific/Rarotonga
CR|Costa Rica|CRC|America/Costa_Rica
CI|Côte d'Ivoire|XOF|Africa/Abidjan
HR|Croatia|EUR|Europe/Zagreb
CU|Cuba|CUP|America/Havana
CW|Curaçao|XCG|America/Curacao
CY|Cyprus|EUR|Asia/Nicosia,Asia/Famagusta
CZ|Czechia|CZK|Europe/Prague
DK|Denmark|DKK|Europe/Copenhagen
DJ|Djibouti|DJF|Africa/Djibouti
DM|Dominica|XCD|America/Dominica
DO|Dominican Republic|DOP|America/Santo_Domingo
EC|Ecuador|USD|America/Guayaquil,Pacific/Galapagos
EG|Egypt|EGP|Africa/Cairo
SV|El Salvador|USD|America/El_Salvador
GQ|Equatorial Guinea|XAF|Africa/Malabo
ER|Eritrea|ERN|Africa/Asmara
EE|Estonia|EUR|Europe/Tallinn
SZ|Eswatini|SZL|Africa/Mbabane
ET|Ethiopia|ETB|Africa/Addis_Ababa
FK|Falkland Islands|FKP|Atlantic/Stanley
FO|Faroe Islands|DKK|Atlantic/Faroe
FJ|Fiji|FJD|Pacific/Fiji
FI|Finland|EUR|Europe/Helsinki
FR|France|EUR|Europe/Paris
GF|French Guiana|EUR|America/Cayenne
PF|French Polynesia|XPF|Pacific/Tahiti,Pacific/Marquesas,Pacific/Gambier
GA|Gabon|XAF|Africa/Libreville
GM|Gambia|GMD|Africa/Banjul
GE|Georgia|GEL|Asia/Tbilisi
DE|Germany|EUR|Europe/Berlin,Europe/Busingen
GH|Ghana|GHS|Africa/Accra
GI|Gibraltar|GIP|Europe/Gibraltar
GR|Greece|EUR|Europe/Athens
GL|Greenland|DKK|America/Nuuk,America/Danmarkshavn,America/Scoresbysund,America/Thule
GD|Grenada|XCD|America/Grenada
GP|Guadeloupe|EUR|America/Guadeloupe
GU|Guam|USD|Pacific/Guam
GT|Guatemala|GTQ|America/Guatemala
GG|Guernsey|GBP|Europe/Guernsey
GN|Guinea|GNF|Africa/Conakry
GW|Guinea-Bissau|XOF|Africa/Bissau
GY|Guyana|GYD|America/Guyana
HT|Haiti|HTG|America/Port-au-Prince
HN|Honduras|HNL|America/Tegucigalpa
HK|Hong Kong SAR China|HKD|Asia/Hong_Kong
HU|Hungary|HUF|Europe/Budapest
IS|Iceland|ISK|Atlantic/Reykjavik
IN|India|INR|Asia/Kolkata
ID|Indonesia|IDR|Asia/Jakarta,Asia/Pontianak,Asia/Makassar,Asia/Jayapura
IR|Iran|IRR|Asia/Tehran
IQ|Iraq|IQD|Asia/Baghdad
IE|Ireland|EUR|Europe/Dublin
IM|Isle of Man|GBP|Europe/Isle_of_Man
IL|Israel|ILS|Asia/Jerusalem
IT|Italy|EUR|Europe/Rome
JM|Jamaica|JMD|America/Jamaica
JP|Japan|JPY|Asia/Tokyo
JE|Jersey|GBP|Europe/Jersey
JO|Jordan|JOD|Asia/Amman
KZ|Kazakhstan|KZT|Asia/Almaty,Asia/Qyzylorda,Asia/Qostanay,Asia/Aqtobe,Asia/Aqtau,Asia/Atyrau,Asia/Oral
KE|Kenya|KES|Africa/Nairobi
KI|Kiribati|AUD|Pacific/Tarawa,Pacific/Kanton,Pacific/Kiritimati
XK|Kosovo|EUR|Europe/Belgrade
KW|Kuwait|KWD|Asia/Kuwait
KG|Kyrgyzstan|KGS|Asia/Bishkek
LA|Laos|LAK|Asia/Vientiane
LV|Latvia|EUR|Europe/Riga
LB|Lebanon|LBP|Asia/Beirut
LS|Lesotho|LSL|Africa/Maseru
LR|Liberia|LRD|Africa/Monrovia
LY|Libya|LYD|Africa/Tripoli
LI|Liechtenstein|CHF|Europe/Vaduz
LT|Lithuania|EUR|Europe/Vilnius
LU|Luxembourg|EUR|Europe/Luxembourg
MO|Macao SAR China|MOP|Asia/Macau
MG|Madagascar|MGA|Indian/Antananarivo
MW|Malawi|MWK|Africa/Blantyre
MY|Malaysia|MYR|Asia/Kuala_Lumpur,Asia/Kuching
MV|Maldives|MVR|Indian/Maldives
ML|Mali|XOF|Africa/Bamako
MT|Malta|EUR|Europe/Malta
MH|Marshall Islands|USD|Pacific/Majuro,Pacific/Kwajalein
MQ|Martinique|EUR|America/Martinique
MR|Mauritania|MRU|Africa/Nouakchott
MU|Mauritius|MUR|Indian/Mauritius
YT|Mayotte|EUR|Indian/Mayotte
MX|Mexico|MXN|America/Mexico_City,America/Cancun,America/Merida,America/Monterrey,America/Matamoros,America/Chihuahua,America/Ciudad_Juarez,America/Ojinaga,America/Mazatlan,America/Bahia_Banderas,America/Hermosillo,America/Tijuana
FM|Micronesia|USD|Pacific/Pohnpei,Pacific/Chuuk,Pacific/Kosrae
MD|Moldova|MDL|Europe/Chisinau
MC|Monaco|EUR|Europe/Monaco
MN|Mongolia|MNT|Asia/Ulaanbaatar,Asia/Hovd
ME|Montenegro|EUR|Europe/Podgorica
MS|Montserrat|XCD|America/Montserrat
MA|Morocco|MAD|Africa/Casablanca
MZ|Mozambique|MZN|Africa/Maputo
MM|Myanmar (Burma)|MMK|Asia/Yangon
NA|Namibia|NAD|Africa/Windhoek
NR|Nauru|AUD|Pacific/Nauru
NP|Nepal|NPR|Asia/Kathmandu
NL|Netherlands|EUR|Europe/Amsterdam
NC|New Caledonia|XPF|Pacific/Noumea
NZ|New Zealand|NZD|Pacific/Auckland,Pacific/Chatham
NI|Nicaragua|NIO|America/Managua
NE|Niger|XOF|Africa/Niamey
NG|Nigeria|NGN|Africa/Lagos
NU|Niue|NZD|Pacific/Niue
NF|Norfolk Island|AUD|Pacific/Norfolk
KP|North Korea|KPW|Asia/Pyongyang
MK|North Macedonia|MKD|Europe/Skopje
MP|Northern Mariana Islands|USD|Pacific/Saipan
NO|Norway|NOK|Europe/Oslo
OM|Oman|OMR|Asia/Muscat
PK|Pakistan|PKR|Asia/Karachi
PW|Palau|USD|Pacific/Palau
PS|Palestinian Territories|ILS|Asia/Gaza,Asia/Hebron
PA|Panama|PAB|America/Panama
PG|Papua New Guinea|PGK|Pacific/Port_Moresby,Pacific/Bougainville
PY|Paraguay|PYG|America/Asuncion
PE|Peru|PEN|America/Lima
PH|Philippines|PHP|Asia/Manila
PN|Pitcairn Islands|NZD|Pacific/Pitcairn
PL|Poland|PLN|Europe/Warsaw
PT|Portugal|EUR|Europe/Lisbon,Atlantic/Madeira,Atlantic/Azores
PR|Puerto Rico|USD|America/Puerto_Rico
QA|Qatar|QAR|Asia/Qatar
RE|Réunion|EUR|Indian/Reunion
RO|Romania|RON|Europe/Bucharest
RU|Russia|RUB|Europe/Moscow,Europe/Kaliningrad,Europe/Kirov,Europe/Volgograd,Europe/Astrakhan,Europe/Saratov,Europe/Ulyanovsk,Europe/Samara,Asia/Yekaterinburg,Asia/Omsk,Asia/Novosibirsk,Asia/Barnaul,Asia/Tomsk,Asia/Novokuznetsk,Asia/Krasnoyarsk,Asia/Irkutsk,Asia/Chita,Asia/Yakutsk,Asia/Khandyga,Asia/Vladivostok,Asia/Ust-Nera,Asia/Magadan,Asia/Sakhalin,Asia/Srednekolymsk,Asia/Kamchatka,Asia/Anadyr
RW|Rwanda|RWF|Africa/Kigali
WS|Samoa|WST|Pacific/Apia
SM|San Marino|EUR|Europe/San_Marino
ST|São Tomé & Príncipe|STN|Africa/Sao_Tome
SA|Saudi Arabia|SAR|Asia/Riyadh
SN|Senegal|XOF|Africa/Dakar
RS|Serbia|RSD|Europe/Belgrade
SC|Seychelles|SCR|Indian/Mahe
SL|Sierra Leone|SLE|Africa/Freetown
SG|Singapore|SGD|Asia/Singapore
SX|Sint Maarten|XCG|America/Lower_Princes
SK|Slovakia|EUR|Europe/Bratislava
SI|Slovenia|EUR|Europe/Ljubljana
SB|Solomon Islands|SBD|Pacific/Guadalcanal
SO|Somalia|SOS|Africa/Mogadishu
ZA|South Africa|ZAR|Africa/Johannesburg
KR|South Korea|KRW|Asia/Seoul
SS|South Sudan|SSP|Africa/Juba
ES|Spain|EUR|Europe/Madrid,Africa/Ceuta,Atlantic/Canary
LK|Sri Lanka|LKR|Asia/Colombo
BL|St. Barthélemy|EUR|America/St_Barthelemy
SH|St. Helena|SHP|Atlantic/St_Helena
KN|St. Kitts & Nevis|XCD|America/St_Kitts
LC|St. Lucia|XCD|America/St_Lucia
MF|St. Martin|EUR|America/Marigot
PM|St. Pierre & Miquelon|EUR|America/Miquelon
VC|St. Vincent & Grenadines|XCD|America/St_Vincent
SD|Sudan|SDG|Africa/Khartoum
SR|Suriname|SRD|America/Paramaribo
SJ|Svalbard & Jan Mayen|NOK|Arctic/Longyearbyen
SE|Sweden|SEK|Europe/Stockholm
CH|Switzerland|CHF|Europe/Zurich
SY|Syria|SYP|Asia/Damascus
TW|Taiwan|TWD|Asia/Taipei
TJ|Tajikistan|TJS|Asia/Dushanbe
TZ|Tanzania|TZS|Africa/Dar_es_Salaam
TH|Thailand|THB|Asia/Bangkok
TL|Timor-Leste|USD|Asia/Dili
TG|Togo|XOF|Africa/Lome
TK|Tokelau|NZD|Pacific/Fakaofo
TO|Tonga|TOP|Pacific/Tongatapu
TT|Trinidad & Tobago|TTD|America/Port_of_Spain
TN|Tunisia|TND|Africa/Tunis
TR|Türkiye|TRY|Europe/Istanbul
TM|Turkmenistan|TMT|Asia/Ashgabat
TC|Turks & Caicos Islands|USD|America/Grand_Turk
TV|Tuvalu|AUD|Pacific/Funafuti
VI|U.S. Virgin Islands|USD|America/St_Thomas
UG|Uganda|UGX|Africa/Kampala
UA|Ukraine|UAH|Europe/Kyiv,Europe/Simferopol
AE|United Arab Emirates|AED|Asia/Dubai
GB|United Kingdom|GBP|Europe/London
US|United States|USD|America/New_York,America/Detroit,America/Kentucky/Louisville,America/Kentucky/Monticello,America/Indiana/Indianapolis,America/Indiana/Vincennes,America/Indiana/Winamac,America/Indiana/Marengo,America/Indiana/Petersburg,America/Indiana/Vevay,America/Chicago,America/Indiana/Tell_City,America/Indiana/Knox,America/Menominee,America/North_Dakota/Center,America/North_Dakota/New_Salem,America/North_Dakota/Beulah,America/Denver,America/Boise,America/Phoenix,America/Los_Angeles,America/Anchorage,America/Juneau,America/Sitka,America/Metlakatla,America/Yakutat,America/Nome,America/Adak,Pacific/Honolulu
UY|Uruguay|UYU|America/Montevideo
UZ|Uzbekistan|UZS|Asia/Tashkent,Asia/Samarkand
VU|Vanuatu|VUV|Pacific/Efate
VA|Vatican City|EUR|Europe/Vatican
VE|Venezuela|VES|America/Caracas
VN|Vietnam|VND|Asia/Ho_Chi_Minh
WF|Wallis & Futuna|XPF|Pacific/Wallis
EH|Western Sahara|MAD|Africa/El_Aaiun
YE|Yemen|YER|Asia/Aden
ZM|Zambia|ZMW|Africa/Lusaka
ZW|Zimbabwe|USD|Africa/Harare
`;

// Older names that some phones still use for the same time zones
const OLD_ZONES = `
America/Buenos_Aires=America/Argentina/Buenos_Aires America/Cordoba=America/Argentina/Cordoba America/Jujuy=America/Argentina/Jujuy
America/Catamarca=America/Argentina/Catamarca America/Mendoza=America/Argentina/Mendoza America/Coral_Harbour=America/Atikokan
Africa/Asmera=Africa/Asmara Pacific/Ponape=Pacific/Pohnpei Pacific/Truk=Pacific/Chuuk Atlantic/Faeroe=Atlantic/Faroe America/Godthab=America/Nuuk
Asia/Calcutta=Asia/Kolkata Pacific/Enderbury=Pacific/Kanton Asia/Rangoon=Asia/Yangon Asia/Katmandu=Asia/Kathmandu Europe/Kiev=Europe/Kyiv
America/Louisville=America/Kentucky/Louisville America/Indianapolis=America/Indiana/Indianapolis Asia/Saigon=Asia/Ho_Chi_Minh
Australia/ACT=Australia/Sydney Australia/LHI=Australia/Lord_Howe Australia/NSW=Australia/Sydney Australia/North=Australia/Darwin
Australia/Queensland=Australia/Brisbane Australia/South=Australia/Adelaide Australia/Tasmania=Australia/Hobart Australia/Victoria=Australia/Melbourne
Australia/West=Australia/Perth Australia/Yancowinna=Australia/Broken_Hill America/Knox_IN=America/Indiana/Knox Pacific/Samoa=Pacific/Pago_Pago
America/Argentina/ComodRivadavia=America/Argentina/Catamarca America/Atka=America/Adak America/Ensenada=America/Tijuana
America/Fort_Wayne=America/Indiana/Indianapolis America/Montreal=America/Toronto America/Nipigon=America/Toronto America/Pangnirtung=America/Iqaluit
America/Porto_Acre=America/Rio_Branco America/Rainy_River=America/Winnipeg America/Rosario=America/Argentina/Cordoba
America/Santa_Isabel=America/Tijuana America/Shiprock=America/Denver America/Thunder_Bay=America/Toronto America/Yellowknife=America/Edmonton
Asia/Choibalsan=Asia/Ulaanbaatar Asia/Chongqing=Asia/Shanghai Asia/Harbin=Asia/Shanghai Asia/Kashgar=Asia/Urumqi Asia/Tel_Aviv=Asia/Jerusalem
Australia/Canberra=Australia/Sydney Australia/Currie=Australia/Hobart Europe/Belfast=Europe/London Europe/Tiraspol=Europe/Chisinau
Europe/Uzhgorod=Europe/Kyiv Europe/Zaporozhye=Europe/Kyiv Pacific/Johnston=Pacific/Honolulu Asia/Ashkhabad=Asia/Ashgabat Asia/Chungking=Asia/Shanghai
Asia/Dacca=Asia/Dhaka Asia/Istanbul=Europe/Istanbul Asia/Macao=Asia/Macau Asia/Thimbu=Asia/Thimphu Asia/Ujung_Pandang=Asia/Makassar
Asia/Ulan_Bator=Asia/Ulaanbaatar Europe/Nicosia=Asia/Nicosia Africa/Timbuktu=Africa/Bamako America/Virgin=America/St_Thomas
Atlantic/Jan_Mayen=Europe/Oslo Pacific/Yap=Pacific/Chuuk
`;

export const COUNTRIES = LIST.trim().split("\n").map(line => {
  const [code, name, currency, zones] = line.split("|");
  return { code, name, currency, zones: zones.split(","), tz: zones.split(",")[0] };
});

export function countryByName(name) {
  return COUNTRIES.find(c => c.name === name) || null;
}

// The country this phone is set up for: from its time zone, or else from its language setting (en-GB gives GB).
// Returns { name, currency, tz } with the phone's own time zone, or null when neither says.
let found;
export function detectCountry() {
  if (found !== undefined) return found;
  let zone = "", region = "";
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
  try { region = new Intl.Locale(navigator.language).region || ""; } catch (e) {}
  const old = OLD_ZONES.trim().split(/\s+/).map(p => p.split("=")).find(p => p[0] === zone);
  const c = COUNTRIES.find(x => x.zones.includes(old ? old[1] : zone)) || COUNTRIES.find(x => x.code === region);
  found = c ? { code: c.code, name: c.name, currency: c.currency, tz: zone.includes("/") ? zone : c.tz } : null;
  return found;
}
