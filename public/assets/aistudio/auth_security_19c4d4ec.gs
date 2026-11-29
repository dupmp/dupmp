/**
 * ═══════════════════════════════════════════════════════════════════════
 * File: auth_security.gs
 * BP Number Authentication, Direct Sign-Up, Password Reset, Login Lockout,
 * Session Management & 3-Tier Server-Enforced RBAC
 * ═══════════════════════════════════════════════════════════════════════
 */

const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_MINUTES = 15;
const SESSION_TTL_MS = 90 * 24 * 60 * 60 * 1000; // ৯০ দিন (লগআউট না করা পর্যন্ত স্বয়ংক্রিয়ভাবে নবায়ন হবে)
const SESSION_CACHE_SECONDS = 21600; // ৬ ঘণ্টা দ্রুত CacheService লেয়ার
const SESSION_PROP_PREFIX = 'SESS_';

const ALL_ADMIN_PERMISSIONS = [
  'VIEW_SENSITIVE_FIELDS',
  'APPROVE_REGISTRATIONS',
  'APPROVE_CHANGES',
  'MANAGE_MEMBERS',
  'MANAGE_UNITS',
  'MANAGE_ADDRESSES',
  'EXPORT_SENSITIVE_REPORTS',
  'MANAGE_NEWS',
  'VIEW_AUDIT_LOGS'
];

function hashPassword_(plain, salt) {
  const raw = String(salt) + '::DUMKI_POLICE::' + String(plain);
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, raw, Utilities.Charset.UTF_8);
  return digest.map(function (b) {
    const v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? '0' + v : v;
  }).join('');
}

function pruneExpiredSessions_(props) {
  try {
    const all = props.getProperties();
    const now = Date.now();
    const keys = Object.keys(all);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (k.indexOf(SESSION_PROP_PREFIX) !== 0) continue;
      var parsed = safeJsonParse_(all[k], null);
      if (!parsed || (parsed.expiresAt && parsed.expiresAt < now)) {
        props.deleteProperty(k);
      }
    }
  } catch (e) {}
}

function createSessionToken_(userRow) {
  const token = 'DMP_' + Utilities.getUuid().replace(/-/g, '') + '_' + Date.now();
  const now = Date.now();
  const payload = {
    bp: userRow.BP_Number,
    name: userRow.Name_BN,
    role: userRow.Role,
    permissions: safeJsonParse_(userRow.Permissions_JSON, []),
    issuedAt: now,
    lastSeen: now,
    expiresAt: now + SESSION_TTL_MS
  };
  const json = JSON.stringify(payload);
  const props = PropertiesService.getScriptProperties();
  props.setProperty(SESSION_PROP_PREFIX + token, json);
  CacheService.getScriptCache().put('SESSION_' + token, json, SESSION_CACHE_SECONDS);
  // পরিচ্ছন্নতা: পুরোনো মেয়াদোত্তীর্ণ সেশন মুছে ফেলা
  if (Math.random() < 0.25) pruneExpiredSessions_(props);
  return { token: token, session: payload };
}

function getSession_(token) {
  if (!token) return null;
  const tk = String(token);
  const cache = CacheService.getScriptCache();
  let raw = cache.get('SESSION_' + tk);
  let fromProps = false;
  if (!raw) {
    raw = PropertiesService.getScriptProperties().getProperty(SESSION_PROP_PREFIX + tk);
    fromProps = true;
  }
  if (!raw) return null;
  const s = safeJsonParse_(raw, null);
  if (!s || !s.bp) return null;

  const now = Date.now();
  if (s.expiresAt && s.expiresAt < now) {
    cache.remove('SESSION_' + tk);
    PropertiesService.getScriptProperties().deleteProperty(SESSION_PROP_PREFIX + tk);
    return null;
  }

  // Sliding renewal: ২৪ ঘণ্টা পরপর সেশন মেয়াদ স্বয়ংক্রিয়ভাবে আরও ৯০ দিন বাড়বে (লগআউট না করা পর্যন্ত থাকবে)
  if (!s.lastSeen || (now - s.lastSeen) > 24 * 60 * 60 * 1000) {
    s.lastSeen = now;
    s.expiresAt = now + SESSION_TTL_MS;
    const updatedJson = JSON.stringify(s);
    PropertiesService.getScriptProperties().setProperty(SESSION_PROP_PREFIX + tk, updatedJson);
    cache.put('SESSION_' + tk, updatedJson, SESSION_CACHE_SECONDS);
  } else if (fromProps) {
    cache.put('SESSION_' + tk, raw, SESSION_CACHE_SECONDS);
  }
  return s;
}

function requireSession_(token) {
  const s = getSession_(token);
  if (!s || !s.bp) {
    throw new Error('আপনার সেশন মেয়াদোত্তীর্ণ বা অবৈধ। অনুগ্রহ করে পুনরায় লগইন করুন।');
  }
  return s;
}

function requireRole_(token, allowedRoles) {
  const s = requireSession_(token);
  if (allowedRoles.indexOf(s.role) === -1) {
    throw new Error('এই কার্যক্রমের জন্য আপনার প্রয়োজনীয় অনুমতি নেই।');
  }
  return s;
}

function hasPermission_(session, permKey) {
  if (!session) return false;
  if (session.role === 'super_admin') return true;
  if (session.role !== 'admin') return false;
  const perms = session.permissions || [];
  return perms.indexOf('ALL') !== -1 || perms.indexOf(permKey) !== -1;
}

function requirePermission_(token, permKey) {
  const s = requireSession_(token);
  if (!hasPermission_(s, permKey)) {
    throw new Error('অনুমতি নেই: ' + permKey);
  }
  return s;
}

function loginWithBp(bpInput, password, deviceId, deviceLabel) {
  const bp = normalizeBp_(bpInput);
  if (!bp || !password) {
    return { success: false, message: 'BP নম্বর এবং পাসওয়ার্ড দিন।' };
  }

  const users = sheetToObjectsCached_(SHEETS.USER_ACCESS);
  const user = users.find(function (u) { return normalizeBp_(u.BP_Number) === bp; });

  if (!user) {
    return { success: false, message: 'BP নম্বর বা পাসওয়ার্ড সঠিক নয়।' };
  }

  if (user.Status === 'Pending') {
    return { success: false, message: 'আপনার নিবন্ধন এখনো সুপার এডমিনের অনুমোদনের অপেক্ষায় রয়েছে।' };
  }
  if (user.Status === 'Rejected') {
    return { success: false, message: 'আপনার নিবন্ধন আবেদনটি বাতিল করা হয়েছে। প্রয়োজনে প্রশাসনের সাথে যোগাযোগ করুন।' };
  }
  if (user.Status === 'Suspended') {
    return { success: false, message: 'আপনার অ্যাকাউন্টটি সাময়িকভাবে স্থগিত রয়েছে।' };
  }

  if (user.Lock_Until) {
    const lockUntilMs = Number(user.Lock_Until);
    if (lockUntilMs > Date.now()) {
      const remMin = Math.ceil((lockUntilMs - Date.now()) / 60000);
      return { success: false, message: 'অতিরিক্ত ভুল চেষ্টার কারণে অ্যাকাউন্ট ' + toBanglaNumber_(remMin) + ' মিনিটের জন্য লক করা হয়েছে।' };
    }
  }

  const calcHash = hashPassword_(password, user.Password_Salt);
  if (calcHash !== user.Password_Hash) {
    const fails = Number(user.Failed_Attempts || 0) + 1;
    const patch = { Failed_Attempts: fails, Updated_At: nowIso_() };
    if (fails >= MAX_LOGIN_ATTEMPTS) {
      patch.Lock_Until = String(Date.now() + LOCK_MINUTES * 60000);
      patch.Failed_Attempts = 0;
    }
    updateRowByKey_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, 'BP_Number', user.BP_Number, patch);
    bumpCacheVersion_();
    const left = Math.max(0, MAX_LOGIN_ATTEMPTS - fails);
    logActivity_(bp, user.Role, 'LOGIN_FAILED', bp, 'ভুল পাসওয়ার্ড প্রচেষ্টা');
    return {
      success: false,
      message: left > 0
        ? 'ভুল পাসওয়ার্ড। আর ' + toBanglaNumber_(left) + ' বার চেষ্টা করতে পারবেন।'
        : '৫ বার ভুল পাসওয়ার্ডের কারণে অ্যাকাউন্ট ১৫ মিনিটের জন্য লক হয়েছে।'
    };
  }

  const devices = safeJsonParse_(user.Trusted_Devices_JSON, []);
  if (deviceId) {
    const idx = devices.findIndex(function (d) { return d.id === deviceId; });
    const devObj = { id: String(deviceId), label: normText_(deviceLabel || 'Web Browser'), lastSeen: nowIso_() };
    if (idx === -1) devices.push(devObj); else devices[idx] = devObj;
  }

  updateRowByKey_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, 'BP_Number', user.BP_Number, {
    Failed_Attempts: 0,
    Lock_Until: '',
    Trusted_Devices_JSON: JSON.stringify(devices.slice(-10)),
    Last_Login: nowIso_(),
    Updated_At: nowIso_()
  });
  bumpCacheVersion_();

  const created = createSessionToken_(user);
  logActivity_(user.BP_Number, user.Role, 'LOGIN', user.BP_Number, 'সফলভাবে লগইন করেছেন (' + (deviceLabel || 'Browser') + ')');

  const dashRes = getDashboardStats(created.token);

  return {
    success: true,
    token: created.token,
    user: {
      bpNumber: user.BP_Number,
      nameBn: user.Name_BN,
      role: user.Role,
      permissions: created.session.permissions
    },
    dashboard: dashRes && dashRes.summary
  };
}

function logoutSession(token) {
  const tk = String(token || '');
  const s = getSession_(tk);
  if (s) {
    logActivity_(s.bp, s.role, 'LOGOUT', s.bp, 'লগআউট করেছেন');
  }
  if (tk) {
    CacheService.getScriptCache().remove('SESSION_' + tk);
    PropertiesService.getScriptProperties().deleteProperty(SESSION_PROP_PREFIX + tk);
  }
  return { success: true };
}

function verifyActiveSession(token) {
  const s = getSession_(token);
  if (!s) return { success: false };
  return {
    success: true,
    user: {
      bpNumber: s.bp,
      nameBn: s.name,
      role: s.role,
      permissions: s.permissions
    }
  };
}

/**
 * সরাসরি ওয়েবসাইটে নতুন সদস্য নিবন্ধন (Pending Approval হিসেবে জমা হবে)
 */
function submitMemberSignup(formData) {
  const p = formData || {};
  const bp = normalizeBp_(p.BP_Number || p.bpNumber);
  const nameBn = normText_(p.Name_BN || p.nameBn);
  const rank = normText_(p.Rank || p.rank);
  const mobile = normalizeMobile_(p.Mobile || p.mobile);
  const mainUnit = normText_(p.Main_Unit || p.mainUnit);
  const unit = normText_(p.Unit || p.unit);

  if (!bp || bp.length < 4) {
    return { success: false, message: 'সঠিক BP নম্বর প্রদান করুন।' };
  }
  if (!nameBn || !rank || !mobile) {
    return { success: false, message: 'নাম, পদবী ও মোবাইল নম্বর বাধ্যতামূলক।' };
  }
  if (!mainUnit || !unit) {
    return { success: false, message: 'Main Unit ও Unit নির্বাচন করুন।' };
  }
  if (!p.password || String(p.password).length < 6) {
    return { success: false, message: 'কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন।' };
  }

  const members = sheetToObjectsCached_(SHEETS.MEMBERS);
  const retired = sheetToObjectsCached_(SHEETS.RETIRED);
  const users = sheetToObjectsCached_(SHEETS.USER_ACCESS);
  const pendings = sheetToObjects_(SHEETS.PENDING_REG);

  if (members.some(function (m) { return normalizeBp_(m.BP_Number) === bp; }) ||
      retired.some(function (m) { return normalizeBp_(m.BP_Number) === bp; }) ||
      users.some(function (u) { return normalizeBp_(u.BP_Number) === bp && u.Status !== 'Rejected'; }) ||
      pendings.some(function (x) { return normalizeBp_(x.BP_Number) === bp && x.Status === 'Pending'; })) {
    return { success: false, message: 'এই BP নম্বরে ইতোমধ্যে নিবন্ধন বা আবেদন রয়েছে।' };
  }

  let tempPhotoId = '';
  if (p.photoBase64) {
    tempPhotoId = saveDriveMediaFile_(DRIVE_FOLDERS.PHOTOS, bp + '_PENDING', p.photoBase64, p.photoMime || 'image/jpeg');
  }

  const now = nowIso_();
  const reqId = 'REG-' + Date.now();
  const salt = Utilities.getUuid().replace(/-/g, '').slice(0, 16);
  const hash = hashPassword_(p.password, salt);
  const dob = normText_(p.DOB || p.dob || '');

  const sanitizedData = {
    BP_Number: bp,
    Name_BN: nameBn,
    Name_EN: normText_(p.Name_EN || p.nameEn || ''),
    Rank: rank,
    Designation: normText_(p.Designation || p.designation || rank || ''),
    Brush_No: normText_(p.Brush_No || p.brushNo || ''),
    Main_Unit: mainUnit,
    Unit: unit,
    Sub_Unit: normText_(p.Sub_Unit || p.subUnit || ''),
    Attached_Unit: normText_(p.Attached_Unit || p.attachedUnit || ''),
    Mobile: mobile,
    Official_Mobile: normalizeMobile_(p.Official_Mobile || p.officialMobile || ''),
    Blood_Group: normText_(p.Blood_Group || p.bloodGroup || ''),
    Gender: normText_(p.Gender || p.gender || 'পুরুষ'),
    Religion: normText_(p.Religion || p.religion || ''),
    Recruitment_Date: normText_(p.Recruitment_Date || p.recruitmentDate || ''),
    Joining_Rank: normText_(p.Joining_Rank || p.joiningRank || rank || ''),
    Unit_Join_Date: normText_(p.Unit_Join_Date || p.unitJoinDate || ''),
    Promotion_Date: normText_(p.Promotion_Date || p.promotionDate || ''),
    BCS_Batch: normText_(p.BCS_Batch || p.bcsBatch || ''),
    Retirement_Date: dob ? calcRetirementDate_(dob) : normText_(p.Retirement_Date || p.retirementDate || ''),
    Home_District: normText_(p.Home_District || p.homeDistrict || p.Perm_District || p.permDistrict || DEFAULT_DISTRICT),
    Duty_Comment: normText_(p.Duty_Comment || p.dutyComment || ''),
    Present_Division: normText_(p.Present_Division || p.presentDivision || DEFAULT_DIVISION),
    Present_District: normText_(p.Present_District || p.presentDistrict || DEFAULT_DISTRICT),
    Present_Thana: normText_(p.Present_Thana || p.presentThana || DEFAULT_THANA),
    Present_Union: normText_(p.Present_Union || p.presentUnion || ''),
    Present_Village: normText_(p.Present_Village || p.presentVillage || ''),
    Present_Ward: normText_(p.Present_Ward || p.presentWard || ''),
    Present_PostOffice: normText_(p.Present_PostOffice || p.presentPostOffice || ''),
    Present_PostCode: normText_(p.Present_PostCode || p.presentPostCode || ''),
    Perm_Division: DEFAULT_DIVISION,
    Perm_District: DEFAULT_DISTRICT,
    Perm_Thana: DEFAULT_THANA,
    Perm_Union: normText_(p.Perm_Union || p.permUnion || ''),
    Perm_Village: normText_(p.Perm_Village || p.permVillage || ''),
    Perm_Ward: normText_(p.Perm_Ward || p.permWard || ''),
    Perm_PostOffice: normText_(p.Perm_PostOffice || p.permPostOffice || ''),
    Perm_PostCode: normText_(p.Perm_PostCode || p.permPostCode || ''),
    NID_No: normText_(p.NID_No || p.nidNo || ''),
    DOB: dob,
    Height: normText_(p.Height || p.height || ''),
    Weight: normText_(p.Weight || p.weight || ''),
    Identification_Mark: normText_(p.Identification_Mark || p.identificationMark || ''),
    Ethnic_Minority: normText_(p.Ethnic_Minority || p.ethnicMinority || 'না'),
    Father_Name: normText_(p.Father_Name || p.fatherName || ''),
    Mother_Name: normText_(p.Mother_Name || p.motherName || ''),
    Marital_Status: normText_(p.Marital_Status || p.maritalStatus || ''),
    Spouse_Name: normText_(p.Spouse_Name || p.spouseName || ''),
    Spouse_District: normText_(p.Spouse_District || p.spouseDistrict || ''),
    Emergency_Contact: normalizeMobile_(p.Emergency_Contact || p.emergencyContact || ''),
    Personal_Email: normText_(p.Personal_Email || p.personalEmail || ''),
    Education_JSON: typeof p.Education_JSON === 'string' ? p.Education_JSON : JSON.stringify(p.Education_JSON || []),
    Family_JSON: typeof p.Family_JSON === 'string' ? p.Family_JSON : JSON.stringify(p.Family_JSON || []),
    Training_JSON: typeof p.Training_JSON === 'string' ? p.Training_JSON : JSON.stringify(p.Training_JSON || []),
    Experience_JSON: typeof p.Experience_JSON === 'string' ? p.Experience_JSON : JSON.stringify(p.Experience_JSON || []),
    Account_Status: normText_(p.Account_Status || 'চাকুরীরত')
  };

  appendObjectRow_(SHEETS.PENDING_REG, PENDING_REG_HEADERS, {
    Request_ID: reqId,
    BP_Number: bp,
    Name_BN: sanitizedData.Name_BN,
    Rank: sanitizedData.Rank,
    Main_Unit: sanitizedData.Main_Unit,
    Unit: sanitizedData.Unit,
    Sub_Unit: sanitizedData.Sub_Unit,
    Mobile: sanitizedData.Mobile,
    Submitted_Data_JSON: JSON.stringify(sanitizedData),
    Temp_Photo_File_ID: tempPhotoId,
    Status: 'Pending',
    Requested_At: now,
    Reviewed_By: '',
    Reviewed_At: '',
    Admin_Remarks: ''
  });

  appendObjectRow_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, {
    BP_Number: bp,
    Name_BN: sanitizedData.Name_BN,
    Password_Hash: hash,
    Password_Salt: salt,
    Role: 'member',
    Permissions_JSON: '[]',
    Status: 'Pending',
    Failed_Attempts: 0,
    Lock_Until: '',
    Trusted_Devices_JSON: '[]',
    Last_Login: '',
    Created_At: now,
    Updated_At: now
  });

  bumpCacheVersion_();
  logActivity_(bp, 'member', 'SIGNUP_SUBMITTED', bp, 'নতুন সদস্য নিবন্ধন আবেদন জমা দেওয়া হয়েছে (' + reqId + ')');
  return {
    success: true,
    requestId: reqId,
    message: 'নিবন্ধন আবেদন সফলভাবে জমা হয়েছে! সুপার এডমিনের অনুমোদনের পর আপনি BP নম্বর দিয়ে লগইন করতে পারবেন।'
  };
}

function changeOwnPassword(token, oldPass, newPass) {
  const s = requireSession_(token);
  if (!newPass || String(newPass).length < 6) {
    return { success: false, message: 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' };
  }
  const users = sheetToObjects_(SHEETS.USER_ACCESS);
  const user = users.find(function (u) { return normalizeBp_(u.BP_Number) === s.bp; });
  if (!user) return { success: false, message: 'অ্যাকাউন্ট পাওয়া যায়নি।' };

  if (hashPassword_(oldPass, user.Password_Salt) !== user.Password_Hash) {
    return { success: false, message: 'বর্তমান পাসওয়ার্ড সঠিক নয়।' };
  }

  const salt = Utilities.getUuid().replace(/-/g, '').slice(0, 16);
  const hash = hashPassword_(newPass, salt);
  updateRowByKey_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, 'BP_Number', user.BP_Number, {
    Password_Hash: hash,
    Password_Salt: salt,
    Updated_At: nowIso_()
  });
  bumpCacheVersion_();

  logActivity_(s.bp, s.role, 'PASSWORD_CHANGE', s.bp, 'নিজের পাসওয়ার্ড পরিবর্তন করেছেন');
  return { success: true, message: 'পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে।' };
}

function requestPasswordResetCode(bpInput, mobileInput) {
  const bp = normalizeBp_(bpInput);
  const mob = normalizeMobile_(mobileInput);
  const members = sheetToObjectsCached_(SHEETS.MEMBERS);
  const m = members.find(function (x) { return normalizeBp_(x.BP_Number) === bp; });
  if (!m || normalizeMobile_(m.Mobile).slice(-4) !== mob.slice(-4) || mob.length < 4) {
    return { success: false, message: 'BP নম্বর বা মোবাইল নম্বর তথ্যের সাথে মেলেনি। প্রয়োজনে সুপার এডমিনের সহায়তা নিন।' };
  }

  const email = m.Personal_Email;
  if (!email) {
    return { success: false, message: 'প্রোফাইলে ব্যক্তিগত ই-মেইল যুক্ত নেই। সুপার এডমিনের মাধ্যমে পাসওয়ার্ড রিসেট করুন।' };
  }

  const otp = String(Math.floor(100000 + Math.random() * 900000));
  CacheService.getScriptCache().put('PW_RESET_' + bp, otp, 600);
  MailApp.sendEmail({
    to: email,
    subject: APP_TITLE + ' — পাসওয়ার্ড রিসেট কোড',
    body: 'আপনার BP নম্বর (' + bp + ')-এর পাসওয়ার্ড রিসেট OTP কোড: ' + otp + ' (মেয়াদ ১০ মিনিট)।'
  });

  return { success: true, message: 'আপনার নিবন্ধিত ইমেইলে ৬ সংখ্যার OTP পাঠানো হয়েছে।' };
}

function confirmPasswordResetWithOtp(bpInput, otpCode, newPassword) {
  const bp = normalizeBp_(bpInput);
  const expected = CacheService.getScriptCache().get('PW_RESET_' + bp);
  if (!expected || String(expected) !== String(otpCode).trim()) {
    return { success: false, message: 'OTP কোড সঠিক নয় বা মেয়াদ শেষ হয়েছে।' };
  }
  if (!newPassword || String(newPassword).length < 6) {
    return { success: false, message: 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' };
  }

  const salt = Utilities.getUuid().replace(/-/g, '').slice(0, 16);
  const hash = hashPassword_(newPassword, salt);
  updateRowByKey_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, 'BP_Number', bp, {
    Password_Hash: hash,
    Password_Salt: salt,
    Failed_Attempts: 0,
    Lock_Until: '',
    Updated_At: nowIso_()
  });
  bumpCacheVersion_();
  CacheService.getScriptCache().remove('PW_RESET_' + bp);
  logActivity_(bp, 'member', 'PASSWORD_RESET_OTP', bp, 'OTP-এর মাধ্যমে পাসওয়ার্ড রিসেট করেছেন');
  return { success: true, message: 'পাসওয়ার্ড সফলভাবে রিসেট হয়েছে। এখন লগইন করুন।' };
}

function listUsersAccess(token) {
  requireRole_(token, ['super_admin']);
  const users = sheetToObjects_(SHEETS.USER_ACCESS);
  return {
    success: true,
    allPermissions: ALL_ADMIN_PERMISSIONS,
    users: users.map(function (u) {
      return {
        bpNumber: u.BP_Number,
        nameBn: u.Name_BN,
        role: u.Role,
        permissions: safeJsonParse_(u.Permissions_JSON, []),
        status: u.Status,
        isLocked: u.Lock_Until ? Number(u.Lock_Until) > Date.now() : false,
        lastLogin: u.Last_Login,
        devices: safeJsonParse_(u.Trusted_Devices_JSON, [])
      };
    })
  };
}

function updateUserRoleAndPermissions(token, targetBpInput, newRole, permissionsArr, newStatus) {
  const s = requireRole_(token, ['super_admin']);
  const targetBp = normalizeBp_(targetBpInput);
  if (['member', 'admin', 'super_admin'].indexOf(newRole) === -1) {
    return { success: false, message: 'অবৈধ রোল।' };
  }

  const users = sheetToObjects_(SHEETS.USER_ACCESS);
  const target = users.find(function (u) { return normalizeBp_(u.BP_Number) === targetBp; });
  if (!target) return { success: false, message: 'ইউজার পাওয়া যায়নি।' };

  const activeSupers = users.filter(function (u) { return u.Role === 'super_admin' && u.Status === 'Active'; });
  const isTargetLastSuper = target.Role === 'super_admin' && target.Status === 'Active' && activeSupers.length <= 1;
  if (isTargetLastSuper && (newRole !== 'super_admin' || newStatus !== 'Active')) {
    return { success: false, message: 'সিস্টেমে অন্তত ১ জন সক্রিয় সুপার এডমিন থাকা বাধ্যতামূলক! শেষ সুপার এডমিনকে ডিমোট বা স্থগিত করা যাবে না।' };
  }

  const cleanPerms = newRole === 'super_admin'
    ? ['ALL']
    : (newRole === 'admin' ? (permissionsArr || []).filter(function (p) { return ALL_ADMIN_PERMISSIONS.indexOf(p) !== -1; }) : []);

  const updatedStatus = newStatus || target.Status;
  updateRowByKey_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, 'BP_Number', target.BP_Number, {
    Role: newRole,
    Permissions_JSON: JSON.stringify(cleanPerms),
    Status: updatedStatus,
    Updated_At: nowIso_()
  });
  // সক্রিয় সেশনগুলোতে রোল/স্ট্যাটাস পরিবর্তন তাৎক্ষণিক সমন্বয় করা
  try {
    const props = PropertiesService.getScriptProperties();
    const cache = CacheService.getScriptCache();
    const all = props.getProperties();
    const keys = Object.keys(all);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (k.indexOf(SESSION_PROP_PREFIX) !== 0) continue;
      var parsed = safeJsonParse_(all[k], null);
      if (parsed && normalizeBp_(parsed.bp) === targetBp) {
        var tk = k.slice(SESSION_PROP_PREFIX.length);
        if (updatedStatus !== 'Active') {
          props.deleteProperty(k);
          cache.remove('SESSION_' + tk);
        } else {
          parsed.role = newRole;
          parsed.permissions = cleanPerms;
          var json = JSON.stringify(parsed);
          props.setProperty(k, json);
          cache.put('SESSION_' + tk, json, SESSION_CACHE_SECONDS);
        }
      }
    }
  } catch (e) {}
  bumpCacheVersion_();

  logActivity_(s.bp, s.role, 'ROLE_PERMISSION_UPDATE', targetBp, 'রোল: ' + newRole + ', স্ট্যাটাস: ' + updatedStatus);
  return { success: true, message: 'ইউজারের রোল ও অনুমতি আপডেট হয়েছে।' };
}

function adminResetUserPassword(token, targetBpInput, tempPassword) {
  const s = requireRole_(token, ['super_admin']);
  const targetBp = normalizeBp_(targetBpInput);
  if (!tempPassword || String(tempPassword).length < 6) {
    return { success: false, message: 'অস্থায়ী পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দিন।' };
  }
  const salt = Utilities.getUuid().replace(/-/g, '').slice(0, 16);
  const hash = hashPassword_(tempPassword, salt);
  const ok = updateRowByKey_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, 'BP_Number', targetBp, {
    Password_Hash: hash,
    Password_Salt: salt,
    Failed_Attempts: 0,
    Lock_Until: '',
    Updated_At: nowIso_()
  });
  if (!ok) return { success: false, message: 'ইউজার পাওয়া যায়নি।' };
  bumpCacheVersion_();
  logActivity_(s.bp, s.role, 'ADMIN_PASSWORD_RESET', targetBp, 'সুপার এডমিন পাসওয়ার্ড রিসেট ও লক মুক্ত করেছেন');
  return { success: true, message: 'পাসওয়ার্ড রিসেট এবং লক মুক্ত করা হয়েছে।' };
}
