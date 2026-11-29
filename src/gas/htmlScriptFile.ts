import type { GasFileEntry } from './gsBackendFiles';

const SCRIPT_HTML = `<script>
var BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
var DUMKI_UNIONS = [
  '১নং পাংগাশিয়া',
  '২নং লেবুখালী',
  '৩নং মুরাদিয়া',
  '৪নং আংগারিয়া',
  '৫নং শ্রীরামপুর'
];
var POLICE_RANKS = [
  'আইজিপি', 'অ্যাডিশনাল আইজি', 'ডিআইজি', 'অ্যাডিশনাল ডিআইজি', 'এসপি',
  'অ্যাডিশনাল এসপি', 'এএসপি', 'ইন্সপেক্টর (সশস্ত্র)', 'ইন্সপেক্টর (নিরস্ত্র)', 'ইন্সপেক্টর (টিটি)',
  'এসআই (সশস্ত্র)', 'এসআই (নিরস্ত্র)', 'সার্জেন্ট', 'টিএসআই',
  'এএসআই (নিরস্ত্র)', 'এএসআই (সশস্ত্র)', 'এটিএসআই', 'নায়েক', 'কনস্টেবল'
];
var BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
var BD_DISTRICTS = [
  'সিলেট','বান্দরবান','বরগুনা','বরিশাল','বাগেরহাট','ভোলা','বগুড়া','চাঁদপুর','চট্টগ্রাম',
  'চুয়াডাঙ্গা','কুমিল্লা','কক্সবাজার','ঢাকা','দিনাজপুর','ফরিদপুর','ফেনী','গাইবান্ধা',
  'গাজীপুর','গোপালগঞ্জ','হবিগঞ্জ','জয়পুরহাট','জামালপুর','যশোর','ঝালকাঠী','ঝিনাইদাহ',
  'খাগড়াছড়ি','খুলনা','কিশোরগঞ্জ','কুড়িগ্রাম','কুষ্টিয়া','লক্ষ্মীপুর','লালমনিরহাট',
  'মাদারীপুর','মাগুরা','মানিকগঞ্জ','মেহেরপুর','মৌলভীবাজার','মুন্সীগঞ্জ','ময়মনসিংহ',
  'নওগাঁ','নারায়ণগঞ্জ','নরসিংদী','নাটোর','নওয়াবগঞ্জ','নেত্রকোনা','নীলফামারী',
  'নোয়াখালী','নড়াইল','পাবনা','পঞ্চগড়','পটুয়াখালী','পিরোজপুর','রাজবাড়ী','রাজশাহী',
  'রাঙ্গামাটি','রংপুর','সাতক্ষীরা','শরীয়তপুর','শেরপুর','সিরাজগঞ্জ','সুনামগঞ্জ',
  'ব্রাহ্মণবাড়িয়া','টাঙ্গাইল','ঠাকুরগাঁও'
];
var RANK_PALETTE = ['#1d4ed8', '#eab308', '#059669', '#0284c7', '#7c3aed', '#d97706', '#0d9488', '#dc2626', '#6366f1', '#14b8a6'];
var PORTAL_CACHE_KEY = 'DUMKI_PORTAL_CACHE_V4';

var appState = {
  token: localStorage.getItem('DUMKI_POLICE_TOKEN') || '',
  user: null,
  needsFirstSuperAdmin: false,
  publicSummary: null,
  lastDirMembers: [],
  options: { mainUnits: [], unitsByMainUnit: {}, addressOptions: { divisions: ['বরিশাল'], districts: ['পটুয়াখালী'], thanas: ['দুমকি'], permUnions: DUMKI_UNIONS.slice(), unions: DUMKI_UNIONS.slice(), villages: [], wards: [] } }
};

function normNfc(s) {
  var str = String(s == null ? '' : s).trim();
  return str.normalize ? str.normalize('NFC') : str;
}

function normalizeDumkiUnionClient(raw) {
  var s = normNfc(raw).replace(/\\s+/g, ' ');
  if (!s) return '';
  if (s.indexOf('পাংগা') !== -1 || s.indexOf('পাঙ্গা') !== -1) return '১নং পাংগাশিয়া';
  if (s.indexOf('লেবু') !== -1) return '২নং লেবুখালী';
  if (s.indexOf('মুরাদ') !== -1) return '৩নং মুরাদিয়া';
  if (s.indexOf('আংগা') !== -1 || s.indexOf('আঙ্গ্রা') !== -1 || s.indexOf('আংগরা') !== -1) return '৪নং আংগারিয়া';
  if (s.indexOf('শ্রীরাম') !== -1) return '৫নং শ্রীরামপুর';
  return s;
}

var MAX_PHOTO_BYTES = 500 * 1024;

function padLeadingZeroBpClient(raw) {
  var s = String(raw == null ? '' : raw).trim();
  s = s.replace(/[০-৯]/g, function (d) { return String(BN_DIGITS.indexOf(d)); });
  var d = s.replace(/\\D/g, '');
  if (!d) return '';
  if (d.length < 10) {
    while (d.length < 10) d = '0' + d;
  }
  return d.slice(0, 10);
}

window.validatePhotoInputSize = function (input) {
  var f = input && input.files && input.files[0];
  if (!f) return true;
  if (!f.type || f.type.indexOf('image/') !== 0) {
    showToast('শুধুমাত্র ছবির ফাইল (JPG/PNG) নির্বাচন করুন।', true);
    input.value = '';
    return false;
  }
  if (f.size > MAX_PHOTO_BYTES) {
    var kb = Math.ceil(f.size / 1024);
    showToast('ছবির সাইজ সর্বোচ্চ ৫০০ কেবি অনুমোদিত! আপনার ছবিটি ' + toBn(kb) + ' কেবি — দয়া করে ৫০০ কেবির কম সাইজের ছবি দিন।', true);
    input.value = '';
    return false;
  }
  return true;
};

/* ── কঠোর ১০-ডিজিট বিপি নম্বর ভ্যালিডেশন (BP উপসর্গ গ্রহণযোগ্য নয়) ── */
window.sanitizeBpField = function (el) {
  if (!el) return '';
  var raw = String(el.value || '');
  raw = raw.replace(/[০-৯]/g, function (d) { return String(BN_DIGITS.indexOf(d)); });
  var hadBp = /bp/i.test(raw);
  var digits = raw.replace(/\\D/g, '').slice(0, 10);
  if (el.value !== digits) el.value = digits;
  if (hadBp) {
    showToast('বিপি নম্বরের সামনে "BP" লেখা যাবে না — শুধু ১০ ডিজিটের ইংরেজি সংখ্যা দিন।', true);
  }
  return digits;
};

window.validateBpClient = function (raw) {
  var s = String(raw == null ? '' : raw).trim();
  s = s.replace(/[০-৯]/g, function (d) { return String(BN_DIGITS.indexOf(d)); });
  if (!s) return { valid: false, bp: '', message: '১০ ডিজিটের বিপি নম্বর লিখুন।' };
  if (/bp/i.test(s)) return { valid: false, bp: '', message: 'বিপি নম্বরের শুরুতে "BP" লিখবেন না। শুধুমাত্র ১০ ডিজিটের সংখ্যা দিন।' };
  if (/\\D/.test(s)) return { valid: false, bp: '', message: 'বিপি নম্বরে শুধুমাত্র ইংরেজি সংখ্যা (0-9) ব্যবহার করুন।' };
  if (!/^\\d{10}$/.test(s)) return { valid: false, bp: '', message: 'বিপি নম্বর অবশ্যই ঠিক ১০ ডিজিটের হতে হবে (যেমন: 0123456789 বা 9012345678)।' };
  return { valid: true, bp: s, message: '' };
};

function formatBdMobile(v) {
  var raw = String(v == null ? '' : v).trim();
  if (!raw) return '';
  raw = raw.replace(/[০-৯]/g, function (d) { return String(BN_DIGITS.indexOf(d)); });
  var digits = raw.replace(/[^\\d+]/g, '');
  if (!digits) return '';
  if (digits.indexOf('+88') === 0) digits = digits.slice(3);
  else if (digits.indexOf('8801') === 0 && digits.length >= 13) digits = digits.slice(2);
  digits = digits.replace(/\\D/g, '');
  if (/^1\\d{9}$/.test(digits)) digits = '0' + digits;
  return digits || raw;
}

function applyAppTheme(theme) {
  var t = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', t);
  try { localStorage.setItem('DUMKI_THEME', t); } catch (e) {}
  var ic = document.getElementById('themeToggleIcon');
  var lb = document.getElementById('themeToggleLabel');
  if (ic) ic.className = t === 'light' ? 'fas fa-moon' : 'fas fa-sun';
  if (lb) lb.textContent = t === 'light' ? 'ডার্ক' : 'লাইট';
}

window.toggleAppTheme = function () {
  var cur = document.documentElement.getAttribute('data-theme') || 'dark';
  applyAppTheme(cur === 'light' ? 'dark' : 'light');
};

window.handleStatCardClick = function (fn) {
  if (!appState.token || !appState.user) {
    showToast('সদস্য তালিকা দেখতে ১০ ডিজিটের BP নম্বর দিয়ে লগইন করুন।', true);
    openLoginModal();
    return;
  }
  if (typeof fn === 'function') fn();
};

function toBn(v) { return String(v == null ? '' : v).replace(/\\d/g, function (d) { return BN_DIGITS[Number(d)]; }); }
function escHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function safeJson(raw, fb) {
  try {
    if (raw === null || raw === undefined || raw === '') return fb;
    var parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (typeof parsed === 'string') {
      try { parsed = JSON.parse(parsed); } catch (e2) {}
    }
    if (parsed === null || parsed === undefined) return fb;
    if (Array.isArray(fb) && !Array.isArray(parsed)) return fb;
    return parsed;
  } catch (e) {
    return fb;
  }
}
function safeArrayJson(raw) {
  var res = safeJson(raw, []);
  return Array.isArray(res) ? res : [];
}

/* ── গ্লোবাল ব্যস্ত ওভারলে ও বাটন লক ── */
window.__busyDepth = 0;
window.setBusy = function (msg, on) {
  var screen = document.getElementById('busyScreen');
  var txt = document.getElementById('busyText');
  if (on) {
    window.__busyDepth++;
    if (txt && msg) txt.textContent = msg;
    if (screen) screen.classList.add('on');
  } else {
    window.__busyDepth = Math.max(0, window.__busyDepth - 1);
    if (window.__busyDepth === 0 && screen) screen.classList.remove('on');
  }
};

window.lockBtn = function (btn, busyLabel) {
  if (!btn || !btn.tagName) return function () {};
  var prevHtml = btn.innerHTML;
  var prevDis = btn.disabled;
  btn.disabled = true;
  btn.classList.add('is-busy');
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ' + escHtml(busyLabel || 'চলমান...');
  return function () {
    btn.disabled = prevDis;
    btn.classList.remove('is-busy');
    btn.innerHTML = prevHtml;
  };
};

function parseFlexDateClient(str) {
  if (!str) return null;
  var s = String(str).trim();
  var ymd = s.match(/^(\\d{4})-(\\d{1,2})-(\\d{1,2})/);
  if (ymd) return new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]));
  var dmy = s.match(/^(\\d{1,2})[\\/\\-](\\d{1,2})[\\/\\-](\\d{4})/);
  if (dmy) return new Date(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]));
  var d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

function calcDurationTextClient(startStr) {
  var d1 = parseFlexDateClient(startStr);
  if (!d1) return '-';
  var d2 = new Date();
  if (d2 < d1) return '০ দিন';
  var y = d2.getFullYear() - d1.getFullYear();
  var m = d2.getMonth() - d1.getMonth();
  var d = d2.getDate() - d1.getDate();
  if (d < 0) { m--; d += new Date(d2.getFullYear(), d2.getMonth(), 0).getDate(); }
  if (m < 0) { y--; m += 12; }
  var parts = [];
  if (y > 0) parts.push(toBn(y) + ' বছর');
  if (m > 0) parts.push(toBn(m) + ' মাস');
  parts.push(toBn(d) + ' দিন');
  return parts.join(' ');
}

function calcRetireClient(dobStr) {
  var d = parseFlexDateClient(dobStr);
  if (!d) return '';
  var retYear = d.getFullYear() + 59;
  var month = d.getMonth() + 1;
  var day = d.getDate();
  if (month === 2 && day === 29) {
    var isLeap = (retYear % 4 === 0 && retYear % 100 !== 0) || (retYear % 400 === 0);
    if (!isLeap) day = 28;
  }
  return retYear + '-' + String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0');
}

function showToast(msg, isErr) {
  var host = document.getElementById('dmToastHost');
  if (!host) return;
  var el = document.createElement('div');
  el.className = 'dm-toast ' + (isErr ? 'err' : 'ok');
  el.textContent = msg;
  host.appendChild(el);
  setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 4200);
}

function getDeviceId() {
  var id = localStorage.getItem('DUMKI_DEVICE_ID');
  if (!id) {
    id = 'DEV_' + Math.random().toString(36).slice(2) + '_' + Date.now();
    localStorage.setItem('DUMKI_DEVICE_ID', id);
  }
  return id;
}

function hasPerm(permKey) {
  if (!appState.user) return false;
  if (appState.user.role === 'super_admin') return true;
  if (appState.user.role !== 'admin') return false;
  var p = appState.user.permissions || [];
  return p.indexOf('ALL') !== -1 || p.indexOf(permKey) !== -1;
}

function openInputDialog(title, placeholder, defaultVal, isPassword, onConfirm) {
  var old = document.getElementById('dmInputDialog');
  if (old) old.remove();
  var m = document.createElement('div');
  m.id = 'dmInputDialog';
  m.className = 'modal-overlay';
  m.style.display = 'flex';
  m.innerHTML =
    '<div class="modal-content" style="max-width:440px;padding:22px;">' +
    '<h3 style="color:var(--accent-gold);margin-bottom:10px;font-size:1rem;">' + escHtml(title) + '</h3>' +
    '<input id="dmDlgInput" type="' + (isPassword ? 'password' : 'text') + '" placeholder="' + escHtml(placeholder || '') + '" value="' + escHtml(defaultVal || '') + '" style="margin-bottom:14px;">' +
    '<div style="display:flex;justify-content:flex-end;gap:8px;">' +
    '<button type="button" class="btn-sm btn-ghost" id="dmDlgCancel">বাতিল</button>' +
    '<button type="button" class="btn-sm btn-primary" id="dmDlgOk">নিশ্চিত করুন</button>' +
    '</div></div>';
  document.body.appendChild(m);
  document.getElementById('dmDlgCancel').onclick = function () { m.remove(); };
  document.getElementById('dmDlgOk').onclick = function () {
    var val = document.getElementById('dmDlgInput').value;
    m.remove();
    if (typeof onConfirm === 'function') onConfirm(val);
  };
}

function openRetireMemberDialog(bp, nameBn) {
  var old = document.getElementById('dmRetireDialog');
  if (old) old.remove();
  var today = new Date().toISOString().slice(0, 10);
  var m = document.createElement('div');
  m.id = 'dmRetireDialog';
  m.className = 'modal-overlay';
  m.style.display = 'flex';
  m.innerHTML =
    '<div class="modal-content" style="max-width:460px;padding:24px;">' +
    '<h3 style="color:var(--accent-heading);margin-bottom:6px;"><i class="fas fa-medal"></i> অবসরপ্রাপ্ত তালিকায় স্থানান্তর</h3>' +
    '<p class="muted-copy" style="font-size:13px;margin-bottom:14px;">সদস্য: <b>' + escHtml(nameBn || '') + '</b> (' + escHtml(bp) + ')</p>' +
    '<div style="display:flex;flex-direction:column;gap:10px;">' +
    '<div><label class="field-label">অবসরের তারিখ</label><input id="retDlgDate" type="date" value="' + today + '"></div>' +
    '<div><label class="field-label">অবসর আদেশ নম্বর</label><input id="retDlgOrder" type="text" placeholder="যেমন: স্মারক নং-১২৩/২৬"></div>' +
    '<div><label class="field-label">মন্তব্য</label><input id="retDlgRemarks" type="text" value="স্বাভাবিক অবসর"></div>' +
    '</div>' +
    '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px;">' +
    '<button type="button" class="btn-sm btn-ghost" onclick="document.getElementById(\\'dmRetireDialog\\').remove()">বাতিল</button>' +
    '<button type="button" class="btn-sm btn-primary" id="retDlgConfirm"><i class="fas fa-check"></i> অবসরে পাঠান</button>' +
    '</div></div>';
  document.body.appendChild(m);
  document.getElementById('retDlgConfirm').onclick = function () {
    var btn = this;
    var unlock = lockBtn(btn, 'প্রক্রিয়াকরণ...');
    var rDate = document.getElementById('retDlgDate').value;
    var rOrder = document.getElementById('retDlgOrder').value;
    var rRem = document.getElementById('retDlgRemarks').value;
    setBusy('সদস্যকে অবসর তালিকায় নেওয়া হচ্ছে...', true);
    google.script.run.withSuccessHandler(function (res) {
      setBusy('', false); unlock();
      if (res && res.success) {
        m.remove();
        showToast(res.message);
        loadDashboardStats(true);
        if (document.getElementById('dirTableWrap')) runDirectorySearch();
      } else showToast((res && res.message) || 'অবসর প্রক্রিয়া ব্যর্থ।', true);
    }).withFailureHandler(function (err) {
      setBusy('', false); unlock();
      showToast((err && err.message) || 'ত্রুটি ঘটেছে', true);
    }).adminRetireMember(appState.token, bp, rDate, rOrder, rRem);
  };
}

function applyBootstrapPayload(boot) {
  if (!boot || !boot.success) return;
  appState.needsFirstSuperAdmin = Boolean(boot.needsFirstSuperAdmin);
  if (Array.isArray(boot.ranks) && boot.ranks.length) POLICE_RANKS = boot.ranks;
  if (boot.options && boot.options.success) appState.options = boot.options;
  if (boot.publicSummary) appState.publicSummary = boot.publicSummary;

  if (Array.isArray(boot.news) && boot.news.length && window.renderNewsTickerItems) {
    window.renderNewsTickerItems(boot.news);
  }

  if (appState.token && boot.user) {
    appState.user = boot.user;
    syncAuthUi();
    if (boot.dashboard) renderDashboardSummary(boot.dashboard);
    else if (appState.publicSummary) renderDashboardSummary(appState.publicSummary);
  } else if (appState.token && !boot.user && !boot._fromLocalCache) {
    appState.token = '';
    appState.user = null;
    localStorage.removeItem('DUMKI_POLICE_TOKEN');
    syncAuthUi();
    if (appState.publicSummary) renderDashboardSummary(appState.publicSummary);
  } else {
    syncAuthUi();
    if (boot.dashboard && appState.user) renderDashboardSummary(boot.dashboard);
    else if (appState.publicSummary) renderDashboardSummary(appState.publicSummary);
  }
}

document.addEventListener('DOMContentLoaded', function () {
  applyAppTheme(localStorage.getItem('DUMKI_THEME') || 'dark');
  registerAllMoreMenuItems();

  var usedCache = false;
  try {
    var rawCache = localStorage.getItem(PORTAL_CACHE_KEY);
    if (rawCache) {
      var parsed = JSON.parse(rawCache);
      if (parsed && parsed.success) {
        parsed._fromLocalCache = true;
        applyBootstrapPayload(parsed);
        usedCache = true;
      }
    }
  } catch (e) {}

  if (!usedCache) setBusy('Dumki Upzila Police Member Portal লোড হচ্ছে...', true);

  google.script.run.withSuccessHandler(function (boot) {
    if (!usedCache) setBusy('', false);
    if (boot && boot.success) {
      try { localStorage.setItem(PORTAL_CACHE_KEY, JSON.stringify(boot)); } catch (e) {}
      applyBootstrapPayload(boot);
    }
  }).withFailureHandler(function (err) {
    if (!usedCache) setBusy('', false);
    showToast((err && err.message) || 'সার্ভার থেকে তথ্য লোড করা যায়নি।', true);
  }).getBootstrapBundle(appState.token);
});

function loadUnitAndAddressOptions(cb) {
  if (appState.options && appState.options.mainUnits && appState.options.mainUnits.length && !cb._force) {
    if (cb) cb(appState.options);
    return;
  }
  setBusy('অপশন লোড হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (res) {
    setBusy('', false);
    if (res && res.success) appState.options = res;
    if (cb) cb(res);
  }).withFailureHandler(function () {
    setBusy('', false);
    if (cb) cb(appState.options);
  }).getUnitsAndAddressOptions();
}

function registerAllMoreMenuItems() {
  if (!window.bmRegisterMoreItem) return;
  var loggedIn = function () { return Boolean(appState.token); };
  var isSuper = function () { return appState.user && appState.user.role === 'super_admin'; };

  bmRegisterMoreItem({ id: 'dash', icon: 'fa-gauge', label: 'ড্যাশবোর্ড (ফোর্স সামারি)', sub: 'স্থায়ী ইউনিয়ন ও র‌্যাংক ছক', visible: loggedIn, action: goDashboard });
  bmRegisterMoreItem({ id: 'dir', icon: 'fa-users', label: 'সদস্য তালিকা', sub: 'মার্ক করে PDF, সার্চ, এডিট ও বিস্তারিত', visible: loggedIn, action: function () { openMemberDirectory(); } });
  bmRegisterMoreItem({ id: 'srvpdf', icon: 'fa-file-pdf', label: 'সার্ভার PDF ডাউনলোড', sub: 'সদস্যের নাম মার্ক করে PDF ডাউনলোড', visible: loggedIn, bg: 'linear-gradient(135deg,#047857,#065f46)', action: function () { openServerPdfCenter(); } });
  bmRegisterMoreItem({ id: 'ret', icon: 'fa-medal', label: 'অবসরপ্রাপ্ত পুলিশ সদস্য', sub: 'অবসরপ্রাপ্ত তালিকা ও পুনরুদ্ধার', visible: loggedIn, bg: 'linear-gradient(135deg,#0891b2,#06b6d4)', action: openRetiredMembersManager });
  bmRegisterMoreItem({ id: 'addm', icon: 'fa-user-plus', label: 'নতুন সদস্য যোগ (অ্যাডমিন)', sub: 'সরাসরি PIMS এন্ট্রি', visible: function () { return hasPerm('MANAGE_MEMBERS'); }, bg: 'linear-gradient(135deg,#059669,#10b981)', action: openAdminAddMemberModal });
  bmRegisterMoreItem({ id: 'prof', icon: 'fa-id-badge', label: 'আমার প্রোফাইল', sub: 'ছবি (সর্বোচ্চ ৫০০ কেবি) ও তথ্য পরিবর্তন', visible: loggedIn, action: openMyProfile });
  bmRegisterMoreItem({ id: 'pend', icon: 'fa-user-check', label: 'অপেক্ষমাণ অনুমোদন', sub: 'মার্ক করে বাল্ক অনুমোদন ও আবেদন', visible: function () { return hasPerm('APPROVE_REGISTRATIONS') || hasPerm('APPROVE_CHANGES'); }, action: openPendingApprovals });
  bmRegisterMoreItem({ id: 'trash', icon: 'fa-trash-can-arrow-up', label: 'ট্র্যাশ ও পুনরুদ্ধার', sub: 'ডিলিটেড সদস্য রিস্টোর', visible: function () { return hasPerm('MANAGE_MEMBERS'); }, action: openTrashManager });
  bmRegisterMoreItem({ id: 'unit', icon: 'fa-building-shield', label: 'Unit Management', sub: 'Main Unit, Unit ও Excel ইমপোর্ট', visible: function () { return hasPerm('MANAGE_UNITS'); }, action: openUnitManager });
  bmRegisterMoreItem({ id: 'dist', icon: 'fa-map-location-dot', label: 'District & Address', sub: 'জেলা, থানা ও দুমকি ৫ ইউনিয়ন', visible: function () { return hasPerm('MANAGE_ADDRESSES'); }, action: openAddressManager });
  bmRegisterMoreItem({ id: 'dl', icon: 'fa-file-export', label: 'ডাউনলোড ম্যানেজার ও রিপোর্টস', sub: 'Excel/CSV এবং A4 প্রিন্ট/PDF', visible: loggedIn, action: function () { window.openDownloadManager && openDownloadManager(); } });
  bmRegisterMoreItem({ id: 'msg', icon: 'fa-comments', label: 'বার্তা কেন্দ্র', sub: 'মেসেজ ও পোল/ভোটিং', visible: loggedIn, action: function () { window.openMessageCenter && openMessageCenter(); } });
  bmRegisterMoreItem({ id: 'bday', icon: 'fa-cake-candles', label: 'জন্মদিন তালিকা', sub: 'আজকের ও মাসিক জন্মদিন', visible: loggedIn, action: function () { window.openBirthdayModal && openBirthdayModal(); } });
  bmRegisterMoreItem({ id: 'rbac', icon: 'fa-user-shield', label: 'অ্যাডমিন ও রোল প্যানেল', sub: 'রোল, অনুমতি ও পাসওয়ার্ড রিসেট', visible: isSuper, action: openRbacManager });
  bmRegisterMoreItem({ id: 'news', icon: 'fa-bullhorn', label: 'নিউজ টিকার সেটিংস', sub: 'অফিসিয়াল নোটিশ ব্যবস্থাপনা', visible: function () { return hasPerm('MANAGE_NEWS'); }, action: openNewsManager });
  bmRegisterMoreItem({ id: 'audit', icon: 'fa-clipboard-list', label: 'অ্যাক্টিভিটি ও এডিট লগ', sub: 'নিরাপত্তা অডিট ট্রেইল', visible: function () { return hasPerm('VIEW_AUDIT_LOGS'); }, action: openAuditLogViewer });
  bmRegisterMoreItem({ id: 'pw', icon: 'fa-key', label: 'পাসওয়ার্ড পরিবর্তন', sub: 'নিজের পাসওয়ার্ড হালনাগাদ', visible: loggedIn, action: openChangePasswordModal });
  bmRegisterMoreItem({ id: 'logout', icon: 'fa-right-from-bracket', label: 'লগআউট', sub: 'নিরাপদ প্রস্থান', visible: loggedIn, bg: 'linear-gradient(135deg,#b91c1c,#ef4444)', action: doLogout });
}

function goDashboard() {
  if (window.closeAdminPopup) window.closeAdminPopup();
  if (appState.token) loadDashboardStats(true);
}

function handleAuthButton() {
  if (appState.token) doLogout(); else openLoginModal();
}

function syncAuthUi() {
  var logged = Boolean(appState.token && appState.user);
  var gate = document.getElementById('publicGatePanel');
  var lockCard = document.getElementById('publicDirectoryLockCard');
  var adm = document.getElementById('adminPanel');
  var suBtn = document.getElementById('signupNavBtn');
  if (gate) gate.style.display = logged ? 'none' : 'block';
  if (lockCard) lockCard.style.display = logged ? 'none' : 'block';
  if (adm) adm.style.display = logged ? 'block' : 'none';
  if (suBtn) suBtn.style.display = logged ? 'none' : 'inline-flex';
  var fab = document.getElementById('dmMcFab');
  if (fab) fab.classList.toggle('on', logged);

  var authBtn = document.getElementById('authNavBtn');
  if (logged && authBtn) {
    authBtn.innerHTML = '<i class="fas fa-right-from-bracket"></i> <span>লগআউট (' + escHtml(padLeadingZeroBpClient(appState.user.bpNumber)) + ')</span>';
    var roleNames = { super_admin: 'সুপার এডমিন', admin: 'অ্যাডমিন / এডিটর', member: 'পুলিশ সদস্য' };
    var lbl = document.getElementById('displayUserRoleLabel');
    if (lbl) lbl.textContent = (appState.user.nameBn || '') + ' (' + (roleNames[appState.user.role] || 'সদস্য') + ')';
    renderQuickActionGrid();
  } else if (authBtn) {
    authBtn.innerHTML = '<i class="fas fa-right-to-bracket"></i> <span>লগইন</span>';
  }
}

function renderQuickActionGrid() {
  var cards = [
    { label: 'সদস্য ডিরেক্টরি', icon: 'fa-users', bg: 'linear-gradient(135deg,#1d4ed8,#3b82f6)', fn: 'openMemberDirectory()' },
    { label: 'সার্ভার PDF ডাউনলোড', icon: 'fa-file-pdf', bg: 'linear-gradient(135deg,#047857,#065f46)', fn: 'openServerPdfCenter()' },
    { label: 'অবসরপ্রাপ্ত সদস্য', icon: 'fa-medal', bg: 'linear-gradient(135deg,#0891b2,#06b6d4)', fn: 'openRetiredMembersManager()' }
  ];
  if (hasPerm('MANAGE_MEMBERS')) {
    cards.push({ label: 'নতুন সদস্য যোগ', icon: 'fa-user-plus', bg: 'linear-gradient(135deg,#059669,#10b981)', fn: 'openAdminAddMemberModal()' });
  }
  cards.push(
    { label: 'আমার প্রোফাইল', icon: 'fa-id-card', bg: 'linear-gradient(135deg,#0d9488,#14b8a6)', fn: 'openMyProfile()' },
    { label: 'ডাউনলোড ও রিপোর্ট', icon: 'fa-file-export', bg: 'linear-gradient(135deg,#0284c7,#0369a1)', fn: 'openDownloadManager()' },
    { label: 'বার্তা কেন্দ্র', icon: 'fa-comments', bg: 'linear-gradient(135deg,#6366f1,#4f46e5)', fn: 'openMessageCenter()' },
    { label: 'জন্মদিন তালিকা', icon: 'fa-cake-candles', bg: 'linear-gradient(135deg,#ec4899,#be185d)', fn: 'openBirthdayModal()' }
  );
  if (hasPerm('APPROVE_REGISTRATIONS') || hasPerm('APPROVE_CHANGES')) {
    cards.push({ label: 'অপেক্ষমাণ অনুমোদন', icon: 'fa-user-check', bg: 'linear-gradient(135deg,#d97706,#f59e0b)', fn: 'openPendingApprovals()' });
  }
  if (hasPerm('MANAGE_MEMBERS')) {
    cards.push({ label: 'ট্র্যাশ ও পুনরুদ্ধার', icon: 'fa-trash-can-arrow-up', bg: 'linear-gradient(135deg,#be123c,#ef4444)', fn: 'openTrashManager()' });
  }
  if (hasPerm('MANAGE_UNITS')) {
    cards.push({ label: 'Unit Management', icon: 'fa-building-shield', bg: 'linear-gradient(135deg,#0f766e,#0d9488)', fn: 'openUnitManager()' });
  }
  if (hasPerm('MANAGE_ADDRESSES')) {
    cards.push({ label: 'দুমকি ইউনিয়ন/ঠিকানা', icon: 'fa-map-location-dot', bg: 'linear-gradient(135deg,#7c3aed,#6d28d9)', fn: 'openAddressManager()' });
  }
  if (appState.user && appState.user.role === 'super_admin') {
    cards.push({ label: 'ইউজার ও রোল ম্যানেজ', icon: 'fa-user-shield', bg: 'linear-gradient(135deg,#dc2626,#991b1b)', fn: 'openRbacManager()' });
  }
  if (hasPerm('MANAGE_NEWS')) {
    cards.push({ label: 'নিউজ টিকার', icon: 'fa-bullhorn', bg: 'linear-gradient(135deg,#b45309,#d97706)', fn: 'openNewsManager()' });
  }
  if (hasPerm('VIEW_AUDIT_LOGS')) {
    cards.push({ label: 'অ্যাক্টিভিটি লগ', icon: 'fa-clipboard-list', bg: 'linear-gradient(135deg,#334155,#1e293b)', fn: 'openAuditLogViewer()' });
  }
  cards.push({ label: 'পাসওয়ার্ড পরিবর্তন', icon: 'fa-key', bg: 'linear-gradient(135deg,#475569,#334155)', fn: 'openChangePasswordModal()' });

  document.getElementById('actionButtonsGrid').innerHTML = cards.map(function (c) {
    return '<button class="btn-action" style="background:' + c.bg + '" onclick="' + c.fn + '"><i class="fas ' + c.icon + '"></i><span>' + c.label + '</span></button>';
  }).join('');
}

function openLoginModal() {
  document.getElementById('loginMsg').textContent = '';
  document.getElementById('loginFormBox').style.display = appState.needsFirstSuperAdmin ? 'none' : 'flex';
  document.getElementById('firstSuperSetupBox').style.display = appState.needsFirstSuperAdmin ? 'flex' : 'none';
  document.getElementById('forgotPassBox').style.display = 'none';
  document.getElementById('loginModalTitle').textContent = appState.needsFirstSuperAdmin ? 'প্রথম সুপার এডমিন সেটআপ' : '১০ ডিজিটের বিপি নম্বর দিয়ে লগইন';
  document.getElementById('loginModal').style.display = 'flex';
}
function closeLoginModal() { document.getElementById('loginModal').style.display = 'none'; }

function toggleForgotPassword(show) {
  document.getElementById('loginFormBox').style.display = show ? 'none' : 'flex';
  document.getElementById('forgotPassBox').style.display = show ? 'flex' : 'none';
  document.getElementById('loginMsg').textContent = '';
}

function submitFirstSuperAdmin(btn) {
  var bpCheck = validateBpClient(document.getElementById('initBp').value);
  if (!bpCheck.valid) { document.getElementById('loginMsg').textContent = bpCheck.message; return; }
  var nm = document.getElementById('initName').value.trim();
  var mob = document.getElementById('initMob').value.trim();
  var pw = document.getElementById('initPass').value;
  var unlock = lockBtn(btn, 'সেটআপ হচ্ছে...');
  setBusy('সুপার এডমিন অ্যাকাউন্ট তৈরি হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (res) {
    setBusy('', false); unlock();
    if (!res.success) { document.getElementById('loginMsg').textContent = res.message; return; }
    appState.needsFirstSuperAdmin = false;
    showToast(res.message);
    openLoginModal();
  }).withFailureHandler(function (err) {
    setBusy('', false); unlock();
    document.getElementById('loginMsg').textContent = (err && err.message) || 'ত্রুটি ঘটেছে';
  }).initializeFirstSuperAdmin(bpCheck.bp, nm, mob, pw);
}

function submitLogin(btn) {
  var b = btn || document.getElementById('btnLoginSubmit');
  var bpCheck = validateBpClient(document.getElementById('loginBp').value);
  if (!bpCheck.valid) {
    document.getElementById('loginMsg').textContent = bpCheck.message;
    return;
  }
  var pw = document.getElementById('loginPass').value;
  document.getElementById('loginMsg').textContent = '';
  var unlock = lockBtn(b, 'যাচাই হচ্ছে...');
  setBusy('লগইন যাচাই ও ড্যাশবোর্ড লোড হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (res) {
    setBusy('', false); unlock();
    if (!res || !res.success) {
      document.getElementById('loginMsg').textContent = (res && res.message) || 'লগইন ব্যর্থ হয়েছে।';
      return;
    }
    closeLoginModal();
    onAuthSuccess(res.token, res.user, false, res.dashboard);
  }).withFailureHandler(function (err) {
    setBusy('', false); unlock();
    document.getElementById('loginMsg').textContent = (err && err.message) || 'সার্ভার ত্রুটি।';
  }).loginWithBp(bpCheck.bp, pw, getDeviceId(), navigator.userAgent.slice(0, 60));
}

function onAuthSuccess(token, user, silent, preloadedSummary) {
  appState.token = token;
  appState.user = user;
  localStorage.setItem('DUMKI_POLICE_TOKEN', token);
  syncAuthUi();
  if (preloadedSummary) {
    renderDashboardSummary(preloadedSummary);
  } else {
    loadDashboardStats(silent);
  }
  if (!silent && window.showWelcomePopupAfterLogin) {
    window.showWelcomePopupAfterLogin(token);
  }
}

function doLogout() {
  var tk = appState.token;
  appState.token = '';
  appState.user = null;
  localStorage.removeItem('DUMKI_POLICE_TOKEN');
  if (window.closeAdminPopup) window.closeAdminPopup();
  var aca = document.getElementById('admin-content-area');
  if (aca) aca.innerHTML = '';
  syncAuthUi();
  if (appState.publicSummary) renderDashboardSummary(appState.publicSummary);
  if (tk) google.script.run.logoutSession(tk);
  showToast('নিরাপদে লগআউট সম্পন্ন হয়েছে।');
}

function sendForgotOtp(btn) {
  var bpCheck = validateBpClient(document.getElementById('fpBp').value);
  if (!bpCheck.valid) { document.getElementById('loginMsg').textContent = bpCheck.message; return; }
  var unlock = lockBtn(btn, 'পাঠানো হচ্ছে...');
  setBusy('OTP পাঠানো হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (r) {
    setBusy('', false); unlock();
    document.getElementById('loginMsg').style.color = r.success ? 'var(--accent-success)' : 'var(--accent-danger)';
    document.getElementById('loginMsg').textContent = r.message;
  }).withFailureHandler(function (err) {
    setBusy('', false); unlock();
    document.getElementById('loginMsg').textContent = (err && err.message) || 'ত্রুটি';
  }).requestPasswordResetCode(bpCheck.bp, document.getElementById('fpMob4').value);
}

function confirmForgotOtp(btn) {
  var bpCheck = validateBpClient(document.getElementById('fpBp').value);
  if (!bpCheck.valid) { document.getElementById('loginMsg').textContent = bpCheck.message; return; }
  var unlock = lockBtn(btn, 'রিসেট হচ্ছে...');
  setBusy('পাসওয়ার্ড রিসেট করা হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (r) {
    setBusy('', false); unlock();
    document.getElementById('loginMsg').style.color = r.success ? 'var(--accent-success)' : 'var(--accent-danger)';
    document.getElementById('loginMsg').textContent = r.message;
    if (r.success) setTimeout(function () { toggleForgotPassword(false); }, 1200);
  }).withFailureHandler(function (err) {
    setBusy('', false); unlock();
    document.getElementById('loginMsg').textContent = (err && err.message) || 'ত্রুটি';
  }).confirmPasswordResetWithOtp(bpCheck.bp, document.getElementById('fpOtp').value, document.getElementById('fpNewPass').value);
}

/* ── ইউনিফাইড PIMS সদস্য এন্ট্রি ফরম (১০-ডিজিট BP ও ৫ দুমকি ইউনিয়ন ড্রপডাউন) ── */
window.__entryState = { mode: 'signup', targetBp: '', edu: [], fam: [], trn: [], exp: [] };

function openSignupModal() { openMemberEntryForm('signup', {}); }
function openAdminAddMemberModal() {
  if (!hasPerm('MANAGE_MEMBERS')) return showToast('অনুমতি নেই।', true);
  openMemberEntryForm('admin_add', {});
}
function openAdminEditMemberModal(bp) {
  if (!hasPerm('MANAGE_MEMBERS')) return showToast('অনুমতি নেই।', true);
  setBusy('সদস্যের তথ্য লোড হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (res) {
    setBusy('', false);
    if (!res || !res.success) return showToast('তথ্য পাওয়া যায়নি।', true);
    openMemberEntryForm('admin_edit', res.member);
  }).withFailureHandler(function (err) {
    setBusy('', false);
    showToast((err && err.message) || 'লোড ত্রুটি', true);
  }).getMemberDetail(appState.token, bp);
}
function closeSignupModal() { document.getElementById('signupModal').style.display = 'none'; }

function syncUnitSelect(mainSelId, unitSelId, selectedUnit) {
  var mu = document.getElementById(mainSelId).value;
  var list = (appState.options.unitsByMainUnit && appState.options.unitsByMainUnit[mu]) || [];
  document.getElementById(unitSelId).innerHTML = list.map(function (u) {
    return '<option value="' + escHtml(u) + '"' + (u === selectedUnit ? ' selected' : '') + '>' + escHtml(u) + '</option>';
  }).join('') || '<option value="">কোনো Unit নেই</option>';
}

window.__entryTab = 0;
function switchPimsTab(idx) {
  syncAllDynInputsFromDom();
  window.__entryTab = idx;
  var tabs = document.querySelectorAll('#signupFormBody .pims-tab');
  var panels = document.querySelectorAll('#signupFormBody .pims-panel');
  tabs.forEach(function (t, i) { t.classList.toggle('active', i === idx); });
  panels.forEach(function (p, i) { p.classList.toggle('active', i === idx); });
  var prevBtn = document.getElementById('btnFormPrev');
  var nextBtn = document.getElementById('btnFormNext');
  var subBtn = document.getElementById('btnFormSubmit');
  if (prevBtn) prevBtn.style.display = idx > 0 ? 'inline-flex' : 'none';
  if (nextBtn) nextBtn.style.display = idx < 3 ? 'inline-flex' : 'none';
  if (subBtn) subBtn.style.display = idx === 3 ? 'inline-flex' : 'none';
}

window.stepPimsTab = function (delta) {
  var cur = Number(window.__entryTab || 0);
  if (delta > 0 && cur === 0) {
    var bpCheck = validateBpClient(valOf('f_BP_Number'));
    if (!bpCheck.valid) { showToast(bpCheck.message, true); return; }
    if (!valOf('f_Name_BN')) { showToast('বাংলা নাম লিখুন।', true); return; }
    if (!valOf('f_Rank')) { showToast('র‌্যাংক নির্বাচন করুন।', true); return; }
    if (!valOf('f_Main_Unit') || !valOf('f_Unit')) { showToast('কর্মস্থল নির্বাচন করুন।', true); return; }
    if (window.__entryState.mode === 'signup') {
      var pw = (document.getElementById('f_Password') || {}).value || '';
      if (pw.length < 6) { showToast('কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন।', true); return; }
    }
  }
  var next = Math.max(0, Math.min(3, cur + delta));
  switchPimsTab(next);
};

function syncDynInputsFromHost(hostId, targetArr) {
  var host = document.getElementById(hostId);
  if (!host || !Array.isArray(targetArr)) return;
  var inputs = host.querySelectorAll('[data-dyn-idx][data-dyn-key]');
  inputs.forEach(function (el) {
    var idx = Number(el.getAttribute('data-dyn-idx'));
    var key = el.getAttribute('data-dyn-key');
    if (!isNaN(idx) && key && targetArr[idx]) {
      targetArr[idx][key] = el.value;
    }
  });
}

function syncAllDynInputsFromDom() {
  if (!window.__entryState) return;
  ['edu', 'fam', 'trn', 'exp'].forEach(function (k) {
    if (!Array.isArray(window.__entryState[k])) window.__entryState[k] = [];
    syncDynInputsFromHost('dynHost_' + k, window.__entryState[k]);
  });
}

function cleanDynListForSave(list) {
  if (!Array.isArray(list)) return [];
  return list.filter(function (row) {
    if (!row || typeof row !== 'object') return false;
    return Object.keys(row).some(function (k) {
      var v = String(row[k] == null ? '' : row[k]).trim();
      return v !== '' && v !== 'বাংলাদেশ';
    });
  });
}

function buildDynRowsMarkup(kind, list, fnUpdate, fnRemove) {
  if (!list.length) {
    return '<p class="muted-copy" style="font-size:12px;margin-bottom:8px;">কোনো সারি যুক্ত নেই। "+ নতুন সারি যোগ করুন" চাপুন।</p>';
  }
  return list.map(function (item, idx) {
    var bind = function (key) {
      return ' data-dyn-idx="' + idx + '" data-dyn-key="' + key + '" oninput="' + fnUpdate + '(\\'' + kind + '\\',' + idx + ',\\'' + key + '\\',this.value)" onchange="' + fnUpdate + '(\\'' + kind + '\\',' + idx + ',\\'' + key + '\\',this.value)"';
    };
    if (kind === 'edu') {
      return '<div class="pims-dyn-row">' +
        '<div><label class="field-label">ডিগ্রী</label><input type="text" placeholder="যেমন: এসএসসি / এইচএসসি / স্নাতক" value="' + escHtml(item.degree || '') + '"' + bind('degree') + '></div>' +
        '<div><label class="field-label">বিষয়/বিভাগ</label><input type="text" placeholder="যেমন: বিজ্ঞান / মানবিক" value="' + escHtml(item.subject || '') + '"' + bind('subject') + '></div>' +
        '<div><label class="field-label">প্রতিষ্ঠান</label><input type="text" placeholder="বিদ্যালয়/কলেজ/বিশ্ববিদ্যালয়" value="' + escHtml(item.institute || '') + '"' + bind('institute') + '></div>' +
        '<div><label class="field-label">বোর্ড/বিশ্ববিদ্যালয়</label><input type="text" placeholder="যেমন: বরিশাল বোর্ড" value="' + escHtml(item.board || '') + '"' + bind('board') + '></div>' +
        '<div><label class="field-label">পাশের সন</label><input type="text" placeholder="যেমন: ২০১৫" value="' + escHtml(item.year || '') + '"' + bind('year') + '></div>' +
        '<div><button type="button" class="btn-sm btn-danger" onclick="' + fnRemove + '(\\'' + kind + '\\',' + idx + ')">মুছুন</button></div>' +
        '</div>';
    }
    if (kind === 'fam') {
      return '<div class="pims-dyn-row">' +
        '<div><label class="field-label">সম্পর্ক</label><input type="text" value="' + escHtml(item.relation || '') + '" placeholder="পিতা/মাতা/স্ত্রী/সন্তান"' + bind('relation') + '></div>' +
        '<div><label class="field-label">নাম</label><input type="text" placeholder="পূর্ণ নাম" value="' + escHtml(item.name || '') + '"' + bind('name') + '></div>' +
        '<div><label class="field-label">NID নং</label><input type="text" placeholder="জাতীয় পরিচয়পত্র" value="' + escHtml(item.nid || '') + '"' + bind('nid') + '></div>' +
        '<div><label class="field-label">পেশা</label><input type="text" placeholder="পেশা" value="' + escHtml(item.occupation || '') + '"' + bind('occupation') + '></div>' +
        '<div><label class="field-label">রক্ত</label><input type="text" placeholder="যেমন: O+" value="' + escHtml(item.blood || '') + '"' + bind('blood') + '></div>' +
        '<div><label class="field-label">মোবাইল</label><input type="text" placeholder="01XXXXXXXXX" value="' + escHtml(item.mobile || '') + '"' + bind('mobile') + '></div>' +
        '<div><button type="button" class="btn-sm btn-danger" onclick="' + fnRemove + '(\\'' + kind + '\\',' + idx + ')">মুছুন</button></div>' +
        '</div>';
    }
    if (kind === 'trn') {
      return '<div class="pims-dyn-row">' +
        '<div><label class="field-label">ধরন</label><input type="text" value="' + escHtml(item.type || '') + '" placeholder="মৌলিক/অন্যান্য"' + bind('type') + '></div>' +
        '<div><label class="field-label">প্রশিক্ষণের নাম</label><input type="text" value="' + escHtml(item.name || '') + '"' + bind('name') + '></div>' +
        '<div><label class="field-label">প্রতিষ্ঠান</label><input type="text" value="' + escHtml(item.institute || '') + '"' + bind('institute') + '></div>' +
        '<div><label class="field-label">শুরুর তারিখ</label><input type="date" value="' + escHtml(item.start || '') + '"' + bind('start') + '></div>' +
        '<div><label class="field-label">শেষের তারিখ</label><input type="date" value="' + escHtml(item.end || '') + '"' + bind('end') + '></div>' +
        '<div><button type="button" class="btn-sm btn-danger" onclick="' + fnRemove + '(\\'' + kind + '\\',' + idx + ')">মুছুন</button></div>' +
        '</div>';
    }
    return '<div class="pims-dyn-row">' +
      '<div><label class="field-label">বিষয়</label><input type="text" value="' + escHtml(item.subject || '') + '"' + bind('subject') + '></div>' +
      '<div><label class="field-label">প্রতিষ্ঠান</label><input type="text" value="' + escHtml(item.institute || '') + '"' + bind('institute') + '></div>' +
      '<div><label class="field-label">যোগদান</label><input type="date" value="' + escHtml(item.start || '') + '"' + bind('start') + '></div>' +
      '<div><label class="field-label">প্রস্থান</label><input type="date" value="' + escHtml(item.end || '') + '"' + bind('end') + '></div>' +
      '<div><label class="field-label">দেশ</label><input type="text" value="' + escHtml(item.country || 'বাংলাদেশ') + '"' + bind('country') + '></div>' +
      '<div><button type="button" class="btn-sm btn-danger" onclick="' + fnRemove + '(\\'' + kind + '\\',' + idx + ')">মুছুন</button></div>' +
      '</div>';
  }).join('');
}

function renderDynTableRows(kind, focusNewRow) {
  var host = document.getElementById('dynHost_' + kind);
  if (!host) return;
  if (!window.__entryState) window.__entryState = { mode: 'signup', targetBp: '', edu: [], fam: [], trn: [], exp: [] };
  if (!Array.isArray(window.__entryState[kind])) window.__entryState[kind] = [];
  var list = window.__entryState[kind];
  var badge = document.getElementById('dynCount_' + kind);
  if (badge) badge.textContent = '(' + toBn(list.length) + ')';
  host.innerHTML = buildDynRowsMarkup(kind, list, 'updateDynItem', 'removeDynItem');
  if (focusNewRow && list.length) {
    var rows = host.querySelectorAll('.pims-dyn-row');
    var lastRow = rows[rows.length - 1];
    var firstInp = lastRow && lastRow.querySelector('input');
    if (firstInp) {
      try { firstInp.focus(); } catch (e) {}
    }
  }
}

window.addDynItem = function (kind) {
  if (!window.__entryState) window.__entryState = { mode: 'signup', targetBp: '', edu: [], fam: [], trn: [], exp: [] };
  if (!Array.isArray(window.__entryState[kind])) window.__entryState[kind] = [];
  syncDynInputsFromHost('dynHost_' + kind, window.__entryState[kind]);
  var blank = kind === 'edu' ? { degree: '', subject: '', institute: '', board: '', year: '' }
    : kind === 'fam' ? { relation: '', name: '', nid: '', occupation: '', blood: '', mobile: '' }
    : kind === 'trn' ? { type: 'মৌলিক', name: '', institute: '', start: '', end: '' }
    : { subject: '', institute: '', start: '', end: '', country: 'বাংলাদেশ' };
  window.__entryState[kind].push(blank);
  renderDynTableRows(kind, true);
};
window.updateDynItem = function (kind, idx, key, val) {
  if (!window.__entryState || !Array.isArray(window.__entryState[kind])) return;
  if (window.__entryState[kind][idx]) window.__entryState[kind][idx][key] = val;
};
window.removeDynItem = function (kind, idx) {
  if (!window.__entryState || !Array.isArray(window.__entryState[kind])) return;
  syncDynInputsFromHost('dynHost_' + kind, window.__entryState[kind]);
  window.__entryState[kind].splice(idx, 1);
  renderDynTableRows(kind, false);
};

window.refreshEntryCalculatedFields = function () {
  var rDt = (document.getElementById('f_Recruitment_Date') || {}).value || '';
  var uDt = (document.getElementById('f_Unit_Join_Date') || {}).value || '';
  var dob = (document.getElementById('f_DOB') || {}).value || '';
  var tsEl = document.getElementById('f_TotalServiceCalc');
  var usEl = document.getElementById('f_UnitServiceCalc');
  var retEl = document.getElementById('f_Retirement_Date');
  if (tsEl) tsEl.value = calcDurationTextClient(rDt);
  if (usEl) usEl.value = calcDurationTextClient(uDt);
  if (retEl) retEl.value = dob ? calcRetireClient(dob) : '';
};

function buildPermUnionOptionsHtml(selectedUnion) {
  var list = (appState.options && appState.options.addressOptions && appState.options.addressOptions.permUnions && appState.options.addressOptions.permUnions.length)
    ? appState.options.addressOptions.permUnions
    : DUMKI_UNIONS;
  var normSel = normalizeDumkiUnionClient(selectedUnion || '');
  return '<option value="">স্থায়ী ইউনিয়ন নির্বাচন করুন</option>' + list.map(function (u) {
    return '<option value="' + escHtml(u) + '"' + (u === normSel ? ' selected' : '') + '>' + escHtml(u) + '</option>';
  }).join('');
}

function openMemberEntryForm(mode, m) {
  m = m || {};
  loadUnitAndAddressOptions(function () {
    var cleanExistingBp = padLeadingZeroBpClient(m.BP_Number || '');
    window.__entryState = {
      mode: mode,
      targetBp: cleanExistingBp,
      edu: safeArrayJson(m.Education_JSON),
      fam: safeArrayJson(m.Family_JSON),
      trn: safeArrayJson(m.Training_JSON),
      exp: safeArrayJson(m.Experience_JSON)
    };

    var titleMap = {
      signup: '<i class="fas fa-user-plus"></i> নতুন পুলিশ সদস্য নিবন্ধন ফরম (PIMS)',
      admin_add: '<i class="fas fa-user-plus"></i> নতুন সদস্য যোগদান (অ্যাডমিন এন্ট্রি)',
      admin_edit: '<i class="fas fa-user-pen"></i> সদস্যের তথ্য সম্পাদনা — ' + escHtml(cleanExistingBp)
    };
    document.getElementById('memberEntryModalTitle').innerHTML = titleMap[mode] || 'সদস্য ফরম';

    var muOpts = (appState.options.mainUnits || []).map(function (u) {
      return '<option value="' + escHtml(u) + '"' + (u === (m.Main_Unit || appState.options.mainUnits[0]) ? ' selected' : '') + '>' + escHtml(u) + '</option>';
    }).join('');
    var rankOpts = function (sel) {
      return POLICE_RANKS.map(function (r) {
        return '<option value="' + escHtml(r) + '"' + (r === sel ? ' selected' : '') + '>' + escHtml(r) + '</option>';
      }).join('');
    };
    var bgOpts = BLOOD_GROUPS.map(function (b) {
      return '<option value="' + b + '"' + (b === m.Blood_Group ? ' selected' : '') + '>' + b + '</option>';
    }).join('');

    var unionDl = (appState.options.addressOptions.unions || DUMKI_UNIONS).map(function (u) { return '<option value="' + escHtml(u) + '">'; }).join('');
    var vilDl = (appState.options.addressOptions.villages || []).map(function (v) { return '<option value="' + escHtml(v) + '">'; }).join('');
    var autoRetire = m.DOB ? calcRetireClient(m.DOB) : (m.Retirement_Date || '');

    document.getElementById('signupFormBody').innerHTML =
      '<datalist id="dlUnions">' + unionDl + '</datalist><datalist id="dlVillages">' + vilDl + '</datalist>' +
      '<div class="pims-tabs">' +
      '<button type="button" class="pims-tab active" onclick="switchPimsTab(0)">১. চাকুরী ও ইউনিট তথ্য</button>' +
      '<button type="button" class="pims-tab" onclick="switchPimsTab(1)">২. ব্যক্তিগত ও ঠিকানা</button>' +
      '<button type="button" class="pims-tab" onclick="switchPimsTab(2)">৩. শিক্ষা ও পরিবার</button>' +
      '<button type="button" class="pims-tab" onclick="switchPimsTab(3)">৪. প্রশিক্ষণ ও অভিজ্ঞতা</button>' +
      '</div>' +

      '<div class="pims-panel active"><div class="form-grid">' +
      '<div><label class="field-label">বিপি নং (শুধুমাত্র ১০ ডিজিটের সংখ্যা, BP ছাড়া) *</label>' +
      '<input id="f_BP_Number" type="text" maxlength="10" inputmode="numeric" pattern="[0-9]{10}" placeholder="যেমন: 9012345678" value="' + escHtml(cleanExistingBp) + '"' + (mode === 'admin_edit' ? ' readonly' : ' oninput="sanitizeBpField(this)"') + '>' +
      '<div class="bp-hint">সতর্কতা: সামনে BP লিখবেন না — শুধু ১০টি সংখ্যা দিন।</div></div>' +
      '<div><label class="field-label">নাম (বাংলা) *</label><input id="f_Name_BN" type="text" value="' + escHtml(m.Name_BN || '') + '"></div>' +
      '<div><label class="field-label">নাম (ইংরেজি)</label><input id="f_Name_EN" type="text" value="' + escHtml(m.Name_EN || '') + '"></div>' +
      '<div><label class="field-label">র‌্যাংক / পদবী *</label><select id="f_Rank">' + rankOpts(m.Rank || 'কনস্টেবল') + '</select></div>' +
      '<div><label class="field-label">কর্মরত পদ (Designation)</label><input id="f_Designation" type="text" value="' + escHtml(m.Designation || '') + '" placeholder="যেমন: অফিসার ইনচার্জ / কনস্টেবল"></div>' +
      '<div><label class="field-label">ব্রাশ নং</label><input id="f_Brush_No" type="text" value="' + escHtml(m.Brush_No || '') + '"></div>' +
      '<div><label class="field-label">Main Unit *</label><select id="f_Main_Unit" onchange="syncUnitSelect(\\'f_Main_Unit\\',\\'f_Unit\\')">' + muOpts + '</select></div>' +
      '<div><label class="field-label">বর্তমান কর্মস্থল (Unit) *</label><select id="f_Unit"></select></div>' +
      '<div><label class="field-label">Sub-Unit (ফাঁড়ি/শাখা)</label><input id="f_Sub_Unit" type="text" value="' + escHtml(m.Sub_Unit || '') + '"></div>' +
      '<div><label class="field-label">সংযুক্ত ইউনিট (যদি থাকে)</label><input id="f_Attached_Unit" type="text" value="' + escHtml(m.Attached_Unit || '') + '"></div>' +
      '<div><label class="field-label">বর্তমান অবস্থা</label><select id="f_Account_Status">' +
      ['চাকুরীরত', 'পিআরএল', 'অবসরপ্রাপ্ত', 'সাময়িক বরখাস্ত'].map(function (st) { return '<option value="' + st + '"' + (st === (m.Account_Status || 'চাকুরীরত') ? ' selected' : '') + '>' + st + '</option>'; }).join('') +
      '</select></div>' +
      '<div><label class="field-label">চাকুরীতে যোগদানের তারিখ</label><input id="f_Recruitment_Date" type="date" value="' + escHtml(m.Recruitment_Date || '') + '" onchange="refreshEntryCalculatedFields()"></div>' +
      '<div><label class="field-label">চাকুরীর মেয়াদ (স্বয়ংক্রিয়)</label><input id="f_TotalServiceCalc" type="text" readonly value="' + escHtml(calcDurationTextClient(m.Recruitment_Date)) + '" style="color:var(--accent-gold);font-weight:700;"></div>' +
      '<div><label class="field-label">যোগদানের পদবী</label><select id="f_Joining_Rank"><option value="">নির্বাচন করুন</option>' + rankOpts(m.Joining_Rank || '') + '</select></div>' +
      '<div><label class="field-label">বর্তমান কর্মস্থলে যোগদান</label><input id="f_Unit_Join_Date" type="date" value="' + escHtml(m.Unit_Join_Date || '') + '" onchange="refreshEntryCalculatedFields()"></div>' +
      '<div><label class="field-label">বর্তমান কর্মকাল (স্বয়ংক্রিয়)</label><input id="f_UnitServiceCalc" type="text" readonly value="' + escHtml(calcDurationTextClient(m.Unit_Join_Date)) + '" style="color:var(--accent-success);font-weight:700;"></div>' +
      '<div><label class="field-label">বর্তমান পদে পদোন্নতির তারিখ</label><input id="f_Promotion_Date" type="date" value="' + escHtml(m.Promotion_Date || '') + '"></div>' +
      '<div><label class="field-label">বিসিএস ব্যাচ</label><input id="f_BCS_Batch" type="text" value="' + escHtml(m.BCS_Batch || '') + '"></div>' +
      '<div><label class="field-label">দায়িত্ব/মন্তব্য</label><input id="f_Duty_Comment" type="text" value="' + escHtml(m.Duty_Comment || '') + '"></div>' +
      (mode !== 'admin_edit' ? '<div><label class="field-label">' + (mode === 'signup' ? 'পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) *' : 'প্রাথমিক পাসওয়ার্ড (খালি রাখলে 123456)') + '</label><input id="f_Password" type="password"></div>' : '') +
      ((mode !== 'admin_edit' || (appState.user && appState.user.role === 'super_admin'))
        ? '<div><label class="field-label">' + (mode === 'admin_edit' ? 'নতুন ছবি প্রতিস্থাপন (সর্বোচ্চ ৫০০ কেবি)' : 'ছবি আপলোড (ঐচ্ছিক, সর্বোচ্চ ৫০০ কেবি)') + '</label>' +
          '<input id="f_Photo" type="file" accept="image/*" onchange="validatePhotoInputSize(this)">' +
          '<div class="photo-limit-hint"><i class="fas fa-circle-info"></i> সর্বোচ্চ ৫০০ কেবি (500 KB) — JPG / PNG। বড় ছবি দিলে আপলোড হবে না।</div></div>'
        : '') +
      '</div></div>' +

      '<div class="pims-panel"><div class="form-grid">' +
      '<div><label class="field-label">লিঙ্গ</label><select id="f_Gender"><option value="পুরুষ"' + (m.Gender !== 'মহিলা' ? ' selected' : '') + '>পুরুষ</option><option value="মহিলা"' + (m.Gender === 'মহিলা' ? ' selected' : '') + '>মহিলা</option></select></div>' +
      '<div><label class="field-label">রক্তের গ্রুপ</label><select id="f_Blood_Group"><option value="">নির্বাচন করুন</option>' + bgOpts + '</select></div>' +
      '<div><label class="field-label">ধর্ম</label><input id="f_Religion" type="text" value="' + escHtml(m.Religion || 'ইসলাম') + '"></div>' +
      '<div><label class="field-label">জন্ম তারিখ (গোপনীয়)</label><input id="f_DOB" type="date" value="' + escHtml(m.DOB || '') + '" oninput="refreshEntryCalculatedFields()" onchange="refreshEntryCalculatedFields()"></div>' +
      '<div><label class="field-label">স্বাভাবিক অবসর (৫৯ বছর অটো)</label><input id="f_Retirement_Date" type="date" readonly value="' + escHtml(autoRetire) + '"></div>' +
      '<div><label class="field-label">জাতীয় পরিচয়পত্র নং (NID)</label><input id="f_NID_No" type="text" value="' + escHtml(m.NID_No || '') + '"></div>' +
      '<div><label class="field-label">মোবাইল নম্বর *</label><input id="f_Mobile" type="text" value="' + escHtml(formatBdMobile(m.Mobile || '')) + '" placeholder="01XXXXXXXXX"></div>' +
      '<div><label class="field-label">মোবাইল (সরকারী)</label><input id="f_Official_Mobile" type="text" value="' + escHtml(formatBdMobile(m.Official_Mobile || '')) + '" placeholder="01XXXXXXXXX"></div>' +
      '<div><label class="field-label">ই-মেইল (ব্যক্তিগত)</label><input id="f_Personal_Email" type="email" value="' + escHtml(m.Personal_Email || '') + '"></div>' +
      '<div><label class="field-label">জরুরি যোগাযোগ</label><input id="f_Emergency_Contact" type="text" value="' + escHtml(formatBdMobile(m.Emergency_Contact || '')) + '"></div>' +
      '<div><label class="field-label">নিজ জেলা</label><input id="f_Home_District" type="text" value="' + escHtml(m.Home_District || 'পটুয়াখালী') + '"></div>' +
      '<div><label class="field-label">উচ্চতা</label><input id="f_Height" type="text" value="' + escHtml(m.Height || '') + '" placeholder="যেমন: 5 ফুট 7 ইঞ্চি"></div>' +
      '<div><label class="field-label">ওজন</label><input id="f_Weight" type="text" value="' + escHtml(m.Weight || '') + '" placeholder="যেমন: 68 কেজি"></div>' +
      '<div><label class="field-label">সনাক্তকরণ চিহ্ন</label><input id="f_Identification_Mark" type="text" value="' + escHtml(m.Identification_Mark || '') + '"></div>' +
      '<div><label class="field-label">ক্ষুদ্র নৃগোষ্ঠী কিনা</label><select id="f_Ethnic_Minority"><option value="না"' + (m.Ethnic_Minority !== 'হ্যাঁ' ? ' selected' : '') + '>না</option><option value="হ্যাঁ"' + (m.Ethnic_Minority === 'হ্যাঁ' ? ' selected' : '') + '>হ্যাঁ</option></select></div>' +
      '<div><label class="field-label">পিতার নাম</label><input id="f_Father_Name" type="text" value="' + escHtml(m.Father_Name || '') + '"></div>' +
      '<div><label class="field-label">মাতার নাম</label><input id="f_Mother_Name" type="text" value="' + escHtml(m.Mother_Name || '') + '"></div>' +
      '<div><label class="field-label">বৈবাহিক অবস্থা</label><select id="f_Marital_Status"><option value="">নির্বাচন করুন</option><option value="বিবাহিত"' + (m.Marital_Status === 'বিবাহিত' ? ' selected' : '') + '>বিবাহিত</option><option value="অবিবাহিত"' + (m.Marital_Status === 'অবিবাহিত' ? ' selected' : '') + '>অবিবাহিত</option></select></div>' +
      '<div><label class="field-label">স্পাউস (স্বামী/স্ত্রী)-এর নাম</label><input id="f_Spouse_Name" type="text" value="' + escHtml(m.Spouse_Name || '') + '"></div>' +
      '<div><label class="field-label">স্পাউসের নিজ জেলা</label><input id="f_Spouse_District" type="text" value="' + escHtml(m.Spouse_District || '') + '"></div>' +
      '<div><label class="field-label">বর্তমান জেলা (৬৪ জেলা)</label><select id="f_Present_District">' +
      (function () {
        var curPres = normNfc(m.Present_District || 'পটুয়াখালী');
        var list = BD_DISTRICTS.slice();
        if (curPres && !list.some(function (d) { return normNfc(d) === curPres; })) list.unshift(m.Present_District);
        return list.map(function (d) {
          return '<option value="' + escHtml(d) + '"' + (normNfc(d) === curPres ? ' selected' : '') + '>' + escHtml(d) + '</option>';
        }).join('');
      })() +
      '</select></div>' +
      '<div><label class="field-label">বর্তমান থানা</label><input id="f_Present_Thana" type="text" value="' + escHtml(m.Present_Thana || 'দুমকি') + '"></div>' +
      '<div><label class="field-label">বর্তমান ইউনিয়ন</label><input id="f_Present_Union" type="text" list="dlUnions" value="' + escHtml(m.Present_Union || '') + '"></div>' +
      '<div><label class="field-label">বর্তমান গ্রাম/রাস্তা</label><input id="f_Present_Village" type="text" list="dlVillages" value="' + escHtml(m.Present_Village || '') + '"></div>' +
      '<div><label class="field-label">স্থায়ী জেলা (নির্ধারিত)</label><input id="f_Perm_District" type="text" readonly value="পটুয়াখালী" style="opacity:.8;cursor:not-allowed;"></div>' +
      '<div><label class="field-label">স্থায়ী থানা/উপজেলা (নির্ধারিত)</label><input id="f_Perm_Thana" type="text" readonly value="দুমকি" style="opacity:.8;cursor:not-allowed;"></div>' +
      '<div><label class="field-label">স্থায়ী ইউনিয়ন (দুমকি উপজেলা — ৫টি ইউনিয়ন) *</label><select id="f_Perm_Union">' + buildPermUnionOptionsHtml(m.Perm_Union) + '</select></div>' +
      '<div><label class="field-label">স্থায়ী গ্রাম/রাস্তা</label><input id="f_Perm_Village" type="text" list="dlVillages" value="' + escHtml(m.Perm_Village || '') + '"></div>' +
      '</div></div>' +

      '<div class="pims-panel">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><h4 style="color:var(--accent-gold);">শিক্ষাগত যোগ্যতা <span id="dynCount_edu"></span></h4><button type="button" class="btn-sm btn-primary" onclick="addDynItem(\\'edu\\')">+ নতুন সারি যোগ করুন</button></div>' +
      '<div id="dynHost_edu"></div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin:16px 0 8px;"><h4 style="color:var(--accent-gold);">পারিবারিক তথ্য <span id="dynCount_fam"></span></h4><button type="button" class="btn-sm btn-primary" onclick="addDynItem(\\'fam\\')">+ নতুন সারি যোগ করুন</button></div>' +
      '<div id="dynHost_fam"></div>' +
      '</div>' +

      '<div class="pims-panel">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><h4 style="color:var(--accent-gold);">অভ্যন্তরীণ/বৈদেশিক প্রশিক্ষণ <span id="dynCount_trn"></span></h4><button type="button" class="btn-sm btn-primary" onclick="addDynItem(\\'trn\\')">+ প্রশিক্ষণ যোগ করুন</button></div>' +
      '<div id="dynHost_trn"></div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin:16px 0 8px;"><h4 style="color:var(--accent-gold);">পূর্ব অভিজ্ঞতা <span id="dynCount_exp"></span></h4><button type="button" class="btn-sm btn-primary" onclick="addDynItem(\\'exp\\')">+ অভিজ্ঞতা যোগ করুন</button></div>' +
      '<div id="dynHost_exp"></div>' +
      '</div>' +

      '<div style="margin-top:18px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;border-top:1px solid var(--border-hairline);padding-top:14px;">' +
      '<button type="button" class="btn-sm btn-ghost" onclick="closeSignupModal()">বাতিল</button>' +
      '<div style="display:flex;gap:10px;align-items:center;">' +
      '<button type="button" id="btnFormPrev" class="btn-sm btn-ghost" style="display:none;" onclick="stepPimsTab(-1)"><i class="fas fa-arrow-left"></i> পূর্ববর্তী</button>' +
      '<button type="button" id="btnFormNext" class="btn-sm btn-primary" onclick="stepPimsTab(1)">পরবর্তী <i class="fas fa-arrow-right"></i></button>' +
      '<button type="button" id="btnFormSubmit" class="btn-signup-nav" style="display:none;" onclick="submitMemberEntryForm(this)"><i class="fas fa-save"></i> ' +
      (mode === 'signup' ? 'নিবন্ধন আবেদন জমা দিন' : (mode === 'admin_edit' ? 'তথ্য আপডেট সংরক্ষণ করুন' : 'নতুন সদস্য ডাটাবেজে যোগ করুন')) +
      '</button></div></div>';

    syncUnitSelect('f_Main_Unit', 'f_Unit', m.Unit || '');
    renderDynTableRows('edu');
    renderDynTableRows('fam');
    renderDynTableRows('trn');
    renderDynTableRows('exp');
    switchPimsTab(0);
    document.getElementById('signupModal').style.display = 'flex';
  });
}

function readFileAsBase64(fileInput, cb) {
  var f = fileInput && fileInput.files && fileInput.files[0];
  if (!f) return cb('', '', false);
  if (!window.validatePhotoInputSize(fileInput)) {
    return cb('', '', true);
  }
  var reader = new FileReader();
  reader.onload = function () { cb(reader.result, f.type || 'image/jpeg', false); };
  reader.onerror = function () {
    showToast('ছবি পড়া যায়নি। অনুগ্রহ করে অন্য ছবি নির্বাচন করুন।', true);
    cb('', '', true);
  };
  reader.readAsDataURL(f);
}

function valOf(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }

function submitMemberEntryForm(btn) {
  syncAllDynInputsFromDom();
  var st = window.__entryState;
  var bpCheck = validateBpClient(valOf('f_BP_Number'));
  if (!bpCheck.valid) {
    switchPimsTab(0);
    return showToast(bpCheck.message, true);
  }
  if (!valOf('f_Name_BN')) {
    switchPimsTab(0);
    return showToast('বাংলা নাম লিখুন।', true);
  }
  if (!valOf('f_Mobile')) {
    switchPimsTab(1);
    return showToast('মোবাইল নম্বর লিখুন।', true);
  }
  if (st.mode === 'signup') {
    var pw = (document.getElementById('f_Password') || {}).value || '';
    if (pw.length < 6) {
      switchPimsTab(0);
      return showToast('কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন।', true);
    }
  }
  var photoEl = document.getElementById('f_Photo');
  if (photoEl && photoEl.files && photoEl.files[0] && !window.validatePhotoInputSize(photoEl)) {
    switchPimsTab(0);
    return;
  }
  var unlock = lockBtn(btn, 'সংরক্ষণ হচ্ছে...');
  setBusy('সদস্যের তথ্য সংরক্ষণ হচ্ছে...', true);

  readFileAsBase64(photoEl, function (b64, mime, aborted) {
    if (aborted) {
      setBusy('', false); unlock();
      return;
    }
    var dobVal = valOf('f_DOB');
    var payload = {
      BP_Number: bpCheck.bp,
      Name_BN: valOf('f_Name_BN'),
      Name_EN: valOf('f_Name_EN'),
      Rank: valOf('f_Rank'),
      Designation: valOf('f_Designation') || valOf('f_Rank'),
      Brush_No: valOf('f_Brush_No'),
      Main_Unit: valOf('f_Main_Unit'),
      Unit: valOf('f_Unit'),
      Sub_Unit: valOf('f_Sub_Unit'),
      Attached_Unit: valOf('f_Attached_Unit'),
      Account_Status: valOf('f_Account_Status') || 'চাকুরীরত',
      Recruitment_Date: valOf('f_Recruitment_Date'),
      Joining_Rank: valOf('f_Joining_Rank'),
      Unit_Join_Date: valOf('f_Unit_Join_Date'),
      Promotion_Date: valOf('f_Promotion_Date'),
      BCS_Batch: valOf('f_BCS_Batch'),
      Duty_Comment: valOf('f_Duty_Comment'),
      Gender: valOf('f_Gender'),
      Blood_Group: valOf('f_Blood_Group'),
      Religion: valOf('f_Religion'),
      DOB: dobVal,
      Retirement_Date: dobVal ? calcRetireClient(dobVal) : valOf('f_Retirement_Date'),
      NID_No: valOf('f_NID_No'),
      Mobile: formatBdMobile(valOf('f_Mobile')),
      Official_Mobile: formatBdMobile(valOf('f_Official_Mobile')),
      Personal_Email: valOf('f_Personal_Email'),
      Emergency_Contact: formatBdMobile(valOf('f_Emergency_Contact')),
      Home_District: valOf('f_Home_District'),
      Height: valOf('f_Height'),
      Weight: valOf('f_Weight'),
      Identification_Mark: valOf('f_Identification_Mark'),
      Ethnic_Minority: valOf('f_Ethnic_Minority'),
      Father_Name: valOf('f_Father_Name'),
      Mother_Name: valOf('f_Mother_Name'),
      Marital_Status: valOf('f_Marital_Status'),
      Spouse_Name: valOf('f_Spouse_Name'),
      Spouse_District: valOf('f_Spouse_District'),
      Present_District: valOf('f_Present_District'),
      Present_Thana: valOf('f_Present_Thana'),
      Present_Union: valOf('f_Present_Union'),
      Present_Village: valOf('f_Present_Village'),
      Perm_District: 'পটুয়াখালী',
      Perm_Thana: 'দুমকি',
      Perm_Union: valOf('f_Perm_Union'),
      Perm_Village: valOf('f_Perm_Village'),
      Education_JSON: JSON.stringify(cleanDynListForSave(st.edu)),
      Family_JSON: JSON.stringify(cleanDynListForSave(st.fam)),
      Training_JSON: JSON.stringify(cleanDynListForSave(st.trn)),
      Experience_JSON: JSON.stringify(cleanDynListForSave(st.exp)),
      photoBase64: b64,
      photoMime: mime
    };

    var done = function (res, refresh) {
      setBusy('', false); unlock();
      if (res && res.success) {
        closeSignupModal();
        showToast(res.message);
        if (refresh) {
          loadDashboardStats(true);
          if (document.getElementById('dirTableWrap')) runDirectorySearch();
        }
      } else {
        showToast((res && res.message) || 'সংরক্ষণ ব্যর্থ হয়েছে।', true);
      }
    };
    var fail = function (err) {
      setBusy('', false); unlock();
      showToast((err && err.message) || 'সার্ভার ত্রুটি।', true);
    };

    if (st.mode === 'signup') {
      payload.password = (document.getElementById('f_Password') || {}).value || '';
      google.script.run.withSuccessHandler(function (res) { done(res, false); }).withFailureHandler(fail).submitMemberSignup(payload);
    } else if (st.mode === 'admin_add') {
      payload.initialPassword = (document.getElementById('f_Password') || {}).value || '123456';
      google.script.run.withSuccessHandler(function (res) { done(res, true); }).withFailureHandler(fail).adminCreateMember(appState.token, payload);
    } else if (st.mode === 'admin_edit') {
      google.script.run.withSuccessHandler(function (res) { done(res, true); }).withFailureHandler(fail)
        .adminDirectUpdateMember(appState.token, st.targetBp, payload, 'অ্যাডমিন প্যানেল থেকে PIMS তথ্য হালনাগাদ');
    }
  });
}

/* ── ড্যাশবোর্ড পরিসংখ্যান (ইউনিয়ন ভিত্তিক স্থায়ী ঠিকানা) ── */
function renderDashboardSummary(s) {
  if (!s) return;
  document.getElementById('statTotalMembers').textContent = toBn(s.totalMembers);
  document.getElementById('statMale').textContent = toBn(s.maleCount);
  document.getElementById('statFemale').textContent = toBn(s.femaleCount);
  document.getElementById('statUnitsCount').textContent = toBn(s.unitCount || Object.keys(s.byUnit || {}).length);
  if (document.getElementById('statRetiredCount')) document.getElementById('statRetiredCount').textContent = toBn(s.retiredCount || 0);
  if (document.getElementById('statUpcomingRetire')) document.getElementById('statUpcomingRetire').textContent = toBn(s.upcomingRetireCount || 0);
  document.getElementById('statPendingReg').textContent = toBn(s.pendingRegistrations);
  document.getElementById('statPendingChanges').textContent = toBn(s.pendingChangeRequests);
  document.getElementById('statTrashCount').textContent = toBn(s.trashCount || 0);

  renderRankDonutAndTable(s.rankTable || [], s.totalMembers, s.maleCount, s.femaleCount);
  renderBarList('breakdownUnit', s.byUnit, s.totalMembers, 'unit');
  renderBarList('breakdownLocation', s.byPermUnion || {}, s.totalMembers, 'permUnion');
}

function loadDashboardStats(silent) {
  if (!silent) setBusy('ড্যাশবোর্ড পরিসংখ্যান লোড হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (res) {
    if (!silent) setBusy('', false);
    if (!res || !res.success) return;
    renderDashboardSummary(res.summary);
  }).withFailureHandler(function () {
    if (!silent) setBusy('', false);
  }).getDashboardStats(appState.token);
}

function renderRankDonutAndTable(rankTable, total, maleTotal, femaleTotal) {
  var donut = document.getElementById('fhRankDonut');
  var leg = document.getElementById('fhRankLeg');
  var tbody = document.getElementById('fhRankTbody');
  var tfoot = document.getElementById('fhRankTfoot');
  document.getElementById('fhDonutTotal').textContent = toBn(total || 0);

  if (!rankTable || !rankTable.length) {
    donut.style.background = 'conic-gradient(var(--border-hairline) 0 100%)';
    leg.innerHTML = '<span class="muted-copy" style="font-size:13px;">তথ্য নেই</span>';
    tbody.innerHTML = '<tr><td colspan="4" class="muted-copy">কোনো সদস্য পাওয়া যায়নি</td></tr>';
    tfoot.innerHTML = '';
    return;
  }

  var acc = 0;
  var slices = [];
  leg.innerHTML = rankTable.map(function (r, idx) {
    var col = RANK_PALETTE[idx % RANK_PALETTE.length];
    var pct = total ? (r.total / total) * 100 : 0;
    var next = acc + pct;
    slices.push(col + ' ' + acc.toFixed(2) + '% ' + next.toFixed(2) + '%');
    acc = next;
    return '<div class="fh-leg-i" style="cursor:pointer" onclick="handleStatCardClick(function(){ openMemberDirectory({rank:\\'' + escHtml(r.rank) + '\\'}); })"><span class="fh-dot" style="background:' + col + '"></span><span>' + escHtml(r.rank) + ' (' + toBn(r.total) + ')</span></div>';
  }).join('');

  donut.style.background = 'conic-gradient(' + slices.join(',') + ')';

  tbody.innerHTML = rankTable.map(function (r) {
    return '<tr style="cursor:pointer" onclick="handleStatCardClick(function(){ openMemberDirectory({rank:\\'' + escHtml(r.rank) + '\\'}); })">' +
      '<td>' + escHtml(r.rank) + '</td>' +
      '<td><b>' + toBn(r.total) + '</b></td>' +
      '<td style="color:var(--accent-blue);font-weight:600;">' + toBn(r.male) + '</td>' +
      '<td style="color:#db2777;font-weight:600;">' + toBn(r.female) + '</td></tr>';
  }).join('');

  tfoot.innerHTML = '<tr><td>মোট</td><td>' + toBn(total) + '</td><td>' + toBn(maleTotal) + '</td><td>' + toBn(femaleTotal) + '</td></tr>';
}

function renderBarList(elId, mapObj, total, filterKind) {
  var el = document.getElementById(elId);
  var keys = Object.keys(mapObj || {});
  var entries;
  if (filterKind === 'permUnion') {
    var ordered = [];
    DUMKI_UNIONS.forEach(function (u) {
      ordered.push([u, Number(mapObj[u] || 0)]);
    });
    keys.forEach(function (k) {
      if (DUMKI_UNIONS.indexOf(k) === -1 && Number(mapObj[k] || 0) > 0) {
        ordered.push([k, Number(mapObj[k])]);
      }
    });
    entries = ordered;
  } else {
    entries = keys.map(function (k) { return [k, mapObj[k]]; })
      .sort(function (a, b) { return b[1] - a[1]; }).slice(0, 10);
  }
  if (!entries.length) { el.innerHTML = '<p class="muted-copy" style="font-size:13px;">তথ্য নেই</p>'; return; }
  el.innerHTML = entries.map(function (it) {
    var pct = total ? Math.round((it[1] / total) * 100) : 0;
    var clickAttr = filterKind === 'permUnion'
      ? ' onclick="handleStatCardClick(function(){ openMemberDirectory({permUnion:\\'' + escHtml(it[0]) + '\\'}); })"'
      : ' onclick="handleStatCardClick(function(){ openMemberDirectory({unit:\\'' + escHtml(it[0]) + '\\'}); })"';
    return '<div class="fh-bar-r clickable"' + clickAttr + '>' +
      '<div class="fh-bar-top"><span>' + escHtml(it[0]) + '</span><span><b>' + toBn(it[1]) + '</b> (' + toBn(pct) + '%)</span></div>' +
      '<div class="fh-bar-track"><div class="fh-bar-fill" style="width:' + pct + '%"></div></div></div>';
  }).join('');
}

/* ── সদস্য ডিরেক্টরি ── */
function openMemberDirectory(presetFilters) {
  if (!appState.token) return showToast('প্রথমে ১০ ডিজিটের বিপি নম্বর দিয়ে লগইন করুন।', true);
  var area = document.getElementById('admin-content-area');
  var muOpts = (appState.options.mainUnits || []).map(function (m) { return '<option value="' + escHtml(m) + '">' + escHtml(m) + '</option>'; }).join('');
  var rankOpts = POLICE_RANKS.map(function (r) { return '<option value="' + escHtml(r) + '">' + escHtml(r) + '</option>'; }).join('');
  var bgOpts = BLOOD_GROUPS.map(function (b) { return '<option value="' + b + '">' + b + '</option>'; }).join('');
  var unionOpts = DUMKI_UNIONS.map(function (u) { return '<option value="' + escHtml(u) + '">' + escHtml(u) + '</option>'; }).join('') + '<option value="অনির্ধারিত">অনির্ধারিত</option>';
  var canManage = hasPerm('MANAGE_MEMBERS');

  area.innerHTML = '<div class="glass-panel">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">' +
    '<h3 style="margin:0;"><i class="fas fa-users"></i> পুলিশ সদস্য তালিকা ও ব্যবস্থাপনা</h3>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
    '<button class="btn-sm btn-ghost" onclick="openRetiredMembersManager()"><i class="fas fa-medal"></i> অবসরপ্রাপ্ত তালিকা</button>' +
    (canManage ? '<button class="btn-sm btn-success" onclick="openAdminAddMemberModal()"><i class="fas fa-user-plus"></i> নতুন সদস্য যোগ</button>' : '') +
    '</div></div>' +
    '<div class="dr-filter-bar">' +
    '<input type="text" id="dirSearch" placeholder="১০ ডিজিট বিপি / নাম / মোবাইল লিখে Enter..." onkeydown="if(event.key===\\'Enter\\') runDirectorySearch()">' +
    '<select id="dirMainUnit" onchange="runDirectorySearch()"><option value="">সব কর্মস্থল</option>' + muOpts + '</select>' +
    '<select id="dirRank" onchange="runDirectorySearch()"><option value="">সব র‌্যাংক</option>' + rankOpts + '</select>' +
    '<select id="dirGender" onchange="runDirectorySearch()"><option value="">সব লিঙ্গ</option><option value="পুরুষ">পুরুষ</option><option value="মহিলা">মহিলা</option></select>' +
    '<select id="dirBlood" onchange="runDirectorySearch()"><option value="">সব রক্তের গ্রুপ</option>' + bgOpts + '</select>' +
    '<select id="dirPermUnion" onchange="runDirectorySearch()"><option value="">সব স্থায়ী ইউনিয়ন (দুমকি)</option>' + unionOpts + '</select>' +
    '<input type="text" id="dirPerm" placeholder="স্থায়ী গ্রাম/রাস্তা" onkeydown="if(event.key===\\'Enter\\') runDirectorySearch()">' +
    '<div class="dr-tenure-box">' +
    '<select id="dirSvcOp" onchange="runDirectorySearch()"><option value="">কর্মকাল (সব)</option><option value="gte">কর্মকাল ≥</option><option value="lte">কর্মকাল ≤</option></select>' +
    '<input type="number" id="dirSvcVal" placeholder="সংখ্যা" min="0">' +
    '<select id="dirSvcUnit" onchange="runDirectorySearch()"><option value="months">মাস</option><option value="years">বছর</option></select>' +
    '</div>' +
    '<button type="button" class="btn-sm btn-primary" onclick="runDirectorySearch(this)"><i class="fas fa-search"></i> খুঁজুন</button>' +
    '<button type="button" class="btn-sm btn-ghost" onclick="resetDirectoryFilters()">রিসেট</button>' +
    '<button type="button" class="btn-sm btn-success" onclick="exportDirectoryCsv()"><i class="fas fa-file-excel"></i> ফিল্টার Excel</button>' +
    '<button type="button" class="btn-sm btn-warn" onclick="printDirectoryTable()"><i class="fas fa-print"></i> প্রিন্ট / PDF</button>' +
    '</div>' +
    '<div id="dirSelectionBar" class="dir-sel-bar" style="display:none;">' +
    '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
    '<span style="font-weight:700;color:var(--accent-gold);"><i class="fas fa-check-square"></i> মার্ককৃত: <b id="dirSelCount">০</b> জন</span>' +
    '<button type="button" class="btn-sm btn-ghost" onclick="toggleAllDirCheckboxes(true)">সব মার্ক করুন</button>' +
    '<button type="button" class="btn-sm btn-ghost" onclick="toggleAllDirCheckboxes(false)">মার্ক সরান</button>' +
    '</div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
    '<button type="button" class="btn-sm btn-success" onclick="downloadSelectedMembersServerPdf(\\'pims\\',this)"><i class="fas fa-file-pdf"></i> সার্ভার PDF ডাউনলোড (PIMS)</button>' +
    '<button type="button" class="btn-sm btn-primary" onclick="downloadSelectedMembersServerPdf(\\'roster\\',this)"><i class="fas fa-table-list"></i> তালিকা সার্ভার PDF</button>' +
    '</div></div>' +
    '<div id="dirTableWrap" style="overflow-x:auto;"><p class="muted-copy">লোড হচ্ছে...</p></div>' +
    '</div>';

  window.__dirPreset = presetFilters || {};
  if (presetFilters && presetFilters.rank && document.getElementById('dirRank')) {
    document.getElementById('dirRank').value = presetFilters.rank;
  }
  if (presetFilters && presetFilters.gender && document.getElementById('dirGender')) {
    document.getElementById('dirGender').value = presetFilters.gender;
  }
  if (presetFilters && presetFilters.permUnion && document.getElementById('dirPermUnion')) {
    document.getElementById('dirPermUnion').value = presetFilters.permUnion;
  }
  runDirectorySearch();
}

window.getSelectedDirBps = function () {
  var list = [];
  document.querySelectorAll('.dir-row-chk:checked').forEach(function (chk) {
    if (chk.value) list.push(chk.value);
  });
  return list;
};

window.updateDirSelectionCount = function () {
  var chks = document.querySelectorAll('.dir-row-chk');
  var checked = document.querySelectorAll('.dir-row-chk:checked');
  var cEl = document.getElementById('dirSelCount');
  if (cEl) cEl.textContent = toBn(checked.length);
  var allChk = document.getElementById('dirSelectAll');
  if (allChk) {
    allChk.checked = chks.length > 0 && checked.length === chks.length;
    allChk.indeterminate = checked.length > 0 && checked.length < chks.length;
  }
};

window.toggleAllDirCheckboxes = function (checked) {
  document.querySelectorAll('.dir-row-chk').forEach(function (chk) {
    chk.checked = Boolean(checked);
  });
  updateDirSelectionCount();
};

window.downloadSelectedMembersServerPdf = function (mode, btn) {
  var bps = getSelectedDirBps();
  if (!bps.length) {
    return showToast('সার্ভার PDF ডাউনলোডের জন্য কমপক্ষে একজন সদস্যের নামের পাশে মার্ক করুন।', true);
  }
  var unlock = btn ? lockBtn(btn, 'PDF তৈরি হচ্ছে...') : function () {};
  setBusy('সার্ভার PDF (' + toBn(bps.length) + ' জন) তৈরি হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (res) {
    setBusy('', false); unlock();
    if (!res || !res.success) {
      return showToast((res && res.message) || 'সার্ভার PDF তৈরি ব্যর্থ হয়েছে।', true);
    }
    var a = document.createElement('a');
    a.href = 'data:application/pdf;base64,' + res.base64;
    a.download = res.fileName || 'DUPMP_Server_PDF.pdf';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { document.body.removeChild(a); }, 300);
    showToast(toBn(res.count || bps.length) + ' জন সদস্যের সার্ভার PDF ডাউনলোড শুরু হয়েছে।');
  }).withFailureHandler(function (err) {
    setBusy('', false); unlock();
    showToast((err && err.message) || 'সার্ভার PDF ত্রুটি।', true);
  }).generateBulkMembersPdf(appState.token, bps, mode || 'pims');
};

window.openServerPdfCenter = function () {
  if (!appState.token) return showToast('প্রথমে ১০ ডিজিটের বিপি নম্বর দিয়ে লগইন করুন।', true);
  var area = document.getElementById('admin-content-area');
  var muOpts = (appState.options.mainUnits || []).map(function (m) { return '<option value="' + escHtml(m) + '">' + escHtml(m) + '</option>'; }).join('');
  var unionOpts = DUMKI_UNIONS.map(function (u) { return '<option value="' + escHtml(u) + '">' + escHtml(u) + '</option>'; }).join('');
  area.innerHTML = '<div class="glass-panel">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">' +
    '<h3 style="margin:0;"><i class="fas fa-file-pdf"></i> সার্ভার PDF ডাউনলোড কেন্দ্র (নাম মার্ক করে ডাউনলোড)</h3>' +
    '<button class="btn-sm btn-ghost" onclick="openMemberDirectory()"><i class="fas fa-users"></i> পূর্ণাঙ্গ ডিরেক্টরি</button>' +
    '</div>' +
    '<div class="dr-filter-bar">' +
    '<input type="text" id="spdfSearch" placeholder="বিপি / নাম লিখে খুঁজুন..." oninput="runServerPdfSearch()">' +
    '<select id="spdfUnit" onchange="runServerPdfSearch()"><option value="">সব কর্মস্থল</option>' + muOpts + '</select>' +
    '<select id="spdfUnion" onchange="runServerPdfSearch()"><option value="">সব স্থায়ী ইউনিয়ন</option>' + unionOpts + '</select>' +
    '</div>' +
    '<div id="dirSelectionBar" class="dir-sel-bar">' +
    '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
    '<label class="name-chk-label"><input type="checkbox" id="dirSelectAll" class="chk-wrap" onchange="toggleAllDirCheckboxes(this.checked)"> <span>সব সদস্য মার্ক করুন</span></label>' +
    '<span style="font-weight:700;color:var(--accent-gold);">নির্বাচিত: <b id="dirSelCount">০</b> জন</span>' +
    '</div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
    '<button type="button" class="btn-sm btn-success" onclick="downloadSelectedMembersServerPdf(\\'pims\\',this)"><i class="fas fa-file-pdf"></i> মার্ক করা PIMS PDF (সর্বোচ্চ ২৫)</button>' +
    '<button type="button" class="btn-sm btn-primary" onclick="downloadSelectedMembersServerPdf(\\'roster\\',this)"><i class="fas fa-table-list"></i> মার্ক করা তালিকা PDF</button>' +
    '</div></div>' +
    '<div id="spdfTableWrap" style="overflow-x:auto;"><p class="muted-copy">সদস্য তালিকা লোড হচ্ছে...</p></div>' +
    '</div>';
  runServerPdfSearch();
};

window.runServerPdfSearch = function () {
  var f = {
    search: (document.getElementById('spdfSearch') || {}).value || '',
    mainUnit: (document.getElementById('spdfUnit') || {}).value || '',
    permUnion: (document.getElementById('spdfUnion') || {}).value || ''
  };
  google.script.run.withSuccessHandler(function (res) {
    if (!res || !res.success) return;
    var rows = (res.members || []).map(function (m, idx) {
      var bpStr = padLeadingZeroBpClient(m.BP_Number);
      var permTxt = [m.Perm_Union, m.Perm_Thana || 'দুমকি', m.Perm_District || 'পটুয়াখালী'].filter(Boolean).join(', ');
      return '<tr>' +
        '<td>' + toBn(idx + 1) + '</td>' +
        '<td><label class="name-chk-label"><input type="checkbox" class="dir-row-chk chk-wrap" value="' + escHtml(bpStr) + '" onchange="updateDirSelectionCount()"><span>' + escHtml(m.Name_BN) + '</span></label></td>' +
        '<td><b style="font-family:\\'JetBrains Mono\\',monospace;">' + escHtml(bpStr) + '</b></td>' +
        '<td>' + escHtml(m.Rank) + '</td>' +
        '<td>' + escHtml(m.Unit || m.Main_Unit) + '</td>' +
        '<td><small>' + escHtml(permTxt) + '</small></td>' +
        '<td><button class="btn-sm btn-success" onclick="downloadMemberPdf(\\'' + escHtml(bpStr) + '\\',this)"><i class="fas fa-file-pdf"></i> PDF</button></td>' +
        '</tr>';
    }).join('') || '<tr><td colspan="7" style="text-align:center;" class="muted-copy">কোনো সদস্য পাওয়া যায়নি।</td></tr>';
    var wrap = document.getElementById('spdfTableWrap');
    if (wrap) {
      wrap.innerHTML = '<table><thead><tr><th>ক্রমিক</th><th>নাম (পাশে মার্ক করুন)</th><th>বিপি নং</th><th>পদবী</th><th>কর্মস্থল</th><th>স্থায়ী ঠিকানা</th><th>একক PDF</th></tr></thead><tbody>' + rows + '</tbody></table>';
      updateDirSelectionCount();
    }
  }).listMembersDirectory(appState.token, f);
};

function resetDirectoryFilters() {
  window.__dirPreset = {};
  ['dirSearch', 'dirMainUnit', 'dirRank', 'dirGender', 'dirBlood', 'dirPermUnion', 'dirPerm', 'dirSvcOp', 'dirSvcVal'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.value = '';
  });
  var su = document.getElementById('dirSvcUnit');
  if (su) su.value = 'months';
  runDirectorySearch();
}

function runDirectorySearch(btn) {
  var f = Object.assign({}, window.__dirPreset || {}, {
    search: (document.getElementById('dirSearch') || {}).value || '',
    mainUnit: (document.getElementById('dirMainUnit') || {}).value || '',
    rank: (document.getElementById('dirRank') || {}).value || '',
    gender: (document.getElementById('dirGender') || {}).value || '',
    bloodGroup: (document.getElementById('dirBlood') || {}).value || '',
    permUnion: (document.getElementById('dirPermUnion') || {}).value || '',
    permQuery: (document.getElementById('dirPerm') || {}).value || '',
    serviceOp: (document.getElementById('dirSvcOp') || {}).value || '',
    serviceValue: (document.getElementById('dirSvcVal') || {}).value || '',
    serviceUnit: (document.getElementById('dirSvcUnit') || {}).value || 'months'
  });
  var canManage = hasPerm('MANAGE_MEMBERS');
  var unlock = btn ? lockBtn(btn, 'খোঁজা হচ্ছে...') : function () {};
  setBusy('সদস্য তালিকা অনুসন্ধান হচ্ছে...', true);

  google.script.run.withSuccessHandler(function (res) {
    setBusy('', false); unlock();
    if (!res || !res.success) return;
    appState.lastDirMembers = res.members || [];
    var selBar = document.getElementById('dirSelectionBar');
    if (selBar) selBar.style.display = res.members.length ? 'flex' : 'none';

    var rows = res.members.map(function (m, idx) {
      var bpStr = padLeadingZeroBpClient(m.BP_Number);
      var btns = '<button class="btn-sm btn-primary" onclick="viewMemberDetail(\\'' + escHtml(bpStr) + '\\')">বিস্তারিত</button>' +
        ' <button class="btn-sm btn-success" onclick="downloadMemberPdf(\\'' + escHtml(bpStr) + '\\',this)" title="সার্ভার PDF"><i class="fas fa-file-pdf"></i></button>';
      if (canManage) {
        btns += ' <button class="btn-sm btn-warn" onclick="openAdminEditMemberModal(\\'' + escHtml(bpStr) + '\\')">এডিট</button>' +
          ' <button class="btn-sm" style="background:#0891b2;color:#fff;" onclick="openRetireMemberDialog(\\'' + escHtml(bpStr) + '\\',\\'' + escHtml(m.Name_BN) + '\\')">অবসর</button>' +
          ' <button class="btn-sm btn-danger" onclick="confirmAdminDeleteMember(\\'' + escHtml(bpStr) + '\\')">ডিলিট</button>';
      }
      var permTxt = [m.Perm_Union, m.Perm_Thana || 'দুমকি', m.Perm_District || 'পটুয়াখালী'].filter(Boolean).join(', ');
      return '<tr>' +
        '<td>' + toBn(idx + 1) + '</td>' +
        '<td><b style="font-family:\\'JetBrains Mono\\',monospace;">' + escHtml(bpStr) + '</b></td>' +
        '<td>' + escHtml(m.Brush_No || '-') + '</td>' +
        '<td><label class="name-chk-label"><input type="checkbox" class="dir-row-chk chk-wrap" value="' + escHtml(bpStr) + '" onchange="updateDirSelectionCount()"><span>' + escHtml(m.Name_BN) + '</span></label></td>' +
        '<td>' + escHtml(formatBdMobile(m.Mobile) || '-') + '</td>' +
        '<td>' + escHtml(m.Rank) + '</td>' +
        '<td>' + escHtml(m.Unit || m.Main_Unit) + (m.Sub_Unit ? '<br><small class="muted-copy">' + escHtml(m.Sub_Unit) + '</small>' : '') + '</td>' +
        '<td>' + escHtml(m.Gender || '-') + '</td>' +
        '<td>' + escHtml(m.Blood_Group || '-') + '</td>' +
        '<td><small>' + escHtml(permTxt) + '</small></td>' +
        '<td style="white-space:nowrap;">' + btns + '</td>' +
        '</tr>';
    }).join('') || '<tr><td colspan="11" style="text-align:center;" class="muted-copy">কোনো সদস্য পাওয়া যায়নি।</td></tr>';

    document.getElementById('dirTableWrap').innerHTML =
      '<p class="muted-copy" style="font-size:12px;margin-bottom:8px;">দেখানো সদস্য: <b>' + toBn(res.total) + '</b> জন (নামের পাশের বক্সে টিক দিয়ে একসাথে সার্ভার PDF ডাউনলোড করুন)</p>' +
      '<table><thead><tr><th>ক্রমিক</th><th>বিপি নং</th><th>ব্রাশ নং</th><th><label class="name-chk-label"><input type="checkbox" id="dirSelectAll" class="chk-wrap" onchange="toggleAllDirCheckboxes(this.checked)"> <span>নাম (মার্ক)</span></label></th><th>মোবাইল নং</th><th>পদবী</th><th>কর্মস্থল</th><th>লিঙ্গ</th><th>রক্ত</th><th>স্থায়ী ঠিকানা (ইউনিয়ন)</th><th>অ্যাকশন</th></tr></thead><tbody>' + rows + '</tbody></table>';
    updateDirSelectionCount();
  }).withFailureHandler(function (err) {
    setBusy('', false); unlock();
    showToast((err && err.message) || 'লোড করা যায়নি', true);
  }).listMembersDirectory(appState.token, f);
}

function exportDirectoryCsv() {
  var list = appState.lastDirMembers || [];
  var headers = ['ক্রমিক', 'বিপি নং', 'ব্রাশ নং', 'নাম', 'মোবাইল', 'পদবী', 'কর্মস্থল', 'লিঙ্গ', 'রক্তের গ্রুপ', 'বর্তমান কর্মকাল', 'মোট চাকুরীর মেয়াদ', 'স্থায়ী ঠিকানা'];
  var rows = list.map(function (m, i) {
    return [i + 1, m.BP_Number, m.Brush_No || '', m.Name_BN, formatBdMobile(m.Mobile), m.Rank, [m.Unit, m.Main_Unit].filter(Boolean).join(' / '), m.Gender, m.Blood_Group || '', m.Unit_Service_Text || '', m.Total_Service_Text || '', [m.Perm_Union, m.Perm_Thana || 'দুমকি', m.Perm_District || 'পটুয়াখালী'].filter(Boolean).join(', ')];
  });
  window.exportRowsToCsv('ফিল্টারকৃত পুলিশ সদস্য তালিকা', headers, rows, 'Dumki_Filtered_Members_');
}

function printDirectoryTable() {
  var list = appState.lastDirMembers || [];
  var headers = ['ক্রমিক', 'বিপি নং', 'ব্রাশ নং', 'নাম', 'মোবাইল', 'পদবী', 'কর্মস্থল', 'লিঙ্গ', 'রক্ত', 'স্থায়ী ঠিকানা'];
  var ths = headers.map(function (h) { return '<th>' + escHtml(h) + '</th>'; }).join('');
  var trs = list.map(function (m, i) {
    var permTxt = [m.Perm_Union, m.Perm_Thana || 'দুমকি', m.Perm_District || 'পটুয়াখালী'].filter(Boolean).join(', ');
    return '<tr><td>' + toBn(i + 1) + '</td><td>' + escHtml(m.BP_Number) + '</td><td>' + escHtml(m.Brush_No || '-') + '</td><td>' + escHtml(m.Name_BN) + '</td><td>' + escHtml(formatBdMobile(m.Mobile)) + '</td><td>' + escHtml(m.Rank) + '</td><td>' + escHtml(m.Unit || m.Main_Unit) + '</td><td>' + escHtml(m.Gender) + '</td><td>' + escHtml(m.Blood_Group || '-') + '</td><td>' + escHtml(permTxt) + '</td></tr>';
  }).join('');
  var logoImg = window.DUPMP_LOGO_URL ? '<img src="' + window.DUPMP_LOGO_URL + '" style="width:44px;height:44px;border-radius:50%;object-fit:cover;border:1px solid #1e3a8a;">' : '';
  window.printHtmlInPage(
    '<table class="pims-cv-head-table"><tr><td style="width:52px;">' + logoImg + '</td><td style="text-align:center;"><h2>Dumki Upzila Police Member Portal (DUPMP)</h2><h3>ফিল্টারকৃত পুলিশ সদস্য তালিকা (মোট: ' + toBn(list.length) + ' জন)</h3></td><td style="width:52px;"></td></tr></table>' +
    '<table><thead><tr>' + ths + '</tr></thead><tbody>' + trs + '</tbody></table>'
  );
}

window.openRetiredMembersManager = function () {
  if (!appState.token) return showToast('প্রথমে লগইন করুন।', true);
  var area = document.getElementById('admin-content-area');
  var canManage = hasPerm('MANAGE_MEMBERS');
  area.innerHTML = '<div class="glass-panel">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">' +
    '<h3 style="margin:0;"><i class="fas fa-medal"></i> অবসরপ্রাপ্ত পুলিশ সদস্য তালিকা</h3>' +
    '<input type="text" id="retSearchInput" style="max-width:260px;" placeholder="বিপি নং / নাম খুঁজুন..." oninput="runRetiredSearch()">' +
    '</div>' +
    '<div id="retTableWrap" style="overflow-x:auto;"><p class="muted-copy">লোড হচ্ছে...</p></div>' +
    '</div>';
  window.__canManageRet = canManage;
  runRetiredSearch();
};

window.runRetiredSearch = function () {
  var q = ((document.getElementById('retSearchInput') || {}).value || '').trim();
  setBusy('অবসরপ্রাপ্ত সদস্য তালিকা লোড হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (res) {
    setBusy('', false);
    if (!res || !res.success) return;
    var rows = (res.members || []).map(function (m, idx) {
      var btns = '<button class="btn-sm btn-primary" onclick="viewMemberDetail(\\'' + escHtml(m.BP_Number) + '\\')">বিস্তারিত</button>';
      if (window.__canManageRet) {
        btns += ' <button class="btn-sm btn-success" onclick="restoreRetiredMember(\\'' + escHtml(m.BP_Number) + '\\',this)">সক্রিয় তালিকায় ফেরান</button>';
      }
      return '<tr>' +
        '<td>' + toBn(idx + 1) + '</td>' +
        '<td><b>' + escHtml(m.BP_Number) + '</b></td>' +
        '<td>' + escHtml(m.Name_BN) + '</td>' +
        '<td>' + escHtml(m.Rank) + '</td>' +
        '<td>' + escHtml(m.Unit || m.Main_Unit) + '</td>' +
        '<td>' + escHtml(m.Retired_Date || m.Retirement_Date || '-') + '</td>' +
        '<td>' + escHtml(m.Retired_Order_No || m.Retired_Remarks || '-') + '</td>' +
        '<td>' + escHtml(formatBdMobile(m.Mobile) || '-') + '</td>' +
        '<td style="white-space:nowrap;">' + btns + '</td>' +
        '</tr>';
    }).join('') || '<tr><td colspan="9" style="text-align:center;" class="muted-copy">কোনো অবসরপ্রাপ্ত সদস্য নেই।</td></tr>';
    document.getElementById('retTableWrap').innerHTML =
      '<table><thead><tr><th>ক্রমিক</th><th>বিপি নং</th><th>নাম</th><th>পদবী</th><th>সর্বশেষ কর্মস্থল</th><th>অবসরের তারিখ</th><th>আদেশ/মন্তব্য</th><th>মোবাইল</th><th>অ্যাকশন</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }).withFailureHandler(function () { setBusy('', false); }).listRetiredMembers(appState.token, { search: q });
};

window.restoreRetiredMember = function (bp, btn) {
  var unlock = lockBtn(btn, 'পুনরুদ্ধার...');
  setBusy('সক্রিয় তালিকায় ফিরিয়ে নেওয়া হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (res) {
    setBusy('', false); unlock();
    if (res && res.success) {
      showToast(res.message);
      loadDashboardStats(true);
      runRetiredSearch();
    } else showToast((res && res.message) || 'পুনরুদ্ধার ব্যর্থ।', true);
  }).withFailureHandler(function (err) {
    setBusy('', false); unlock();
    showToast((err && err.message) || 'ত্রুটি', true);
  }).adminRestoreRetiredMember(appState.token, bp);
};

window.confirmAdminDeleteMember = function (bp) {
  openInputDialog('BP ' + bp + ' সদস্যকে ট্র্যাশে পাঠানোর কারণ লিখুন', 'কারণ (যেমন: বদলি / ডুপ্লিকেট)', 'বদলি / অ্যাডমিন সিদ্ধান্ত', false, function (reason) {
    setBusy('সদস্যকে ট্র্যাশে পাঠানো হচ্ছে...', true);
    google.script.run.withSuccessHandler(function (res) {
      setBusy('', false);
      if (res && res.success) {
        showToast(res.message);
        loadDashboardStats(true);
        if (document.getElementById('dirTableWrap')) runDirectorySearch();
        document.getElementById('memberDetailModal').style.display = 'none';
      } else showToast((res && res.message) || 'ডিলিট করা যায়নি।', true);
    }).withFailureHandler(function (err) {
      setBusy('', false);
      showToast((err && err.message) || 'ত্রুটি', true);
    }).adminDeleteMember(appState.token, bp, reason);
  });
};

window.viewMemberDetail = function (bp) {
  document.getElementById('memberDetailBody').innerHTML = '<p class="muted-copy">PIMS বিবরণী লোড হচ্ছে...</p>';
  document.getElementById('memberDetailModal').style.display = 'flex';
  setBusy('PIMS ব্যক্তিগত বিবরণী লোড হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (res) {
    setBusy('', false);
    if (!res || !res.success) return showToast((res && res.message) || 'তথ্য পাওয়া যায়নি', true);
    var m = res.member;
    var cleanBp = padLeadingZeroBpClient(m.BP_Number);
    m.BP_Number = cleanBp;
    var presAddr = [m.Present_Village ? 'গ্রামঃ ' + m.Present_Village : '', m.Present_Union ? 'ইউনিয়নঃ ' + m.Present_Union : '', m.Present_Thana ? 'থানাঃ ' + m.Present_Thana : '', m.Present_District ? 'জেলাঃ ' + m.Present_District : ''].filter(Boolean).join(', ');
    var permAddr = [m.Perm_Village ? 'গ্রামঃ ' + m.Perm_Village : '', m.Perm_Union ? 'ইউনিয়নঃ ' + m.Perm_Union : '', m.Perm_Thana ? 'থানাঃ ' + m.Perm_Thana : '', m.Perm_District ? 'জেলাঃ ' + m.Perm_District : ''].filter(Boolean).join(', ');

    var edu = safeJson(m.Education_JSON, []);
    var fam = m.Sensitive_Visible ? safeJson(m.Family_JSON, []) : [];
    var trn = safeJson(m.Training_JSON, []);
    var exp = safeJson(m.Experience_JSON, []);
    var postings = res.postingHistory || [];

    var canManage = hasPerm('MANAGE_MEMBERS') && !m.Is_Retired;
    var isSuperAdmin = appState.user && appState.user.role === 'super_admin';
    var actionsHtml = '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">' +
      '<button class="btn-sm btn-primary" onclick="printMemberPimsSheet()"><i class="fas fa-print"></i> প্রিন্ট / Save PDF</button>' +
      '<button class="btn-sm btn-success" onclick="downloadMemberPdf(\\'' + escHtml(cleanBp) + '\\',this)"><i class="fas fa-file-pdf"></i> সার্ভার PDF ডাউনলোড</button>' +
      (isSuperAdmin ? '<button type="button" class="btn-sm btn-primary" style="background:#7c3aed;" onclick="document.getElementById(\\'saPhotoUploadInput\\').click()"><i class="fas fa-camera"></i> ছবি পরিবর্তন (সর্বোচ্চ ৫০০ কেবি)</button>' +
        '<input type="file" id="saPhotoUploadInput" accept="image/*" style="display:none" onchange="handleSuperAdminDetailPhotoUpload(\\'' + escHtml(cleanBp) + '\\',this)">' : '') +
      (canManage ? '<button class="btn-sm btn-warn" onclick="document.getElementById(\\'memberDetailModal\\').style.display=\\'none\\';openAdminEditMemberModal(\\'' + escHtml(cleanBp) + '\\')"><i class="fas fa-pen"></i> এডিট</button>' +
        '<button class="btn-sm" style="background:#0891b2;color:#fff;" onclick="document.getElementById(\\'memberDetailModal\\').style.display=\\'none\\';openRetireMemberDialog(\\'' + escHtml(cleanBp) + '\\',\\'' + escHtml(m.Name_BN) + '\\')"><i class="fas fa-medal"></i> অবসর</button>' +
        '<button class="btn-sm btn-danger" onclick="confirmAdminDeleteMember(\\'' + escHtml(cleanBp) + '\\')"><i class="fas fa-trash"></i> ডিলিট</button>' : '') +
      '</div>';

    var pairs = [
      ['নাম (বাংলা)', m.Name_BN],
      ['নাম (ইংরেজী)', m.Name_EN],
      ['পুলিশের আইডি (BP)', m.BP_Number],
      ['বর্তমান র‌্যাংক', m.Rank],
      ['কর্মরত পদ', m.Designation || m.Rank],
      ['ব্রাশ নং', m.Brush_No],
      ['বর্তমান কর্মস্থল', [m.Main_Unit, m.Unit, m.Sub_Unit].filter(Boolean).join(' / ')],
      ['সংযুক্ত ইউনিট', m.Attached_Unit],
      ['কর্মস্থলে যোগদান', m.Unit_Join_Date],
      ['বর্তমান কর্মকাল', m.Unit_Service_Text],
      ['চাকুরীতে যোগদান', m.Recruitment_Date],
      ['চাকুরীর মোট মেয়াদ', m.Total_Service_Text],
      ['যোগদানের পদবী', m.Joining_Rank || m.Rank],
      ['পদোন্নতির তারিখ', m.Promotion_Date],
      ['বিসিএস ব্যাচ', m.BCS_Batch],
      ['বর্তমান অবস্থা', m.Account_Status || 'চাকুরীরত'],
      ['রক্তের গ্রুপ', m.Blood_Group],
      ['লিঙ্গ', m.Gender],
      ['মোবাইল নম্বর', formatBdMobile(m.Mobile)],
      ['মোবাইল (সরকারী)', formatBdMobile(m.Official_Mobile)],
      ['নিজ জেলা', m.Home_District],
      ['দায়িত্ব / মন্তব্য', m.Duty_Comment]
    ];
    if (m.Sensitive_Visible) {
      pairs.push(
        ['পিতার নাম', m.Father_Name],
        ['মাতার নাম', m.Mother_Name],
        ['স্পাউসের নাম', m.Spouse_Name],
        ['স্পাউসের জেলা', m.Spouse_District],
        ['NID নং', m.NID_No],
        ['জন্ম তারিখ', m.DOB],
        ['স্বাভাবিক অবসর', m.Retirement_Date],
        ['উচ্চতা / ওজন', [m.Height, m.Weight].filter(Boolean).join(' / ')],
        ['ধর্ম', m.Religion],
        ['বৈবাহিক অবস্থা', m.Marital_Status],
        ['জরুরি যোগাযোগ', formatBdMobile(m.Emergency_Contact)],
        ['ই-মেইল (ব্যক্তিগত)', m.Personal_Email]
      );
    }

    var kvRows = '';
    for (var i = 0; i < pairs.length; i += 2) {
      var a = pairs[i], b = pairs[i + 1];
      kvRows += '<tr>' +
        '<td class="lbl">' + escHtml(a[0]) + '</td><td class="val">' + escHtml(a[1] || 'নাই') + '</td>' +
        (b ? '<td class="lbl">' + escHtml(b[0]) + '</td><td class="val">' + escHtml(b[1] || 'নাই') + '</td>' : '<td class="lbl"></td><td class="val"></td>') +
        '</tr>';
    }
    kvRows += '<tr><td class="lbl">স্থায়ী ঠিকানা</td><td class="val" colspan="3">' + escHtml(permAddr || 'নাই') + '</td></tr>';
    kvRows += '<tr><td class="lbl">বর্তমান ঠিকানা</td><td class="val" colspan="3">' + escHtml(presAddr || 'নাই') + '</td></tr>';

    var eduHtml = edu.length ? '<div class="pims-sec-hdr">শিক্ষাগত যোগ্যতা</div>' +
      '<table><thead><tr><th>ডিগ্রী</th><th>বিষয়</th><th>প্রতিষ্ঠান</th><th>বোর্ড</th><th>সন</th></tr></thead><tbody>' +
      edu.map(function (e) { return '<tr><td>' + escHtml(e.degree) + '</td><td>' + escHtml(e.subject) + '</td><td>' + escHtml(e.institute) + '</td><td>' + escHtml(e.board) + '</td><td>' + escHtml(e.year) + '</td></tr>'; }).join('') + '</tbody></table>' : '';

    var famHtml = m.Sensitive_Visible
      ? (fam.length ? '<div class="pims-sec-hdr">পারিবারিক তথ্য (শুধু অনুমোদিত)</div>' +
          '<table><thead><tr><th>সম্পর্ক</th><th>নাম</th><th>NID</th><th>পেশা</th><th>রক্ত</th><th>মোবাইল</th></tr></thead><tbody>' +
          fam.map(function (f) { return '<tr><td>' + escHtml(f.relation) + '</td><td>' + escHtml(f.name) + '</td><td>' + escHtml(f.nid) + '</td><td>' + escHtml(f.occupation) + '</td><td>' + escHtml(f.blood) + '</td><td>' + escHtml(f.mobile) + '</td></tr>'; }).join('') + '</tbody></table>' : '')
      : '<p style="margin-top:10px;font-size:12px;color:var(--accent-gold);"><i class="fas fa-lock"></i> NID, জন্ম তারিখ ও পারিবারিক তথ্য নিরাপত্তার স্বার্থে সাধারণ সদস্যদের জন্য সংরক্ষিত।</p>';

    var postHtml = '<div class="pims-sec-hdr">পূর্ববর্তী ও বর্তমান কর্মস্থল সমূহ (কর্মকালসহ)</div>' +
      '<table><thead><tr><th>কর্মস্থল</th><th>পদবী</th><th>বদলীর আদেশ</th><th>যোগদান</th><th>প্রস্থান</th><th>কর্মকাল</th></tr></thead><tbody>' +
      (postings.length ? postings.map(function (p) {
        return '<tr><td>' + escHtml([p.To_Main_Unit, p.To_Unit, p.To_Sub_Unit].filter(Boolean).join(' / ')) + '</td><td>' + escHtml(p.Posting_Rank || '-') + '</td><td>' + escHtml(p.Order_No) + '</td><td>' + escHtml(p.Effective_Date) + '</td><td>' + escHtml(p.Leave_Date || 'বর্তমান') + '</td><td>' + escHtml(p.Duration_Text || '-') + '</td></tr>';
      }).join('') : '<tr><td colspan="6" style="text-align:center;" class="muted-copy">পোস্টিং ইতিহাস নেই</td></tr>') + '</tbody></table>';

    var trnHtml = trn.length ? '<div class="pims-sec-hdr">অভ্যন্তরীণ ও বৈদেশিক প্রশিক্ষণ</div><table><thead><tr><th>ধরন</th><th>নাম</th><th>প্রতিষ্ঠান</th><th>শুরু</th><th>শেষ</th></tr></thead><tbody>' +
      trn.map(function (t) { return '<tr><td>' + escHtml(t.type) + '</td><td>' + escHtml(t.name) + '</td><td>' + escHtml(t.institute) + '</td><td>' + escHtml(t.start) + '</td><td>' + escHtml(t.end) + '</td></tr>'; }).join('') + '</tbody></table>' : '';

    var expHtml = exp.length ? '<div class="pims-sec-hdr">অভিজ্ঞতা ও অন্যান্য</div><table><thead><tr><th>বিষয়</th><th>প্রতিষ্ঠান</th><th>শুরু</th><th>শেষ</th><th>দেশ</th></tr></thead><tbody>' +
      exp.map(function (x) { return '<tr><td>' + escHtml(x.subject) + '</td><td>' + escHtml(x.institute) + '</td><td>' + escHtml(x.start) + '</td><td>' + escHtml(x.end) + '</td><td>' + escHtml(x.country) + '</td></tr>'; }).join('') + '</tbody></table>' : '';

    var logoImg = window.DUPMP_LOGO_URL
      ? '<img src="' + window.DUPMP_LOGO_URL + '" style="width:62px;height:62px;border-radius:50%;object-fit:cover;border:2px solid #eab308;background:#fff;">'
      : '';
    var photoImg = m.Photo_DataUrl
      ? '<img src="' + m.Photo_DataUrl + '" style="width:76px;height:90px;object-fit:cover;border-radius:6px;border:1.5px solid var(--accent-blue);">'
      : '<div style="width:76px;height:90px;border-radius:6px;background:var(--bg-surface);display:grid;place-items:center;color:var(--text-muted);font-size:11px;border:1px solid var(--border-hairline);">ছবি নেই</div>';

    var cvMarkup = actionsHtml +
      '<div class="pims-cv" id="pimsCvPrintSource">' +
      '<table class="pims-cv-head-table"><tr>' +
      '<td style="width:72px;text-align:left;">' + logoImg + '</td>' +
      '<td style="text-align:center;">' +
      '<h2 style="margin:0 0 2px;font-size:16px;color:var(--text-primary);">ব্যক্তিগত তথ্য বিবরণী (PIMS)</h2>' +
      '<h3 style="margin:0;font-size:12px;color:var(--accent-heading);">Dumki Upzila Police Member Portal (DUPMP)</h3>' +
      '</td>' +
      '<td style="width:82px;text-align:right;">' + photoImg + '</td>' +
      '</tr></table>' +
      '<table class="pims-kv-grid">' + kvRows + '</table>' +
      eduHtml + famHtml + postHtml + trnHtml + expHtml +
      '</div>';

    document.getElementById('memberDetailBody').innerHTML = cvMarkup;
  }).withFailureHandler(function (err) {
    setBusy('', false);
    showToast((err && err.message) || 'লোড ব্যর্থ', true);
  }).getMemberDetail(appState.token, bp);
};

window.handleSuperAdminDetailPhotoUpload = function (bp, input) {
  readFileAsBase64(input, function (b64, mime, aborted) {
    if (aborted || !b64) return;
    setBusy('নতুন ছবি আপলোড ও পূর্বের ছবি প্রতিস্থাপন হচ্ছে...', true);
    google.script.run.withSuccessHandler(function (res) {
      setBusy('', false);
      if (res && res.success) {
        try { localStorage.removeItem(PORTAL_CACHE_KEY); } catch (e) {}
        showToast(res.message || 'ছবি সফলভাবে পরিবর্তিত হয়েছে।');
        viewMemberDetail(bp);
      } else {
        showToast((res && res.message) || 'ছবি পরিবর্তন ব্যর্থ হয়েছে।', true);
      }
    }).withFailureHandler(function (err) {
      setBusy('', false);
      showToast((err && err.message) || 'ছবি আপলোড ত্রুটি', true);
    }).superAdminManageMedia(appState.token, bp, 'photo', 'upload', b64, mime || 'image/jpeg');
  });
};

window.printMemberPimsSheet = function () {
  var el = document.getElementById('pimsCvPrintSource');
  if (!el || !window.printHtmlInPage) return;
  window.printHtmlInPage(el.innerHTML);
};

function downloadMemberPdf(bp, btn) {
  var unlock = btn ? lockBtn(btn, 'PDF তৈরি হচ্ছে...') : function () {};
  setBusy('PIMS PDF ফাইল তৈরি হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (res) {
    setBusy('', false); unlock();
    if (!res || !res.success) return showToast('PDF তৈরি ব্যর্থ হয়েছে।', true);
    var a = document.createElement('a');
    a.href = 'data:application/pdf;base64,' + res.base64;
    a.download = res.fileName;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { document.body.removeChild(a); }, 300);
  }).withFailureHandler(function (err) {
    setBusy('', false); unlock();
    showToast((err && err.message) || 'PDF ত্রুটি', true);
  }).generateMemberProfilePdf(appState.token, bp);
}

/* ── আমার প্রোফাইল (স্থায়ী ইউনিয়ন ৫-তালিকা ড্রপডাউনসহ) ── */
function openMyProfile() {
  if (!appState.token) return showToast('প্রথমে লগইন করুন।', true);
  var area = document.getElementById('admin-content-area');
  area.innerHTML = '<div class="glass-panel"><h3>আমার প্রোফাইল লোড হচ্ছে...</h3></div>';
  setBusy('আমার প্রোফাইল লোড হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (res) {
    setBusy('', false);
    if (!res || !res.success) return;
    var m = res.member;
    var photoLocked = m.Photo_Uploaded_By_Member === 'TRUE' && m.Has_Photo;
    var muOpts = (appState.options.mainUnits || []).map(function (u) {
      return '<option value="' + escHtml(u) + '"' + (u === m.Main_Unit ? ' selected' : '') + '>' + escHtml(u) + '</option>';
    }).join('');
    var uList = (appState.options.unitsByMainUnit && appState.options.unitsByMainUnit[m.Main_Unit]) || [m.Unit];
    var uOpts = uList.map(function (u) {
      return '<option value="' + escHtml(u) + '"' + (u === m.Unit ? ' selected' : '') + '>' + escHtml(u) + '</option>';
    }).join('');

    var epDistOpts = (function () {
      var curD = normNfc(m.Present_District || 'পটুয়াখালী');
      var list = BD_DISTRICTS.slice();
      if (curD && !list.some(function (d) { return normNfc(d) === curD; })) list.unshift(m.Present_District);
      return list.map(function (d) {
        return '<option value="' + escHtml(d) + '"' + (normNfc(d) === curD ? ' selected' : '') + '>' + escHtml(d) + '</option>';
      }).join('');
    })();
    var epStatusOpts = ['চাকুরীরত', 'পিআরএল', 'অবসরপ্রাপ্ত', 'সাময়িক বরখাস্ত'].map(function (st) {
      return '<option value="' + st + '"' + (st === (m.Account_Status || 'চাকুরীরত') ? ' selected' : '') + '>' + st + '</option>';
    }).join('');

    window.__profileDyn = {
      edu: safeArrayJson(m.Education_JSON),
      fam: safeArrayJson(m.Family_JSON),
      trn: safeArrayJson(m.Training_JSON),
      exp: safeArrayJson(m.Experience_JSON)
    };

    area.innerHTML = '<div class="glass-panel">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:16px;">' +
      '<h3><i class="fas fa-id-badge"></i> আমার প্রোফাইল — ' + escHtml(m.BP_Number) + '</h3>' +
      '<div style="display:flex;gap:8px;">' +
      '<button class="btn-sm btn-primary" onclick="viewMemberDetail(\\'' + escHtml(m.BP_Number) + '\\')"><i class="fas fa-id-card"></i> পূর্ণাঙ্গ PIMS ভিউ</button>' +
      '<button class="btn-sm btn-success" onclick="downloadMemberPdf(\\'' + escHtml(m.BP_Number) + '\\',this)"><i class="fas fa-file-pdf"></i> PDF ডাউনলোড</button>' +
      '</div></div>' +
      '<div style="display:flex;gap:16px;flex-wrap:wrap;align-items:center;padding:14px;border-radius:12px;background:var(--bg-elevated);border:1px solid var(--border-hairline);margin-bottom:16px;">' +
      (m.Photo_DataUrl ? '<img src="' + m.Photo_DataUrl + '" style="width:92px;height:105px;object-fit:cover;border-radius:10px;border:2px solid #eab308;">' : '<div style="width:92px;height:105px;border-radius:10px;background:var(--bg-surface);display:grid;place-items:center;color:var(--text-muted);border:1px solid var(--border-hairline);"><i class="fas fa-camera fa-2x"></i></div>') +
      '<div>' +
      '<h4>' + escHtml(m.Name_BN) + ' (' + escHtml(m.Rank) + ')</h4>' +
      '<p style="font-size:13px;color:var(--accent-heading);">বর্তমান কর্মস্থল: ' + escHtml(m.Main_Unit) + ' → ' + escHtml(m.Unit) + (m.Sub_Unit ? ' (' + escHtml(m.Sub_Unit) + ')' : '') + '</p>' +
      '<p style="font-size:12.5px;color:var(--accent-gold);">মোট চাকুরীর মেয়াদ: ' + escHtml(m.Total_Service_Text || '-') + ' | বর্তমান কর্মকাল: ' + escHtml(m.Unit_Service_Text || '-') + '</p>' +
      '<p class="muted-copy" style="font-size:12px;">স্থায়ী ঠিকানা: <b>' + escHtml([m.Perm_Union, 'দুমকি, পটুয়াখালী'].filter(Boolean).join(', ')) + '</b></p>' +
      (m.Retirement_Date ? '<p class="muted-copy" style="font-size:12px;">স্বাভাবিক অবসর (৫৯ বছর): <b>' + escHtml(m.Retirement_Date) + '</b></p>' : '') +
      (photoLocked
        ? '<p style="font-size:12px;color:var(--accent-gold);margin-top:6px;"><i class="fas fa-lock"></i> আপনি একবার ছবি আপলোড করেছেন। পরিবর্তনের জন্য সুপার এডমিনের সাথে যোগাযোগ করুন।</p>'
        : '<div style="margin-top:8px;"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;"><input type="file" id="myPhotoInput" accept="image/*" style="max-width:230px;" onchange="validatePhotoInputSize(this)"><button class="btn-sm btn-success" onclick="uploadMyPhotoOnce(this)">ছবি আপলোড করুন (১ বার)</button></div>' +
          '<div class="photo-limit-hint"><i class="fas fa-circle-info"></i> ছবির সাইজ সর্বোচ্চ ৫০০ কেবি (500 KB) অনুমোদিত।</div></div>') +
      '</div></div>' +

      '<h4 style="color:var(--accent-gold);margin-bottom:10px;">তথ্য / কর্মস্থল পরিবর্তনের আবেদন (সুপার এডমিনের অনুমোদনের পর পরিবর্তিত হবে)</h4>' +
      '<div class="form-grid">' +
      '<div><label class="field-label">নাম (বাংলা)</label><input id="epName" type="text" value="' + escHtml(m.Name_BN) + '"></div>' +
      '<div><label class="field-label">মোবাইল নম্বর</label><input id="epMobile" type="text" value="' + escHtml(formatBdMobile(m.Mobile)) + '"></div>' +
      '<div><label class="field-label">রক্তের গ্রুপ</label><input id="epBlood" type="text" value="' + escHtml(m.Blood_Group) + '"></div>' +
      '<div><label class="field-label">বর্তমান অবস্থা</label><select id="epAccountStatus">' + epStatusOpts + '</select></div>' +
      '<div><label class="field-label">Main Unit (বদলি আবেদন)</label><select id="epMainUnit" onchange="syncUnitSelect(\\'epMainUnit\\',\\'epUnit\\')">' + muOpts + '</select></div>' +
      '<div><label class="field-label">Unit</label><select id="epUnit">' + uOpts + '</select></div>' +
      '<div><label class="field-label">Sub-Unit</label><input id="epSubUnit" type="text" value="' + escHtml(m.Sub_Unit) + '"></div>' +
      '<div><label class="field-label">বর্তমান জেলা (৬৪ জেলা)</label><select id="epDist">' + epDistOpts + '</select></div>' +
      '<div><label class="field-label">বর্তমান থানা</label><input id="epThana" type="text" value="' + escHtml(m.Present_Thana) + '"></div>' +
      '<div><label class="field-label">বর্তমান ইউনিয়ন</label><input id="epUnion" type="text" value="' + escHtml(m.Present_Union) + '"></div>' +
      '<div><label class="field-label">বর্তমান গ্রাম</label><input id="epVil" type="text" value="' + escHtml(m.Present_Village) + '"></div>' +
      '<div><label class="field-label">জরুরি যোগাযোগ</label><input id="epEmerg" type="text" value="' + escHtml(formatBdMobile(m.Emergency_Contact)) + '"></div>' +
      '<div><label class="field-label">স্থায়ী ইউনিয়ন (দুমকি উপজেলা)</label><select id="epPermUnion">' + buildPermUnionOptionsHtml(m.Perm_Union) + '</select></div>' +
      '<div><label class="field-label">স্থায়ী জেলা ও থানা (নির্ধারিত)</label><input type="text" readonly value="দুমকি, পটুয়াখালী" style="opacity:.8;cursor:not-allowed;"></div>' +
      '<div><label class="field-label">পরিবর্তনের কারণ / বদলি আদেশ নং</label><input id="epReason" type="text" placeholder="কারণ বা আদেশ নং লিখুন"></div>' +
      '</div>' +

      '<div style="margin-top:18px;padding-top:14px;border-top:1px solid var(--border-hairline);">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><h4 style="color:var(--accent-gold);">শিক্ষাগত যোগ্যতা</h4><button type="button" class="btn-sm btn-primary" onclick="addProfileDynItem(\\'edu\\')">+ নতুন সারি যোগ করুন</button></div>' +
      '<div id="profDynHost_edu"></div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin:14px 0 8px;"><h4 style="color:var(--accent-gold);">পারিবারিক তথ্য</h4><button type="button" class="btn-sm btn-primary" onclick="addProfileDynItem(\\'fam\\')">+ নতুন সারি যোগ করুন</button></div>' +
      '<div id="profDynHost_fam"></div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin:14px 0 8px;"><h4 style="color:var(--accent-gold);">প্রশিক্ষণ ও পূর্ব অভিজ্ঞতা</h4><div style="display:flex;gap:6px;"><button type="button" class="btn-sm btn-primary" onclick="addProfileDynItem(\\'trn\\')">+ প্রশিক্ষণ</button><button type="button" class="btn-sm btn-primary" onclick="addProfileDynItem(\\'exp\\')">+ অভিজ্ঞতা</button></div></div>' +
      '<div id="profDynHost_trn"></div><div id="profDynHost_exp"></div>' +
      '</div>' +

      '<div style="margin-top:14px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;align-items:center;">' +
      '<button class="btn-sm btn-danger" onclick="submitMyDeleteRequest()"><i class="fas fa-trash"></i> প্রোফাইল/তথ্য ডিলিটের আবেদন (সুপার এডমিন অনুমোদন)</button>' +
      '<button class="btn-sm btn-warn" onclick="submitMyChangeReq(\\'' + escHtml(m.Main_Unit) + '\\',\\'' + escHtml(m.Unit) + '\\',\\'' + escHtml(m.Sub_Unit) + '\\',this)"><i class="fas fa-paper-plane"></i> পরিবর্তনের আবেদন পাঠান</button>' +
      '</div></div>';

    ['edu', 'fam', 'trn', 'exp'].forEach(function (k) { renderProfileDynRows(k, false); });
  }).withFailureHandler(function () { setBusy('', false); }).getMemberDetail(appState.token, appState.user.bpNumber);
}

function renderProfileDynRows(kind, focusNewRow) {
  var host = document.getElementById('profDynHost_' + kind);
  if (!host || !window.__profileDyn) return;
  if (!Array.isArray(window.__profileDyn[kind])) window.__profileDyn[kind] = [];
  host.innerHTML = buildDynRowsMarkup(kind, window.__profileDyn[kind], 'updateProfileDynItem', 'removeProfileDynItem');
  if (focusNewRow && window.__profileDyn[kind].length) {
    var rows = host.querySelectorAll('.pims-dyn-row');
    var firstInp = rows.length && rows[rows.length - 1].querySelector('input');
    if (firstInp) { try { firstInp.focus(); } catch (e) {} }
  }
}
window.addProfileDynItem = function (kind) {
  if (!window.__profileDyn) window.__profileDyn = { edu: [], fam: [], trn: [], exp: [] };
  if (!Array.isArray(window.__profileDyn[kind])) window.__profileDyn[kind] = [];
  syncDynInputsFromHost('profDynHost_' + kind, window.__profileDyn[kind]);
  var blank = kind === 'edu' ? { degree: '', subject: '', institute: '', board: '', year: '' }
    : kind === 'fam' ? { relation: '', name: '', nid: '', occupation: '', blood: '', mobile: '' }
    : kind === 'trn' ? { type: 'মৌলিক', name: '', institute: '', start: '', end: '' }
    : { subject: '', institute: '', start: '', end: '', country: 'বাংলাদেশ' };
  window.__profileDyn[kind].push(blank);
  renderProfileDynRows(kind, true);
};
window.updateProfileDynItem = function (kind, idx, key, val) {
  if (window.__profileDyn && window.__profileDyn[kind] && window.__profileDyn[kind][idx]) {
    window.__profileDyn[kind][idx][key] = val;
  }
};
window.removeProfileDynItem = function (kind, idx) {
  if (!window.__profileDyn || !window.__profileDyn[kind]) return;
  syncDynInputsFromHost('profDynHost_' + kind, window.__profileDyn[kind]);
  window.__profileDyn[kind].splice(idx, 1);
  renderProfileDynRows(kind, false);
};

function uploadMyPhotoOnce(btn) {
  var inp = document.getElementById('myPhotoInput');
  readFileAsBase64(inp, function (b64, mime, aborted) {
    if (aborted) return;
    if (!b64) return showToast('আগে সর্বোচ্চ ৫০০ কেবির ছবি নির্বাচন করুন।', true);
    var unlock = lockBtn(btn, 'আপলোড হচ্ছে...');
    setBusy('ছবি আপলোড হচ্ছে...', true);
    google.script.run.withSuccessHandler(function (res) {
      setBusy('', false); unlock();
      if (res && res.success) { showToast(res.message); openMyProfile(); } else showToast((res && res.message) || 'আপলোড ব্যর্থ।', true);
    }).withFailureHandler(function (err) {
      setBusy('', false); unlock();
      showToast((err && err.message) || 'ছবি আপলোড ত্রুটি', true);
    }).uploadOwnPhotoOnce(appState.token, b64, mime);
  });
}

function submitMyChangeReq(oldMu, oldU, oldSu, btn) {
  ['edu', 'fam', 'trn', 'exp'].forEach(function (k) {
    if (window.__profileDyn) syncDynInputsFromHost('profDynHost_' + k, window.__profileDyn[k]);
  });
  var pd = window.__profileDyn || { edu: [], fam: [], trn: [], exp: [] };
  var mu = document.getElementById('epMainUnit').value;
  var u = document.getElementById('epUnit').value;
  var su = document.getElementById('epSubUnit').value.trim();
  var reqType = (mu !== oldMu || u !== oldU || su !== oldSu) ? 'Workplace_Change' : 'Profile_Edit';
  var unlock = lockBtn(btn, 'পাঠানো হচ্ছে...');
  setBusy('আবেদন জমা হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (res) {
    setBusy('', false); unlock();
    if (res.success) { showToast(res.message); loadDashboardStats(true); } else showToast(res.message, true);
  }).withFailureHandler(function () { setBusy('', false); unlock(); }).submitMemberChangeRequest(appState.token, reqType, {
    Name_BN: document.getElementById('epName').value.trim(),
    Mobile: formatBdMobile(document.getElementById('epMobile').value.trim()),
    Blood_Group: document.getElementById('epBlood').value.trim(),
    Account_Status: document.getElementById('epAccountStatus').value,
    Main_Unit: mu,
    Unit: u,
    Sub_Unit: su,
    Present_District: document.getElementById('epDist').value.trim(),
    Present_Thana: document.getElementById('epThana').value.trim(),
    Present_Union: document.getElementById('epUnion').value.trim(),
    Present_Village: document.getElementById('epVil').value.trim(),
    Perm_Union: document.getElementById('epPermUnion').value,
    Emergency_Contact: formatBdMobile(document.getElementById('epEmerg').value.trim()),
    Education_JSON: JSON.stringify(cleanDynListForSave(pd.edu)),
    Family_JSON: JSON.stringify(cleanDynListForSave(pd.fam)),
    Training_JSON: JSON.stringify(cleanDynListForSave(pd.trn)),
    Experience_JSON: JSON.stringify(cleanDynListForSave(pd.exp))
  }, document.getElementById('epReason').value.trim());
}

function submitMyDeleteRequest() {
  openInputDialog('প্রোফাইল / তথ্য ডিলিটের আবেদন (সুপার এডমিন অনুমোদন সাপেক্ষে)', 'ডিলিটের কারণ লিখুন...', '', false, function (reason) {
    if (!reason || !reason.trim()) return;
    setBusy('ডিলিট আবেদন পাঠানো হচ্ছে...', true);
    google.script.run.withSuccessHandler(function (res) {
      setBusy('', false);
      if (res && res.success) { showToast(res.message); loadDashboardStats(true); }
      else showToast((res && res.message) || 'আবেদন জমা হয়নি।', true);
    }).withFailureHandler(function () { setBusy('', false); }).submitMemberChangeRequest(appState.token, 'Delete_Request', { _deleteFields: [] }, reason.trim());
  });
}

/* ── অপেক্ষমাণ অনুমোদন (একক getApprovalsBundle কল — দ্রুতগতির জন্য) ── */
var CHANGE_FIELD_LABELS_BN = {
  Name_BN: 'নাম (বাংলা)',
  Name_EN: 'নাম (ইংরেজি)',
  Rank: 'বর্তমান পদবী / র‌্যাংক',
  Designation: 'কর্মরত পদ',
  Brush_No: 'ব্রাশ নং',
  Main_Unit: 'মূল ইউনিট (Main Unit)',
  Unit: 'বর্তমান কর্মস্থল / ইউনিট',
  Sub_Unit: 'সাব-ইউনিট (Sub-Unit)',
  Attached_Unit: 'সংযুক্ত ইউনিট',
  Account_Status: 'চাকুরীর অবস্থা',
  Mobile: 'মোবাইল নম্বর',
  Official_Mobile: 'সরকারি মোবাইল',
  Emergency_Contact: 'জরুরি যোগাযোগ',
  Blood_Group: 'রক্তের গ্রুপ',
  Gender: 'লিঙ্গ',
  Marital_Status: 'বৈবাহিক অবস্থা',
  Personal_Email: 'ই-মেইল',
  Present_District: 'বর্তমান জেলা',
  Present_Thana: 'বর্তমান থানা',
  Present_Union: 'বর্তমান ইউনিয়ন / পৌরসভা',
  Present_Ward: 'বর্তমান ওয়ার্ড',
  Present_Village: 'বর্তমান গ্রাম / মহল্লা',
  Perm_Union: 'স্থায়ী ইউনিয়ন (দুমকি)',
  Perm_Ward: 'স্থায়ী ওয়ার্ড',
  Perm_Village: 'স্থায়ী গ্রাম',
  Education_JSON: 'শিক্ষাগত যোগ্যতা',
  Family_JSON: 'পারিবারিক তথ্য',
  Training_JSON: 'প্রশিক্ষণ তথ্য',
  Experience_JSON: 'পূর্ব অভিজ্ঞতা',
  Duty_Comment: 'দায়িত্ব / মন্তব্য',
  Father_Name: 'পিতার নাম',
  Mother_Name: 'মাতার নাম',
  Spouse_Name: 'স্পাউসের নাম',
  Spouse_District: 'স্পাউসের জেলা',
  NID_No: 'জাতীয় পরিচয়পত্র (NID)',
  DOB: 'জন্ম তারিখ',
  Recruitment_Date: 'চাকুরীতে যোগদান',
  Unit_Join_Date: 'কর্মস্থলে যোগদান',
  Promotion_Date: 'পদোন্নতির তারিখ',
  Joining_Rank: 'যোগদানের পদবী',
  BCS_Batch: 'বিসিএস ব্যাচ',
  Home_District: 'নিজ জেলা'
};

function parseMaybeJsonValue(val) {
  if (val == null || val === '') return null;
  if (typeof val === 'object') return val;
  var s = String(val).trim();
  if (!s) return null;
  if ((s.charAt(0) === '[' && s.charAt(s.length - 1) === ']') || (s.charAt(0) === '{' && s.charAt(s.length - 1) === '}')) {
    try { return JSON.parse(s); } catch (e) { return null; }
  }
  return null;
}

function isEmptyChangeValue(val) {
  if (val == null || String(val).trim() === '') return true;
  var parsed = parseMaybeJsonValue(val);
  if (Array.isArray(parsed)) return parsed.length === 0;
  if (parsed && typeof parsed === 'object') return Object.keys(parsed).length === 0;
  return false;
}

function formatChangeFieldValHtml(key, rawVal) {
  if (isEmptyChangeValue(rawVal)) return '<span class="muted-copy">(খালি)</span>';
  var parsed = parseMaybeJsonValue(rawVal);
  if (Array.isArray(parsed)) {
    if (!parsed.length) return '<span class="muted-copy">(খালি)</span>';
    return parsed.map(function (item, idx) {
      var no = toBn(idx + 1) + ') ';
      if (key === 'Education_JSON') {
        return '<div>' + no + escHtml([
          item.degree ? 'ডিগ্রী: ' + item.degree : '',
          item.subject ? 'বিষয়: ' + item.subject : '',
          item.institute ? 'প্রতিষ্ঠান: ' + item.institute : '',
          item.board ? 'বোর্ড: ' + item.board : '',
          item.year ? 'সন: ' + item.year : ''
        ].filter(Boolean).join(' · ') || '-') + '</div>';
      }
      if (key === 'Family_JSON') {
        return '<div>' + no + escHtml([
          item.relation ? 'সম্পর্ক: ' + item.relation : '',
          item.name ? 'নাম: ' + item.name : '',
          item.occupation ? 'পেশা: ' + item.occupation : '',
          item.blood ? 'রক্ত: ' + item.blood : '',
          item.mobile ? 'মোবাইল: ' + item.mobile : '',
          item.nid ? 'NID: ' + item.nid : ''
        ].filter(Boolean).join(' · ') || '-') + '</div>';
      }
      if (key === 'Training_JSON') {
        return '<div>' + no + escHtml([
          item.type ? '[' + item.type + ']' : '',
          item.name || '',
          item.institute ? 'প্রতিষ্ঠান: ' + item.institute : '',
          (item.start || item.end) ? 'সময়: ' + [item.start, item.end].filter(Boolean).join(' → ') : ''
        ].filter(Boolean).join(' · ') || '-') + '</div>';
      }
      if (key === 'Experience_JSON') {
        return '<div>' + no + escHtml([
          item.subject || '',
          item.institute ? 'প্রতিষ্ঠান: ' + item.institute : '',
          item.country ? 'দেশ: ' + item.country : '',
          (item.start || item.end) ? 'সময়: ' + [item.start, item.end].filter(Boolean).join(' → ') : ''
        ].filter(Boolean).join(' · ') || '-') + '</div>';
      }
      if (item && typeof item === 'object') {
        return '<div>' + no + escHtml(Object.keys(item).map(function (subK) {
          return (CHANGE_FIELD_LABELS_BN[subK] || subK) + ': ' + (item[subK] || '-');
        }).join(' · ')) + '</div>';
      }
      return '<div>' + no + escHtml(String(item)) + '</div>';
    }).join('');
  }
  if (parsed && typeof parsed === 'object') {
    return Object.keys(parsed).map(function (subK) {
      return '<div>' + escHtml((CHANGE_FIELD_LABELS_BN[subK] || subK) + ': ' + (parsed[subK] || '-')) + '</div>';
    }).join('');
  }
  return escHtml(String(rawVal));
}

function openPendingApprovals() {
  var area = document.getElementById('admin-content-area');
  area.innerHTML = '<div class="glass-panel"><h3><i class="fas fa-user-check"></i> অপেক্ষমাণ অনুমোদন কেন্দ্র</h3><p class="muted-copy">লোড হচ্ছে...</p></div>';
  setBusy('অপেক্ষমাণ আবেদন লোড হচ্ছে...', true);

  google.script.run.withSuccessHandler(function (bundle) {
    setBusy('', false);
    if (!bundle || !bundle.success) return showToast('অনুমোদন তালিকা লোড করা যায়নি।', true);
    var regs = (bundle.registrations || []).filter(function (r) { return r.status === 'Pending'; });
    var chgs = bundle.changes || [];

    var regBulkBar = regs.length
      ? '<div class="pend-sel-bar">' +
        '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
        '<label class="name-chk-label"><input type="checkbox" id="pendRegSelectAll" class="chk-wrap" onchange="toggleAllPendingRegs(this.checked)"> <span>সব আবেদন মার্ক করুন</span></label>' +
        '<span style="font-weight:700;color:var(--accent-gold);">মার্ককৃত: <b id="pendRegSelCount">০</b> / ' + toBn(regs.length) + ' জন</span>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
        '<button type="button" class="btn-sm btn-success" onclick="bulkApproveMarkedRegs(this)"><i class="fas fa-check-double"></i> মার্ক করা অনুমোদন করুন</button>' +
        '<button type="button" class="btn-sm btn-danger" onclick="bulkRejectMarkedRegs(this)"><i class="fas fa-xmark"></i> মার্ক করা বাতিল করুন</button>' +
        '</div></div>'
      : '';

    var regHtml = regs.map(function (r) {
      var rBp = padLeadingZeroBpClient(r.bpNumber);
      return '<div style="padding:12px;border-radius:12px;background:var(--bg-elevated);border:1px solid var(--accent-gold);margin-bottom:10px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">' +
        '<div style="display:flex;align-items:flex-start;gap:10px;">' +
        '<input type="checkbox" class="pend-reg-chk chk-wrap" value="' + escHtml(r.requestId) + '" onchange="updatePendingRegCount()" style="margin-top:4px;">' +
        '<div><b>' + escHtml(r.nameBn) + '</b> (BP: <span style="font-family:\\'JetBrains Mono\\',monospace;">' + escHtml(rBp) + '</span> • ' + escHtml(r.rank) + ')<br>' +
        '<small style="color:var(--accent-heading);">' + escHtml(r.mainUnit) + ' → ' + escHtml(r.unit) + ' • মোবাইল: ' + escHtml(r.mobile) + '</small></div>' +
        '</div>' +
        '<div style="display:flex;gap:6px;">' +
        '<button class="btn-sm btn-success" onclick="decideReg(\\'' + escHtml(r.requestId) + '\\',true,this)">Approve</button>' +
        '<button class="btn-sm btn-danger" onclick="decideReg(\\'' + escHtml(r.requestId) + '\\',false,this)">Reject</button>' +
        '</div></div></div>';
    }).join('') || '<p class="muted-copy" style="font-size:13px;">কোনো অপেক্ষমাণ নতুন নিবন্ধন নেই।</p>';

    var chgHtml = chgs.map(function (c) {
      var isDel = c.requestType === 'Delete_Request';
      var diff = '';
      if (isDel) {
        var delFields = (c.after && Array.isArray(c.after.deleteFields) && c.after.deleteFields.length)
          ? c.after.deleteFields.map(function (f) { return CHANGE_FIELD_LABELS_BN[f] || f; }).join(', ')
          : ((c.before && c.before.target) || 'সম্পূর্ণ সদস্য প্রোফাইল');
        diff = '<p style="color:var(--accent-danger);font-size:12.5px;margin-top:6px;">ডিলিট অনুরোধ: ' + escHtml(delFields) + (c.reason ? ' — কারণ: ' + escHtml(c.reason) : '') + '</p>';
      } else {
        var keys = Object.keys(c.after || {}).filter(function (k) {
          var oldV = c.before ? c.before[k] : '';
          var newV = c.after ? c.after[k] : '';
          if (isEmptyChangeValue(oldV) && isEmptyChangeValue(newV)) return false;
          return true;
        });
        var rowsHtml = keys.map(function (k) {
          var labelBn = CHANGE_FIELD_LABELS_BN[k] || k;
          var oldVal = c.before ? c.before[k] : '';
          var newVal = c.after ? c.after[k] : '';
          var isStructured = k.slice(-5) === '_JSON' || parseMaybeJsonValue(oldVal) !== null || parseMaybeJsonValue(newVal) !== null;
          if (isStructured) {
            return '<li class="chg-diff-row"><span class="chg-diff-lbl">' + escHtml(labelBn) + ':</span>' +
              '<div class="chg-diff-sub">' +
              '<div class="chg-diff-old"><b>পূর্বের তথ্য:</b> ' + formatChangeFieldValHtml(k, oldVal) + '</div>' +
              '<div class="chg-diff-new"><b>নতুন তথ্য:</b> ' + formatChangeFieldValHtml(k, newVal) + '</div>' +
              '</div></li>';
          }
          return '<li class="chg-diff-row"><span class="chg-diff-lbl">' + escHtml(labelBn) + ':</span> ' +
            '<span class="chg-diff-old">' + formatChangeFieldValHtml(k, oldVal) + '</span> → ' +
            '<span class="chg-diff-new">' + formatChangeFieldValHtml(k, newVal) + '</span></li>';
        }).join('');
        diff = (rowsHtml ? '<ul class="chg-diff-list">' + rowsHtml + '</ul>' : '<p class="muted-copy" style="font-size:12px;margin-top:4px;">সদস্য তথ্য হালনাগাদ আবেদন</p>') +
          (c.reason ? '<div style="margin-top:6px;font-size:12px;color:var(--text-muted);"><b>আবেদনের কারণ:</b> ' + escHtml(c.reason) + '</div>' : '');
      }
      return '<div style="padding:12px;border-radius:12px;background:var(--bg-elevated);border:1px solid ' + (isDel ? 'var(--accent-danger)' : 'var(--border-strong)') + ';margin-bottom:10px;">' +
        '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;">' +
        '<div style="flex:1;min-width:240px;"><b>' + escHtml(c.summaryTitle) + '</b> (<span style="font-family:\\'JetBrains Mono\\',monospace;">' + escHtml(padLeadingZeroBpClient(c.bpNumber)) + '</span>)' + diff + '</div>' +
        '<div style="display:flex;gap:6px;align-items:flex-start;">' +
        '<button class="btn-sm btn-success" onclick="decideChg(\\'' + escHtml(c.requestId) + '\\',\\'Approved\\',this)">Approve</button>' +
        '<button class="btn-sm btn-danger" onclick="decideChg(\\'' + escHtml(c.requestId) + '\\',\\'Rejected\\',this)">Reject</button>' +
        '</div></div></div>';
    }).join('') || '<p class="muted-copy" style="font-size:13px;">কোনো অপেক্ষমাণ পরিবর্তন বা ডিলিট আবেদন নেই।</p>';

    area.innerHTML = '<div class="glass-panel">' +
      '<h3><i class="fas fa-user-check"></i> অপেক্ষমাণ অনুমোদন কেন্দ্র</h3>' +
      '<h4 style="color:var(--accent-gold);margin:10px 0;">১. নতুন সদস্য নিবন্ধন আবেদন (' + toBn(regs.length) + ')</h4>' + regBulkBar + regHtml +
      '<h4 style="color:var(--accent-heading);margin:18px 0 10px;">২. প্রোফাইল পরিবর্তন, বদলি ও ডিলিট আবেদন (' + toBn(chgs.length) + ')</h4>' + chgHtml +
      '</div>';
    updatePendingRegCount();
  }).withFailureHandler(function () { setBusy('', false); }).getApprovalsBundle(appState.token);
}

window.updatePendingRegCount = function () {
  var chks = document.querySelectorAll('.pend-reg-chk');
  var checked = document.querySelectorAll('.pend-reg-chk:checked');
  var el = document.getElementById('pendRegSelCount');
  if (el) el.textContent = toBn(checked.length);
  var all = document.getElementById('pendRegSelectAll');
  if (all) {
    all.checked = chks.length > 0 && checked.length === chks.length;
    all.indeterminate = checked.length > 0 && checked.length < chks.length;
  }
};

window.toggleAllPendingRegs = function (checked) {
  document.querySelectorAll('.pend-reg-chk').forEach(function (chk) {
    chk.checked = Boolean(checked);
  });
  updatePendingRegCount();
};

window.bulkApproveMarkedRegs = function (btn) {
  var ids = [];
  document.querySelectorAll('.pend-reg-chk:checked').forEach(function (chk) {
    if (chk.value) ids.push(chk.value);
  });
  if (!ids.length) return showToast('অনুমোদনের জন্য কমপক্ষে একটি নিবন্ধন আবেদন মার্ক করুন।', true);
  var unlock = lockBtn(btn, 'অনুমোদন হচ্ছে...');
  setBusy(toBn(ids.length) + 'টি আবেদন একসাথে অনুমোদন হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (r) {
    setBusy('', false); unlock();
    if (r && r.success) {
      showToast(r.message);
      openPendingApprovals();
      loadDashboardStats(true);
    } else {
      showToast((r && r.message) || 'বাল্ক অনুমোদন ব্যর্থ।', true);
    }
  }).withFailureHandler(function (err) {
    setBusy('', false); unlock();
    showToast((err && err.message) || 'সার্ভার ত্রুটি।', true);
  }).bulkApprovePendingRegistrations(appState.token, ids, 'বাল্ক অনুমোদিত');
};

window.bulkRejectMarkedRegs = function (btn) {
  var ids = [];
  document.querySelectorAll('.pend-reg-chk:checked').forEach(function (chk) {
    if (chk.value) ids.push(chk.value);
  });
  if (!ids.length) return showToast('বাতিলের জন্য কমপক্ষে একটি নিবন্ধন আবেদন মার্ক করুন।', true);
  var unlock = lockBtn(btn, 'বাতিল হচ্ছে...');
  setBusy(toBn(ids.length) + 'টি আবেদন বাতিল হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (r) {
    setBusy('', false); unlock();
    if (r && r.success) {
      showToast(r.message);
      openPendingApprovals();
      loadDashboardStats(true);
    } else {
      showToast((r && r.message) || 'বাল্ক বাতিল ব্যর্থ।', true);
    }
  }).withFailureHandler(function (err) {
    setBusy('', false); unlock();
    showToast((err && err.message) || 'সার্ভার ত্রুটি।', true);
  }).bulkRejectPendingRegistrations(appState.token, ids, 'বাল্ক বাতিল');
};

function decideReg(reqId, approve, btn) {
  var unlock = lockBtn(btn, 'প্রক্রিয়াকরণ...');
  setBusy('সিদ্ধান্ত সংরক্ষণ হচ্ছে...', true);
  if (approve) {
    google.script.run.withSuccessHandler(function (r) {
      setBusy('', false); unlock();
      if (r.success) { showToast(r.message); openPendingApprovals(); loadDashboardStats(true); } else showToast(r.message, true);
    }).withFailureHandler(function () { setBusy('', false); unlock(); }).approvePendingRegistration(appState.token, reqId, {}, 'অনুমোদিত');
  } else {
    google.script.run.withSuccessHandler(function (r) {
      setBusy('', false); unlock();
      if (r.success) { showToast(r.message); openPendingApprovals(); loadDashboardStats(true); } else showToast(r.message, true);
    }).withFailureHandler(function () { setBusy('', false); unlock(); }).rejectPendingRegistration(appState.token, reqId, 'তথ্য অসম্পূর্ণ/বাতিল');
  }
}

function decideChg(reqId, decision, btn) {
  var unlock = lockBtn(btn, 'প্রক্রিয়াকরণ...');
  setBusy('অনুমোদন সিদ্ধান্ত সংরক্ষণ হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (r) {
    setBusy('', false); unlock();
    if (r.success) { showToast(r.message); openPendingApprovals(); loadDashboardStats(true); } else showToast(r.message, true);
  }).withFailureHandler(function () { setBusy('', false); unlock(); }).decideChangeRequest(appState.token, reqId, decision, decision === 'Approved' ? 'অনুমোদিত' : 'বাতিল');
}

function openTrashManager() {
  if (!hasPerm('MANAGE_MEMBERS')) return showToast('অনুমতি নেই।', true);
  var area = document.getElementById('admin-content-area');
  area.innerHTML = '<div class="glass-panel"><h3><i class="fas fa-trash-can-arrow-up"></i> ট্র্যাশ ও সদস্য পুনরুদ্ধার</h3><p class="muted-copy">লোড হচ্ছে...</p></div>';
  setBusy('ট্র্যাশ তালিকা লোড হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (res) {
    setBusy('', false);
    var rows = (res && res.members || []).map(function (m) {
      return '<tr><td><b>' + escHtml(m.BP_Number) + '</b></td><td>' + escHtml(m.Name_BN) + '</td><td>' + escHtml(m.Rank) + '</td><td>' + escHtml(m.Delete_Reason || '-') + '</td><td>' + escHtml(m.Deleted_At || '-') + '</td>' +
        '<td><button class="btn-sm btn-success" onclick="restoreFromTrash(\\'' + escHtml(m.BP_Number) + '\\',this)">পুনরুদ্ধার করুন</button></td></tr>';
    }).join('') || '<tr><td colspan="6" style="text-align:center;" class="muted-copy">ট্র্যাশ খালি</td></tr>';
    area.innerHTML = '<div class="glass-panel"><h3><i class="fas fa-trash-can-arrow-up"></i> ট্র্যাশ ও সদস্য পুনরুদ্ধার</h3>' +
      '<table><thead><tr><th>BP নম্বর</th><th>নাম</th><th>পদবী</th><th>কারণ</th><th>তারিখ</th><th>অ্যাকশন</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }).withFailureHandler(function () { setBusy('', false); }).listTrashMembers(appState.token);
}

function restoreFromTrash(bp, btn) {
  var unlock = lockBtn(btn, 'পুনরুদ্ধার...');
  setBusy('সদস্য পুনরুদ্ধার করা হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (res) {
    setBusy('', false); unlock();
    if (res && res.success) { showToast(res.message); openTrashManager(); loadDashboardStats(true); }
    else showToast((res && res.message) || 'পুনরুদ্ধার ব্যর্থ।', true);
  }).withFailureHandler(function () { setBusy('', false); unlock(); }).adminRestoreMember(appState.token, bp);
}

function openUnitManager() {
  var fn = function (res) {
    var rows = (res.unitRows || []).map(function (u) {
      return '<tr><td>' + escHtml(u.Unit_ID) + '</td><td>' + escHtml(u.Main_Unit) + '</td><td>' + escHtml(u.Unit_Name) + '</td></tr>';
    }).join('');
    document.getElementById('admin-content-area').innerHTML = '<div class="glass-panel">' +
      '<h3><i class="fas fa-building-shield"></i> Unit Management (Main Unit ও Unit)</h3>' +
      '<div class="form-grid" style="margin-bottom:14px;">' +
      '<div><label class="field-label">Main Unit</label><input id="umMain" type="text" placeholder="যেমন: জেলা পুলিশ, পটুয়াখালী"></div>' +
      '<div><label class="field-label">Unit</label><input id="umUnit" type="text" placeholder="যেমন: দুমকি থানা"></div>' +
      '<div style="display:flex;align-items:flex-end;"><button class="btn-sm btn-success" onclick="addSingleUnit(this)">নতুন Unit যোগ করুন</button></div>' +
      '</div>' +
      '<div style="margin-bottom:16px;padding:12px;border-radius:12px;background:var(--bg-elevated);border:1px dashed var(--accent-blue);">' +
      '<label class="field-label">Excel থেকে বাল্ক ইমপোর্ট (দুই কলাম কপি-পেস্ট করুন: Main Unit [Tab/Comma] Unit)</label>' +
      '<textarea id="umBulkText" rows="4" placeholder="জেলা পুলিশ, পটুয়াখালী\\tদুমকি থানা"></textarea>' +
      '<button class="btn-sm btn-primary" style="margin-top:8px;" onclick="bulkImportUnits(this)">বাল্ক ইমপোর্ট করুন</button>' +
      '</div>' +
      '<div style="max-height:360px;overflow-y:auto;"><table><thead><tr><th>ID</th><th>Main Unit</th><th>Unit</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '</div>';
  };
  fn._force = true;
  loadUnitAndAddressOptions(fn);
}

function addSingleUnit(btn) {
  var unlock = lockBtn(btn, 'সংরক্ষণ...');
  setBusy('Unit সংরক্ষণ হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (r) {
    setBusy('', false); unlock();
    if (r.success) { showToast(r.message); openUnitManager(); } else showToast(r.message, true);
  }).withFailureHandler(function () { setBusy('', false); unlock(); }).addUnitEntry(appState.token, document.getElementById('umMain').value, document.getElementById('umUnit').value);
}

function bulkImportUnits(btn) {
  var unlock = lockBtn(btn, 'ইমপোর্ট হচ্ছে...');
  setBusy('বাল্ক Unit ইমপোর্ট হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (r) {
    setBusy('', false); unlock();
    if (r.success) { showToast(r.message); openUnitManager(); } else showToast(r.message, true);
  }).withFailureHandler(function () { setBusy('', false); unlock(); }).bulkImportUnitsFromText(appState.token, document.getElementById('umBulkText').value);
}

function openAddressManager() {
  var fn = function (res) {
    var rows = (res.addressRows || []).map(function (a) {
      return '<tr><td>' + escHtml(a.Division) + '</td><td>' + escHtml(a.District) + '</td><td>' + escHtml(a.Upazila_Thana) + '</td><td>' + escHtml(a.Union) + '</td><td>' + escHtml(a.Village) + '</td><td>' + escHtml(a.Ward_No) + '</td></tr>';
    }).join('');
    document.getElementById('admin-content-area').innerHTML = '<div class="glass-panel">' +
      '<h3><i class="fas fa-map-location-dot"></i> দুমকি উপজেলা ইউনিয়ন ও ঠিকানা মাস্টার</h3>' +
      '<p class="muted-copy" style="font-size:12.5px;margin-bottom:12px;">স্থায়ী ঠিকানার নির্ধারিত ৫টি ইউনিয়ন: ' + DUMKI_UNIONS.map(escHtml).join(' · ') + '</p>' +
      '<div class="form-grid" style="margin-bottom:14px;">' +
      '<div><label class="field-label">বিভাগ</label><input id="amDiv" type="text" value="বরিশাল"></div>' +
      '<div><label class="field-label">জেলা</label><input id="amDist" type="text" value="পটুয়াখালী"></div>' +
      '<div><label class="field-label">উপজেলা/থানা</label><input id="amThana" type="text" value="দুমকি"></div>' +
      '<div><label class="field-label">ইউনিয়ন</label><select id="amUnion">' + buildPermUnionOptionsHtml('') + '</select></div>' +
      '<div><label class="field-label">গ্রাম</label><input id="amVil" type="text"></div>' +
      '<div><label class="field-label">ওয়ার্ড নং</label><input id="amWard" type="text"></div>' +
      '</div>' +
      '<button class="btn-sm btn-success" style="margin-bottom:14px;" onclick="saveAddressMasterEntry(this)">ঠিকানা সংরক্ষণ করুন</button>' +
      '<div style="max-height:340px;overflow-y:auto;"><table><thead><tr><th>বিভাগ</th><th>জেলা</th><th>থানা</th><th>ইউনিয়ন</th><th>গ্রাম</th><th>ওয়ার্ড</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '</div>';
  };
  fn._force = true;
  loadUnitAndAddressOptions(fn);
}

function saveAddressMasterEntry(btn) {
  var unlock = lockBtn(btn, 'সংরক্ষণ...');
  setBusy('ঠিকানা সংরক্ষণ হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (r) {
    setBusy('', false); unlock();
    if (r.success) { showToast(r.message); openAddressManager(); } else showToast(r.message, true);
  }).withFailureHandler(function () { setBusy('', false); unlock(); }).addAddressEntryByAdmin(appState.token, {
    division: document.getElementById('amDiv').value,
    district: document.getElementById('amDist').value,
    thana: document.getElementById('amThana').value,
    union: document.getElementById('amUnion').value,
    village: document.getElementById('amVil').value,
    ward: document.getElementById('amWard').value
  });
}

function openRbacManager() {
  setBusy('ইউজার ও রোল তালিকা লোড হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (res) {
    setBusy('', false);
    if (!res || !res.success) return;
    var rows = res.users.map(function (u) {
      return '<tr>' +
        '<td><b>' + escHtml(u.bpNumber) + '</b></td>' +
        '<td>' + escHtml(u.nameBn) + '</td>' +
        '<td><select id="role_' + escHtml(u.bpNumber) + '" style="width:140px;">' +
        '<option value="member"' + (u.role === 'member' ? ' selected' : '') + '>Member</option>' +
        '<option value="admin"' + (u.role === 'admin' ? ' selected' : '') + '>Admin/Editor</option>' +
        '<option value="super_admin"' + (u.role === 'super_admin' ? ' selected' : '') + '>Super Admin</option>' +
        '</select></td>' +
        '<td><select id="stat_' + escHtml(u.bpNumber) + '" style="width:120px;">' +
        '<option value="Active"' + (u.status === 'Active' ? ' selected' : '') + '>Active</option>' +
        '<option value="Suspended"' + (u.status === 'Suspended' ? ' selected' : '') + '>Suspended</option>' +
        '<option value="Pending"' + (u.status === 'Pending' ? ' selected' : '') + '>Pending</option>' +
        '</select></td>' +
        '<td style="display:flex;gap:6px;flex-wrap:wrap;">' +
        '<button class="btn-sm btn-primary" onclick="saveUserRbac(\\'' + escHtml(u.bpNumber) + '\\',this)">সংরক্ষণ</button>' +
        '<button class="btn-sm btn-warn" onclick="resetUserPassPrompt(\\'' + escHtml(u.bpNumber) + '\\')">পাসওয়ার্ড রিসেট</button>' +
        '</td></tr>';
    }).join('');
    document.getElementById('admin-content-area').innerHTML = '<div class="glass-panel">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">' +
      '<h3 style="margin:0;"><i class="fas fa-user-shield"></i> সুপার এডমিন — ইউজার, রোল ও ডেটা স্ট্যান্ডার্ডাইজেশন</h3>' +
      '<button class="btn-sm btn-success" onclick="runLegacyMigration(this)"><i class="fas fa-wand-magic-sparkles"></i> পুরোনো BP ও ইউনিয়ন ডেটা স্ট্যান্ডার্ডাইজ করুন</button>' +
      '</div>' +
      '<p style="font-size:12px;color:var(--accent-gold);margin-bottom:12px;">নিরাপত্তা নীতি: সিস্টেমের সর্বশেষ সক্রিয় সুপার এডমিনকে ডিমোট বা স্থগিত করা যাবে না।</p>' +
      '<div style="overflow-x:auto;"><table><thead><tr><th>BP নম্বর</th><th>নাম</th><th>রোল</th><th>স্ট্যাটাস</th><th>অ্যাকশন</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '</div>';
  }).withFailureHandler(function () { setBusy('', false); }).listUsersAccess(appState.token);
}

window.runLegacyMigration = function (btn) {
  var unlock = lockBtn(btn, 'আপডেট হচ্ছে...');
  setBusy('পুরোনো BP নম্বর ও ৫টি ইউনিয়ন বানান স্ট্যান্ডার্ডাইজ হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (res) {
    setBusy('', false); unlock();
    if (res && res.success) {
      try { localStorage.removeItem(PORTAL_CACHE_KEY); } catch (e) {}
      showToast(res.message);
      loadDashboardStats(true);
    } else showToast((res && res.message) || 'মাইগ্রেশন ব্যর্থ।', true);
  }).withFailureHandler(function () { setBusy('', false); unlock(); }).migrateLegacyBpAndUnions(appState.token);
};

function saveUserRbac(bp, btn) {
  var role = document.getElementById('role_' + bp).value;
  var status = document.getElementById('stat_' + bp).value;
  var defaultAdminPerms = ['APPROVE_REGISTRATIONS', 'APPROVE_CHANGES', 'MANAGE_MEMBERS', 'MANAGE_UNITS', 'MANAGE_ADDRESSES'];
  var unlock = lockBtn(btn, 'সংরক্ষণ...');
  setBusy('রোল ও অনুমতি আপডেট হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (r) {
    setBusy('', false); unlock();
    if (r.success) { showToast(r.message); openRbacManager(); } else showToast(r.message, true);
  }).withFailureHandler(function () { setBusy('', false); unlock(); }).updateUserRoleAndPermissions(appState.token, bp, role, role === 'admin' ? defaultAdminPerms : [], status);
}

function resetUserPassPrompt(bp) {
  openInputDialog(bp + ' এর জন্য নতুন অস্থায়ী পাসওয়ার্ড দিন (কমপক্ষে ৬ অক্ষর)', 'নতুন পাসওয়ার্ড', '', true, function (pw) {
    if (!pw || pw.length < 6) return showToast('কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন।', true);
    setBusy('পাসওয়ার্ড রিসেট হচ্ছে...', true);
    google.script.run.withSuccessHandler(function (r) {
      setBusy('', false);
      if (r.success) showToast(r.message); else showToast(r.message, true);
    }).withFailureHandler(function () { setBusy('', false); }).adminResetUserPassword(appState.token, bp, pw);
  });
}

function openNewsManager() {
  setBusy('নিউজ টিকার লোড হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (res) {
    setBusy('', false);
    var rows = (res.items || []).map(function (n) {
      return '<tr><td>' + escHtml(n.Title) + '</td><td>' + escHtml(n.Body) + '</td><td>' + escHtml(n.Created_At) + '</td></tr>';
    }).join('');
    document.getElementById('admin-content-area').innerHTML = '<div class="glass-panel">' +
      '<h3><i class="fas fa-bullhorn"></i> নিউজ টিকার ব্যবস্থাপনা</h3>' +
      '<div class="form-grid" style="margin-bottom:12px;">' +
      '<input id="nmTitle" type="text" placeholder="সংবাদের শিরোনাম">' +
      '<input id="nmBody" type="text" placeholder="বিস্তারিত বার্তা">' +
      '<button class="btn-sm btn-success" onclick="saveNewTicker(this)">প্রকাশ করুন</button>' +
      '</div><table><thead><tr><th>শিরোনাম</th><th>বার্তা</th><th>সময়</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }).withFailureHandler(function () { setBusy('', false); }).getNewsTickerItems();
}

function saveNewTicker(btn) {
  var unlock = lockBtn(btn, 'প্রকাশ হচ্ছে...');
  setBusy('নিউজ টিকার প্রকাশ হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (r) {
    setBusy('', false); unlock();
    if (r.success) { showToast(r.message); window.loadNewsTicker(); openNewsManager(); } else showToast(r.message, true);
  }).withFailureHandler(function () { setBusy('', false); unlock(); }).saveNewsTickerItem(appState.token, { title: document.getElementById('nmTitle').value, body: document.getElementById('nmBody').value });
}

function openAuditLogViewer() {
  setBusy('অডিট লগ লোড হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (res) {
    setBusy('', false);
    if (!res || !res.success) return;
    var rows = (res.logs || []).map(function (l) {
      return '<tr><td>' + escHtml(l.Timestamp) + '</td><td>' + escHtml(l.Actor_BP) + '</td><td>' + escHtml(l.Action_Type) + '</td><td>' + escHtml(l.Target_BP || '-') + '</td><td>' + escHtml(l.Details) + '</td></tr>';
    }).join('');
    document.getElementById('admin-content-area').innerHTML = '<div class="glass-panel">' +
      '<h3><i class="fas fa-clipboard-list"></i> সিস্টেম অ্যাক্টিভিটি লগ</h3>' +
      '<div style="max-height:420px;overflow-y:auto;"><table><thead><tr><th>সময়</th><th>Actor BP</th><th>অ্যাকশন</th><th>Target BP</th><th>বিস্তারিত</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '</div>';
  }).withFailureHandler(function () { setBusy('', false); }).getAuditLogs(appState.token, '', '');
}

function openChangePasswordModal() {
  document.getElementById('admin-content-area').innerHTML = '<div class="glass-panel" style="max-width:460px;margin:auto;">' +
    '<h3><i class="fas fa-key"></i> পাসওয়ার্ড পরিবর্তন</h3>' +
    '<div style="display:flex;flex-direction:column;gap:10px;margin-top:12px;">' +
    '<input type="password" id="cpOld" placeholder="বর্তমান পাসওয়ার্ড">' +
    '<input type="password" id="cpNew" placeholder="নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)">' +
    '<button class="btn-sm btn-primary" onclick="submitOwnPasswordChange(this)">আপডেট করুন</button>' +
    '</div></div>';
}

function submitOwnPasswordChange(btn) {
  var unlock = lockBtn(btn, 'আপডেট হচ্ছে...');
  setBusy('পাসওয়ার্ড আপডেট হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (r) {
    setBusy('', false); unlock();
    if (r.success) { showToast(r.message); if (window.closeAdminPopup) window.closeAdminPopup(); } else showToast(r.message, true);
  }).withFailureHandler(function () { setBusy('', false); unlock(); }).changeOwnPassword(appState.token, document.getElementById('cpOld').value, document.getElementById('cpNew').value);
}
</script>`;

export const HTML_SCRIPT_FILES: GasFileEntry[] = [
  {
    filename: 'script.html',
    gasType: 'HTML',
    summary: 'কঠোর ১০-ডিজিট বিপি ভ্যালিডেশন, দুমকির ৫টি স্থায়ী ইউনিয়ন পরিসংখ্যান/ফিল্টার, একক getApprovalsBundle ও লাইট/ডার্ক ভেরিয়েবল সাপোর্ট।',
    content: SCRIPT_HTML
  }
];
