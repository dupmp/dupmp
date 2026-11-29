/**
 * ═══════════════════════════════════════════════════════════════════════
 * পটুয়াখালী জেলা পুলিশ — দুমকি উপজেলা পুলিশ সদস্য তথ্য ও ব্যবস্থাপনা সিস্টেম
 * Database: Dumki Police Member Database
 * File: Code.gs (Core Entry, Constants, Caching Engine, PIMS Schema, Bootstrap)
 * ═══════════════════════════════════════════════════════════════════════
 */

const APP_TITLE = 'Dumki Upzila Police Member Protal (DUPMP)';
const DB_NAME   = 'Dumki Upzila Police Member Protal (DUPMP)';
const WHATSAPP_GROUP_URL = 'https://chat.whatsapp.com/IzEzkOW7gQD0JtsxDjq25L';
const BRAND_LOGO_DATA_URL = 'data:image/jpeg;base64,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';

const SHEETS = {
  MEMBERS: 'Members',
  RETIRED: 'Retired_Members',
  TRASH: 'Trash_Members',
  PENDING_REG: 'Pending_Registrations',
  CHANGE_REQ: 'Change_Requests',
  USER_ACCESS: 'User_Access',
  UNITS_MASTER: 'Units_Master',
  ADDRESS_MASTER: 'Address_Master',
  POSTING_HISTORY: 'Posting_History',
  ACTIVITY_LOG: 'Activity_Log',
  EDIT_HISTORY: 'Edit_History',
  NEWS: 'News',
  MESSAGES: 'Messages',
  POLLS: 'Polls',
  VOTES: 'Votes'
};

const DRIVE_FOLDERS = {
  PHOTOS: 'DumkiPolice_Photos',
  SIGNATURES: 'DumkiPolice_Signatures'
};

const DEFAULT_DISTRICT = 'পটুয়াখালী';
const DEFAULT_THANA    = 'দুমকি';
const DEFAULT_DIVISION = 'বরিশাল';

const POLICE_RANKS = [
  'আইজিপি',
  'অ্যাডিশনাল আইজি',
  'ডিআইজি',
  'অ্যাডিশনাল ডিআইজি',
  'এসপি',
  'অ্যাডিশনাল এসপি',
  'এএসপি',
  'ইন্সপেক্টর (সশস্ত্র)',
  'ইন্সপেক্টর (নিরস্ত্র)',
  'ইন্সপেক্টর (টিটি)',
  'এসআই (সশস্ত্র)',
  'এসআই (নিরস্ত্র)',
  'সার্জেন্ট',
  'টিএসআই',
  'এএসআই (নিরস্ত্র)',
  'এএসআই (সশস্ত্র)',
  'এটিএসআই',
  'নায়েক',
  'কনস্টেবল'
];

const MEMBER_HEADERS = [
  'BP_Number', 'Name_BN', 'Name_EN', 'Rank', 'Designation', 'Brush_No',
  'Main_Unit', 'Unit', 'Sub_Unit', 'Attached_Unit',
  'Mobile', 'Official_Mobile', 'Blood_Group', 'Gender', 'Religion',
  'Recruitment_Date', 'Joining_Rank', 'Unit_Join_Date', 'Promotion_Date',
  'BCS_Batch', 'Retirement_Date', 'Home_District', 'Duty_Comment',
  'Present_Division', 'Present_District', 'Present_Thana', 'Present_Union', 'Present_Village', 'Present_Ward', 'Present_PostOffice', 'Present_PostCode',
  'Perm_Division', 'Perm_District', 'Perm_Thana', 'Perm_Union', 'Perm_Village', 'Perm_Ward', 'Perm_PostOffice', 'Perm_PostCode',
  'NID_No', 'DOB', 'Height', 'Weight', 'Identification_Mark', 'Ethnic_Minority',
  'Father_Name', 'Mother_Name', 'Marital_Status', 'Spouse_Name', 'Spouse_District', 'Emergency_Contact', 'Personal_Email',
  'Education_JSON', 'Family_JSON', 'Training_JSON', 'Experience_JSON',
  'Photo_File_ID', 'Photo_Uploaded_By_Member', 'Signature_File_ID',
  'Account_Status', 'Approved_By', 'Approved_At', 'Created_At', 'Updated_At'
];

const RETIRED_HEADERS = MEMBER_HEADERS.concat(['Retired_Date', 'Retired_Order_No', 'Retired_Remarks', 'Retired_By', 'Recorded_At']);
const TRASH_HEADERS   = MEMBER_HEADERS.concat(['Deleted_By', 'Deleted_At', 'Delete_Reason']);

const PENDING_REG_HEADERS = [
  'Request_ID', 'BP_Number', 'Name_BN', 'Rank', 'Main_Unit', 'Unit', 'Sub_Unit',
  'Mobile', 'Submitted_Data_JSON', 'Temp_Photo_File_ID', 'Status',
  'Requested_At', 'Reviewed_By', 'Reviewed_At', 'Admin_Remarks'
];

const CHANGE_REQ_HEADERS = [
  'Request_ID', 'BP_Number', 'Request_Type', 'Summary_Title', 'Before_JSON', 'After_JSON',
  'Reason', 'Status', 'Requested_At', 'Approved_By', 'Approved_At', 'Admin_Remarks'
];

const USER_ACCESS_HEADERS = [
  'BP_Number', 'Name_BN', 'Password_Hash', 'Password_Salt', 'Role',
  'Permissions_JSON', 'Status', 'Failed_Attempts', 'Lock_Until',
  'Trusted_Devices_JSON', 'Last_Login', 'Created_At', 'Updated_At'
];

const UNITS_MASTER_HEADERS = [
  'Unit_ID', 'Main_Unit', 'Unit_Name', 'Normalized_Key', 'Is_Active', 'Created_By', 'Created_At'
];

const ADDRESS_MASTER_HEADERS = [
  'Address_ID', 'Division', 'District', 'Upazila_Thana', 'Union',
  'Village', 'Ward_No', 'Post_Office', 'Post_Code', 'Normalized_Key', 'Created_At'
];

const POSTING_HISTORY_HEADERS = [
  'History_ID', 'BP_Number', 'From_Main_Unit', 'From_Unit', 'From_Sub_Unit',
  'To_Main_Unit', 'To_Unit', 'To_Sub_Unit', 'Posting_Rank', 'Order_No', 'Effective_Date', 'Leave_Date', 'Approved_By', 'Recorded_At'
];

const ACTIVITY_LOG_HEADERS = [
  'Log_ID', 'Timestamp', 'Actor_BP', 'Actor_Name', 'Actor_Role', 'Action_Type', 'Target_BP', 'Details'
];

const EDIT_HISTORY_HEADERS = [
  'Edit_ID', 'Timestamp', 'Actor_BP', 'Target_BP', 'Changed_Fields_JSON', 'Before_JSON', 'After_JSON', 'Reason'
];

const NEWS_HEADERS = ['News_ID', 'Title', 'Body', 'Priority', 'Is_Active', 'Created_By', 'Created_At'];
const MESSAGES_HEADERS = ['Msg_ID', 'Channel', 'Sender_BP', 'Sender_Name', 'Sender_Rank', 'Target_BP', 'Mention_BP', 'Text', 'Image_File_ID', 'Created_At'];
const POLLS_HEADERS = ['Poll_ID', 'Question', 'Options_JSON', 'Is_Active', 'Created_By', 'Created_At'];
const VOTES_HEADERS = ['Vote_ID', 'Poll_ID', 'Voter_BP', 'Option_Index', 'Voted_At'];

/* ── ইন-মেমরি ও ScriptCache চাঙ্কড ক্যাশিং ইঞ্জিন ── */
const _MEM_SHEET_CACHE = {};

function getCacheVersion_() {
  try {
    return PropertiesService.getScriptProperties().getProperty('DB_VERSION') || '1';
  } catch (e) {
    return '1';
  }
}

function bumpCacheVersion_() {
  Object.keys(_MEM_SHEET_CACHE).forEach(function (k) { delete _MEM_SHEET_CACHE[k]; });
  try {
    const props = PropertiesService.getScriptProperties();
    const cur = Number(props.getProperty('DB_VERSION') || '1');
    props.setProperty('DB_VERSION', String(cur + 1));
  } catch (e) {}
}

function cacheGetJson_(key) {
  try {
    const cache = CacheService.getScriptCache();
    const metaRaw = cache.get(key + '_META');
    if (metaRaw) {
      const meta = JSON.parse(metaRaw);
      const keys = [];
      for (let i = 0; i < meta.chunks; i++) keys.push(key + '_' + i);
      const parts = cache.getAll(keys);
      let joined = '';
      for (let i = 0; i < meta.chunks; i++) {
        if (!parts[keys[i]]) return null;
        joined += parts[keys[i]];
      }
      return JSON.parse(joined);
    }
    const single = cache.get(key);
    return single ? JSON.parse(single) : null;
  } catch (e) {
    return null;
  }
}

function cachePutJson_(key, obj, ttlSec) {
  try {
    const cache = CacheService.getScriptCache();
    const ttl = ttlSec || 300;
    const raw = JSON.stringify(obj);
    if (raw.length <= 90000) {
      cache.put(key, raw, ttl);
      return;
    }
    const chunkSize = 85000;
    const chunks = Math.ceil(raw.length / chunkSize);
    if (chunks > 12) return;
    const batch = {};
    for (let i = 0; i < chunks; i++) {
      batch[key + '_' + i] = raw.slice(i * chunkSize, (i + 1) * chunkSize);
    }
    batch[key + '_META'] = JSON.stringify({ chunks: chunks });
    cache.putAll(batch, ttl);
  } catch (e) {}
}

function doGet() {
  return HtmlService.createTemplateFromFile('index')
    .evaluate()
    .setTitle(APP_TITLE)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

function getSs_() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function ensureSheet_(name, headers) {
  const ss = getSs_();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (headers && headers.length) {
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#1e293b').setFontColor('#f8fafc');
      sheet.setFrozenRows(1);
    } else if (sheet.getLastColumn() < headers.length) {
      const existingHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
      headers.forEach(function (h) {
        if (existingHeaders.indexOf(h) === -1) {
          sheet.insertColumnAfter(sheet.getLastColumn());
          sheet.getRange(1, sheet.getLastColumn()).setValue(h).setFontWeight('bold').setBackground('#1e293b').setFontColor('#f8fafc');
        }
      });
    }
  }
  return sheet;
}

function setupDatabase() {
  ensureSheet_(SHEETS.MEMBERS, MEMBER_HEADERS);
  ensureSheet_(SHEETS.RETIRED, RETIRED_HEADERS);
  ensureSheet_(SHEETS.TRASH, TRASH_HEADERS);
  ensureSheet_(SHEETS.PENDING_REG, PENDING_REG_HEADERS);
  ensureSheet_(SHEETS.CHANGE_REQ, CHANGE_REQ_HEADERS);
  ensureSheet_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS);
  ensureSheet_(SHEETS.UNITS_MASTER, UNITS_MASTER_HEADERS);
  ensureSheet_(SHEETS.ADDRESS_MASTER, ADDRESS_MASTER_HEADERS);
  ensureSheet_(SHEETS.POSTING_HISTORY, POSTING_HISTORY_HEADERS);
  ensureSheet_(SHEETS.ACTIVITY_LOG, ACTIVITY_LOG_HEADERS);
  ensureSheet_(SHEETS.EDIT_HISTORY, EDIT_HISTORY_HEADERS);
  ensureSheet_(SHEETS.NEWS, NEWS_HEADERS);
  ensureSheet_(SHEETS.MESSAGES, MESSAGES_HEADERS);
  ensureSheet_(SHEETS.POLLS, POLLS_HEADERS);
  ensureSheet_(SHEETS.VOTES, VOTES_HEADERS);

  getOrCreatePrivateFolder_(DRIVE_FOLDERS.PHOTOS);
  getOrCreatePrivateFolder_(DRIVE_FOLDERS.SIGNATURES);

  seedDefaultUnits_();
  seedDefaultAddresses_();
  seedDefaultNews_();
  bumpCacheVersion_();

  return { success: true, message: 'ডাটাবেজ ও শিট কাঠামো সফলভাবে তৈরি হয়েছে।' };
}

function initializeFirstSuperAdmin(bpNumber, nameBn, mobile, password) {
  ensureSheet_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS);
  ensureSheet_(SHEETS.MEMBERS, MEMBER_HEADERS);

  const users = sheetToObjects_(SHEETS.USER_ACCESS);
  const existingSuper = users.some(function (u) { return u.Role === 'super_admin' && u.Status === 'Active'; });
  if (existingSuper) {
    return { success: false, message: 'সিস্টেমে ইতোমধ্যে সক্রিয় সুপার এডমিন রয়েছে।' };
  }

  const bp = normalizeBp_(bpNumber);
  if (!bp || !nameBn || !password || String(password).length < 6) {
    return { success: false, message: 'সঠিক BP নম্বর, নাম ও কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন।' };
  }

  const now = nowIso_();
  const salt = Utilities.getUuid().replace(/-/g, '').slice(0, 16);
  const hash = hashPassword_(password, salt);

  appendObjectRow_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, {
    BP_Number: bp,
    Name_BN: normText_(nameBn),
    Password_Hash: hash,
    Password_Salt: salt,
    Role: 'super_admin',
    Permissions_JSON: JSON.stringify(['ALL']),
    Status: 'Active',
    Failed_Attempts: 0,
    Lock_Until: '',
    Trusted_Devices_JSON: '[]',
    Last_Login: '',
    Created_At: now,
    Updated_At: now
  });

  appendObjectRow_(SHEETS.MEMBERS, MEMBER_HEADERS, {
    BP_Number: bp,
    Name_BN: normText_(nameBn),
    Rank: 'এসআই (নিরস্ত্র)',
    Designation: 'সুপার এডমিন',
    Main_Unit: 'জেলা পুলিশ, পটুয়াখালী',
    Unit: 'দুমকি থানা',
    Sub_Unit: 'প্রশাসন',
    Mobile: normalizeMobile_(mobile || ''),
    Gender: 'পুরুষ',
    Present_Division: DEFAULT_DIVISION,
    Present_District: DEFAULT_DISTRICT,
    Present_Thana: DEFAULT_THANA,
    Perm_Division: DEFAULT_DIVISION,
    Perm_District: DEFAULT_DISTRICT,
    Perm_Thana: DEFAULT_THANA,
    Photo_Uploaded_By_Member: 'FALSE',
    Account_Status: 'চাকুরীরত',
    Approved_By: 'SYSTEM_BOOTSTRAP',
    Approved_At: now,
    Created_At: now,
    Updated_At: now
  });

  bumpCacheVersion_();
  logActivity_(bp, 'super_admin', 'SYSTEM_BOOTSTRAP', bp, 'প্রথম সুপার এডমিন অ্যাকাউন্ট তৈরি হয়েছে');
  return { success: true, message: 'সুপার এডমিন সফলভাবে তৈরি হয়েছে। এখন BP নম্বর দিয়ে লগইন করুন।' };
}

function getSystemBootstrapStatus() {
  return getBootstrapBundle('');
}

/**
 * একক বুটস্ট্র্যাপ কল — একবারেই অপশন, নিউজ, পাবলিক ডিরেক্টরি ও সেশন/ড্যাশবোর্ড লোড করে
 */
function getBootstrapBundle(token) {
  ensureSheet_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS);
  ensureSheet_(SHEETS.RETIRED, RETIRED_HEADERS);

  const users = sheetToObjectsCached_(SHEETS.USER_ACCESS);
  const hasSuperAdmin = users.some(function (u) { return u.Role === 'super_admin' && u.Status === 'Active'; });
  const options = getUnitsAndAddressOptions();
  const newsRes = getNewsTickerItems();
  const pubSummary = getPublicDashboardSummary_();

  let userObj = null;
  let dashRes = null;
  if (token) {
    const ver = verifyActiveSession(token);
    if (ver && ver.success) {
      userObj = ver.user;
      dashRes = getDashboardStats(token);
    }
  }

  return {
    success: true,
    appTitle: APP_TITLE,
    dbName: DB_NAME,
    whatsappGroupUrl: WHATSAPP_GROUP_URL,
    ranks: POLICE_RANKS,
    needsFirstSuperAdmin: !hasSuperAdmin,
    defaults: {
      division: DEFAULT_DIVISION,
      district: DEFAULT_DISTRICT,
      thana: DEFAULT_THANA
    },
    options: options,
    news: (newsRes && newsRes.items) || [],
    publicSummary: pubSummary,
    user: userObj,
    dashboard: (dashRes && dashRes.summary) || null
  };
}

function seedDefaultUnits_() {
  const sheet = ensureSheet_(SHEETS.UNITS_MASTER, UNITS_MASTER_HEADERS);
  if (sheet.getLastRow() > 1) return;
  const presets = [
    ['জেলা পুলিশ, পটুয়াখালী', 'দুমকি থানা'],
    ['জেলা পুলিশ, পটুয়াখালী', 'পুলিশ সুপারের কার্যালয়, পটুয়াখালী'],
    ['জেলা পুলিশ, পটুয়াখালী', 'পুলিশ লাইন্স, পটুয়াখালী'],
    ['জেলা পুলিশ, পটুয়াখালী', 'ডিবি (জেলা গোয়েন্দা শাখা), পটুয়াখালী'],
    ['জেলা পুলিশ, পটুয়াখালী', 'ট্রাফিক বিভাগ, পটুয়াখালী'],
    ['জেলা পুলিশ, পটুয়াখালী', 'সদর থানা, পটুয়াখালী'],
    ['জেলা পুলিশ, পটুয়াখালী', 'কোর্টে পুলিশ ও প্রসিকিউশন'],
    ['রেঞ্জ অফিস, বরিশাল', 'ডিআইজি কার্যালয়, বরিশাল রেঞ্জ'],
    ['পিবিআই (PBI)', 'পিবিআই পটুয়াখালী জেলা'],
    ['সিআইডি (CID)', 'সিআইডি পটুয়াখালী জেলা'],
    ['হাইওয়ে পুলিশ', 'হাইওয়ে পুলিশ বরিশাল রিজিওন'],
    ['নৌ পুলিশ', 'নৌ পুলিশ বরিশাল অঞ্চল'],
    ['এপিবিএন (APBn)', 'এপিবিএন ব্যাটালিয়ন'],
    ['পুলিশ হেডকোয়ার্টার্স', 'পুলিশ সদর দপ্তর, ঢাকা']
  ];
  const now = nowIso_();
  const rows = presets.map(function (pair, idx) {
    const key = normKey_(pair[0] + '|' + pair[1]);
    return ['UNIT-' + (1001 + idx), pair[0], pair[1], key, 'TRUE', 'SYSTEM', now];
  });
  sheet.getRange(2, 1, rows.length, UNITS_MASTER_HEADERS.length).setValues(rows);
}

function seedDefaultAddresses_() {
  const sheet = ensureSheet_(SHEETS.ADDRESS_MASTER, ADDRESS_MASTER_HEADERS);
  if (sheet.getLastRow() > 1) return;
  const dumkiUnions = [
    ['বরিশাল', 'পটুয়াখালী', 'দুমকি', 'পাংগাশিয়া', '', '', 'দুমকি', '৮৬০২'],
    ['বরিশাল', 'পটুয়াখালী', 'দুমকি', 'লেবুখালী', '', '', 'লেবুখালী', '৮৬০২'],
    ['বরিশাল', 'পটুয়াখালী', 'দুমকি', 'মুরাদিয়া', '', '', 'মুরাদিয়া', '৮৬০২'],
    ['বরিশাল', 'পটুয়াখালী', 'দুমকি', 'আঙ্গারিয়া', '', '', 'আঙ্গারিয়া', '৮৬০২'],
    ['বরিশাল', 'পটুয়াখালী', 'দুমকি', 'শ্রীরামপুর', '', '', 'দুমকি', '৮৬০২']
  ];
  const now = nowIso_();
  const rows = dumkiUnions.map(function (a, i) {
    return ['ADDR-' + (1001 + i), a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], normKey_(a.slice(0, 6).join('|')), now];
  });
  sheet.getRange(2, 1, rows.length, ADDRESS_MASTER_HEADERS.length).setValues(rows);
}

function seedDefaultNews_() {
  const sheet = ensureSheet_(SHEETS.NEWS, NEWS_HEADERS);
  if (sheet.getLastRow() > 1) return;
  appendObjectRow_(SHEETS.NEWS, NEWS_HEADERS, {
    News_ID: 'NEWS-1001',
    Title: 'স্বাগতম: Dumki Upzila Police Member Protal (DUPMP)',
    Body: 'পটুয়াখালী জেলা পুলিশের দুমকি উপজেলা পুলিশ সদস্যদের তথ্য হালনাগাদ ও অনুমোদনের জন্য BP নম্বর দিয়ে সাইন-ইন বা নিবন্ধন করুন।',
    Priority: 'high',
    Is_Active: 'TRUE',
    Created_By: 'SYSTEM',
    Created_At: nowIso_()
  });
}

/* ── সাধারণ ও সময়কাল গণনা হেল্পার ── */
function nowIso_() {
  return Utilities.formatDate(new Date(), 'Asia/Dhaka', 'yyyy-MM-dd HH:mm:ss');
}

function normText_(v) {
  return String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
}

function normKey_(v) {
  return normText_(v).toLowerCase();
}

function normalizeBp_(v) {
  return String(v == null ? '' : v).replace(/\s+/g, '').toUpperCase();
}

const MOBILE_TEXT_COLS = ['Mobile', 'Official_Mobile', 'Emergency_Contact'];

function normalizeMobile_(v) {
  let s = String(v == null ? '' : v).trim();
  if (!s) return '';
  const bnDigits = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };
  s = s.replace(/[০-৯]/g, function (d) { return bnDigits[d]; });
  s = s.replace(/[^\d+]/g, '');
  const m88 = s.match(/^\+?88(01\d{9})$/);
  if (m88) return m88[1];
  if (/^1\d{9}$/.test(s)) return '0' + s;
  return s;
}

function toBanglaNumber_(v) {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(v == null ? '' : v).replace(/\d/g, function (d) { return bn[Number(d)]; });
}

function parseFlexDate_(str) {
  if (!str) return null;
  const s = String(str).trim();
  const ymd = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (ymd) return new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]));
  const dmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
  if (dmy) return new Date(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]));
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

function calcDurationObj_(startStr, endStr) {
  const start = parseFlexDate_(startStr);
  if (!start) return { years: 0, months: 0, days: 0, totalMonths: 0, text: '-' };
  const end = endStr ? parseFlexDate_(endStr) : new Date();
  if (!end) return { years: 0, months: 0, days: 0, totalMonths: 0, text: '-' };
  if (end < start) return { years: 0, months: 0, days: 0, totalMonths: 0, text: '০ দিন' };
  let years = end.getFullYear() - start.getFullYear();
  let months = end.getMonth() - start.getMonth();
  let days = end.getDate() - start.getDate();
  if (days < 0) {
    months--;
    days += new Date(end.getFullYear(), end.getMonth(), 0).getDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }
  years = Math.max(0, years);
  months = Math.max(0, months);
  days = Math.max(0, days);
  const parts = [];
  if (years > 0) parts.push(toBanglaNumber_(years) + ' বছর');
  if (months > 0) parts.push(toBanglaNumber_(months) + ' মাস');
  parts.push(toBanglaNumber_(days) + ' দিন');
  return {
    years: years,
    months: months,
    days: days,
    totalMonths: years * 12 + months + (days / 30),
    text: parts.join(' ')
  };
}

/**
 * জন্ম তারিখ থেকে ৫৯ বছর পূর্ণ হওয়ার তারিখ স্বয়ংক্রিয়ভাবে হিসাব (টাইমজোন-সেফ)
 */
function calcRetirementDate_(dobStr) {
  if (!dobStr) return '';
  const m = String(dobStr).trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  let y, mo, da;
  if (m) {
    y = Number(m[1]) + 59;
    mo = Number(m[2]);
    da = Number(m[3]);
  } else {
    const d = parseFlexDate_(dobStr);
    if (!d) return '';
    y = d.getFullYear() + 59;
    mo = d.getMonth() + 1;
    da = d.getDate();
  }
  const maxDay = new Date(y, mo, 0).getDate();
  if (da > maxDay) da = maxDay;
  return y + '-' + (mo < 10 ? '0' + mo : String(mo)) + '-' + (da < 10 ? '0' + da : String(da));
}

function safeJsonParse_(str, fallback) {
  try {
    return str ? JSON.parse(str) : fallback;
  } catch (e) {
    return fallback;
  }
}

function sheetToObjects_(sheetName) {
  const ss = getSs_();
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() < 2) return [];
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const out = [];
  for (let r = 1; r < data.length; r++) {
    const obj = { _rowIndex: r + 1 };
    let empty = true;
    for (let c = 0; c < headers.length; c++) {
      let val = data[r][c];
      if (val instanceof Date) {
        val = Utilities.formatDate(val, 'Asia/Dhaka', 'yyyy-MM-dd');
      }
      obj[headers[c]] = val === undefined || val === null ? '' : String(val);
      if (obj[headers[c]] !== '') empty = false;
    }
    if (!empty) out.push(obj);
  }
  return out;
}

function sheetToObjectsCached_(sheetName) {
  if (_MEM_SHEET_CACHE[sheetName]) return _MEM_SHEET_CACHE[sheetName];
  const ver = getCacheVersion_();
  const cKey = 'SH_V' + ver + '_' + sheetName;
  const cached = cacheGetJson_(cKey);
  if (cached) {
    _MEM_SHEET_CACHE[sheetName] = cached;
    return cached;
  }
  const rows = sheetToObjects_(sheetName);
  _MEM_SHEET_CACHE[sheetName] = rows;
  cachePutJson_(cKey, rows, 300);
  return rows;
}

function formatMobileColsAsText_(sheet, rowIdx, actualHeaders) {
  MOBILE_TEXT_COLS.forEach(function (colName) {
    const cIdx = actualHeaders.indexOf(colName);
    if (cIdx !== -1) {
      sheet.getRange(rowIdx, cIdx + 1).setNumberFormat('@');
    }
  });
}

function appendObjectRow_(sheetName, headers, obj) {
  const sheet = ensureSheet_(sheetName, headers);
  const actualHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  const nextRow = sheet.getLastRow() + 1;
  formatMobileColsAsText_(sheet, nextRow, actualHeaders);
  const row = actualHeaders.map(function (h) {
    let val = obj[h] !== undefined && obj[h] !== null ? obj[h] : '';
    if (MOBILE_TEXT_COLS.indexOf(h) !== -1 && val !== '') val = normalizeMobile_(val);
    return val;
  });
  sheet.getRange(nextRow, 1, 1, actualHeaders.length).setValues([row]);
  delete _MEM_SHEET_CACHE[sheetName];
}

function updateRowByKey_(sheetName, headers, keyCol, keyVal, patchObj) {
  const sheet = ensureSheet_(sheetName, headers);
  const lastCol = sheet.getLastColumn();
  const actualHeaders = sheet.getRange(1, 1, 1, lastCol).getDisplayValues()[0];
  const keyIdx = actualHeaders.indexOf(keyCol);
  if (keyIdx === -1) return false;
  const rows = sheet.getDataRange().getValues();
  for (let r = 1; r < rows.length; r++) {
    if (String(rows[r][keyIdx]).trim() === String(keyVal).trim()) {
      formatMobileColsAsText_(sheet, r + 1, actualHeaders);
      const updatedRow = actualHeaders.map(function (h, c) {
        let val = Object.prototype.hasOwnProperty.call(patchObj, h) ? patchObj[h] : rows[r][c];
        if (MOBILE_TEXT_COLS.indexOf(h) !== -1 && val !== '' && val != null) val = normalizeMobile_(val);
        return val;
      });
      sheet.getRange(r + 1, 1, 1, actualHeaders.length).setValues([updatedRow]);
      delete _MEM_SHEET_CACHE[sheetName];
      return true;
    }
  }
  return false;
}

function deleteRowByKey_(sheetName, headers, keyCol, keyVal) {
  const sheet = ensureSheet_(sheetName, headers);
  const actualHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  const keyIdx = actualHeaders.indexOf(keyCol);
  if (keyIdx === -1) return false;
  const rows = sheet.getDataRange().getValues();
  for (let r = 1; r < rows.length; r++) {
    if (String(rows[r][keyIdx]).trim() === String(keyVal).trim()) {
      sheet.deleteRow(r + 1);
      delete _MEM_SHEET_CACHE[sheetName];
      return true;
    }
  }
  return false;
}
