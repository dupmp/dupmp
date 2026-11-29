/**
 * ═══════════════════════════════════════════════════════════════════════
 * File: member_service.gs
 * Member Directory, Public Visitor Portal (Non-Sensitive Only),
 * Retired Members Directory, Rank-Gender Matrix & Tenure Filtering
 * ═══════════════════════════════════════════════════════════════════════
 */

const PUBLIC_VIEW_FIELDS = [
  'BP_Number', 'Name_BN', 'Name_EN', 'Rank', 'Designation', 'Brush_No',
  'Main_Unit', 'Unit', 'Sub_Unit', 'Attached_Unit',
  'Mobile', 'Official_Mobile', 'Blood_Group', 'Gender',
  'Recruitment_Date', 'Joining_Rank', 'Unit_Join_Date', 'Promotion_Date',
  'Home_District', 'Duty_Comment',
  'Present_Division', 'Present_District', 'Present_Thana', 'Present_Union', 'Present_Village', 'Present_Ward', 'Present_PostOffice', 'Present_PostCode',
  'Perm_Division', 'Perm_District', 'Perm_Thana', 'Perm_Union', 'Perm_Village', 'Perm_Ward', 'Perm_PostOffice', 'Perm_PostCode',
  'Education_JSON', 'Training_JSON', 'Experience_JSON',
  'Photo_File_ID', 'Photo_Uploaded_By_Member', 'Account_Status'
];

const SENSITIVE_FIELDS = [
  'NID_No', 'DOB', 'Height', 'Weight', 'Identification_Mark', 'Ethnic_Minority', 'Religion',
  'BCS_Batch', 'Retirement_Date',
  'Father_Name', 'Mother_Name', 'Marital_Status', 'Spouse_Name', 'Spouse_District',
  'Emergency_Contact', 'Personal_Email', 'Family_JSON', 'Signature_File_ID'
];

// নাগরিক / আনঅথেনটিকেটেড ভিজিটরদের জন্য উন্মুক্ত (কোনো গোপনীয় তথ্য ছাড়া)
const VISITOR_PUBLIC_FIELDS = [
  'BP_Number', 'Name_BN', 'Name_EN', 'Rank', 'Designation', 'Brush_No',
  'Main_Unit', 'Unit', 'Sub_Unit',
  'Mobile', 'Official_Mobile', 'Blood_Group', 'Gender',
  'Recruitment_Date', 'Unit_Join_Date',
  'Perm_District', 'Perm_Thana', 'Account_Status'
];

function canViewSensitiveOf_(session, targetBp) {
  if (!session) return false;
  if (normalizeBp_(session.bp) === normalizeBp_(targetBp)) return true;
  if (session.role === 'super_admin') return true;
  return hasPermission_(session, 'VIEW_SENSITIVE_FIELDS');
}

function sanitizeMemberForViewer_(row, session) {
  const out = {};
  PUBLIC_VIEW_FIELDS.forEach(function (k) { out[k] = row[k] || ''; });
  out.Mobile = normalizeMobile_(out.Mobile);
  out.Official_Mobile = normalizeMobile_(out.Official_Mobile);
  out.Perm_District = DEFAULT_DISTRICT;
  out.Perm_Thana = DEFAULT_THANA;
  out.Has_Photo = Boolean(row.Photo_File_ID);

  const totalDur = calcDurationObj_(row.Recruitment_Date, '');
  const unitDur = calcDurationObj_(row.Unit_Join_Date, '');
  out.Total_Service_Text = totalDur.text;
  out.Total_Service_Years = totalDur.years;
  out.Total_Service_Months = totalDur.totalMonths;
  out.Unit_Service_Text = unitDur.text;
  out.Unit_Service_Years = unitDur.years;
  out.Unit_Service_Months = unitDur.months;
  out.Unit_Service_Days = unitDur.days;
  out.Unit_Service_Months_Total = unitDur.totalMonths;

  if (row.Retired_Date) {
    out.Retired_Date = row.Retired_Date;
    out.Retired_Order_No = row.Retired_Order_No || '';
    out.Retired_Remarks = row.Retired_Remarks || '';
  }

  if (canViewSensitiveOf_(session, row.BP_Number)) {
    SENSITIVE_FIELDS.forEach(function (k) { out[k] = row[k] || ''; });
    out.Emergency_Contact = normalizeMobile_(out.Emergency_Contact);
    if (out.DOB) {
      out.Retirement_Date = calcRetirementDate_(out.DOB);
    }
    out.Sensitive_Visible = true;
  } else {
    out.Sensitive_Visible = false;
  }
  return out;
}

function sanitizeMemberForVisitor_(row) {
  const out = {};
  VISITOR_PUBLIC_FIELDS.forEach(function (k) { out[k] = row[k] || ''; });
  const totalDur = calcDurationObj_(row.Recruitment_Date, '');
  const unitDur = calcDurationObj_(row.Unit_Join_Date, '');
  out.Total_Service_Text = totalDur.text;
  out.Unit_Service_Text = unitDur.text;
  out.Unit_Service_Months_Total = unitDur.totalMonths;
  if (row.Retired_Date) {
    out.Retired_Date = row.Retired_Date;
    out.Retired_Remarks = row.Retired_Remarks || '';
  }
  return out;
}

function filterMemberList_(list, f) {
  const q = normKey_(f.search || '');
  const permQ = normKey_(f.permQuery || '');
  const rankIndex = {};
  POLICE_RANKS.forEach(function (rk, idx) { rankIndex[rk] = idx; });

  const svNum = f.serviceValue !== undefined && f.serviceValue !== '' ? Number(f.serviceValue) : null;
  const svThresholdMonths = svNum !== null && !isNaN(svNum)
    ? (f.serviceUnit === 'years' ? svNum * 12 : svNum)
    : null;

  const filtered = list.filter(function (m) {
    if (f.status && m.Account_Status !== f.status) return false;
    if (f.rank && m.Rank !== f.rank) return false;
    if (f.mainUnit && m.Main_Unit !== f.mainUnit) return false;
    if (f.unit && m.Unit !== f.unit) return false;
    if (f.subUnit && normKey_(m.Sub_Unit).indexOf(normKey_(f.subUnit)) === -1) return false;
    if (f.bloodGroup && m.Blood_Group !== f.bloodGroup) return false;
    if (f.gender && m.Gender !== f.gender) return false;
    if (f.district && m.Present_District !== f.district && m.Perm_District !== f.district) return false;
    if (f.thana && m.Present_Thana !== f.thana && m.Perm_Thana !== f.thana) return false;

    if (permQ) {
      const pHay = [m.Perm_District, m.Perm_Thana, m.Perm_Union, m.Home_District].join(' ').toLowerCase();
      if (pHay.indexOf(permQ) === -1) return false;
    }

    if (svThresholdMonths !== null && f.serviceOp) {
      const unitDur = calcDurationObj_(m.Unit_Join_Date, '');
      if (!m.Unit_Join_Date) return false;
      if (f.serviceOp === 'gte' && unitDur.totalMonths < svThresholdMonths) return false;
      if (f.serviceOp === 'lte' && unitDur.totalMonths > svThresholdMonths) return false;
    }

    if (q) {
      const hay = [
        m.BP_Number, m.Name_BN, m.Name_EN, m.Rank, m.Brush_No, m.Mobile,
        m.Main_Unit, m.Unit, m.Sub_Unit, m.Present_District, m.Present_Thana,
        m.Perm_District, m.Perm_Thana, m.Blood_Group
      ].join(' ').toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  });

  filtered.sort(function (a, b) {
    const ra = rankIndex[a.Rank] !== undefined ? rankIndex[a.Rank] : 999;
    const rb = rankIndex[b.Rank] !== undefined ? rankIndex[b.Rank] : 999;
    if (ra !== rb) return ra - rb;
    return String(a.Name_BN || '').localeCompare(String(b.Name_BN || ''), 'bn');
  });

  return filtered;
}

/**
 * আনঅথেনটিকেটেড ভিজিটরদের জন্য শুধুমাত্র সামগ্রিক ড্যাশবোর্ড পরিসংখ্যান (ব্যক্তিগত বা সদস্য তালিকা তথ্য ছাড়া)
 */
function computeDashboardSummaryObj_() {
  const members = sheetToObjectsCached_(SHEETS.MEMBERS);
  const retired = sheetToObjectsCached_(SHEETS.RETIRED);
  const pendings = sheetToObjectsCached_(SHEETS.PENDING_REG);
  const changes = sheetToObjectsCached_(SHEETS.CHANGE_REQ);
  const trash = sheetToObjectsCached_(SHEETS.TRASH);

  const byRank = {};
  const byRankGender = {};
  POLICE_RANKS.forEach(function (rk) {
    byRankGender[rk] = { rank: rk, total: 0, male: 0, female: 0 };
  });

  const byMainUnit = {};
  const byUnit = {};
  const bySubUnit = {};
  const byDistrict = {};
  const byThana = {};
  const byBloodGroup = {};
  let male = 0, female = 0, activeCount = 0, recentCount = 0, upcomingRetireCount = 0;

  const thirtyDaysAgo = Date.now() - 30 * 86400000;
  const oneYearLater = Date.now() + 365 * 86400000;

  members.forEach(function (m) {
    if (m.Account_Status === 'চাকুরীরত' || m.Account_Status === 'Active') activeCount++;
    const isFemale = m.Gender === 'মহিলা' || m.Gender === 'নারী';
    if (isFemale) female++; else male++;

    const r = m.Rank || 'অনির্ধারিত';
    byRank[r] = (byRank[r] || 0) + 1;
    if (!byRankGender[r]) byRankGender[r] = { rank: r, total: 0, male: 0, female: 0 };
    byRankGender[r].total += 1;
    if (isFemale) byRankGender[r].female += 1; else byRankGender[r].male += 1;

    const mu = m.Main_Unit || 'অনির্ধারিত';
    byMainUnit[mu] = (byMainUnit[mu] || 0) + 1;

    const u = m.Unit || 'অনির্ধারিত';
    byUnit[u] = (byUnit[u] || 0) + 1;

    const su = m.Sub_Unit || 'মূল ইউনিট';
    bySubUnit[su] = (bySubUnit[su] || 0) + 1;

    const dist = m.Present_District || m.Perm_District || 'অনির্ধারিত';
    byDistrict[dist] = (byDistrict[dist] || 0) + 1;

    const th = m.Present_Thana || m.Perm_Thana || 'অনির্ধারিত';
    byThana[th] = (byThana[th] || 0) + 1;

    if (m.Blood_Group) {
      byBloodGroup[m.Blood_Group] = (byBloodGroup[m.Blood_Group] || 0) + 1;
    }

    const retStr = m.DOB ? calcRetirementDate_(m.DOB) : m.Retirement_Date;
    if (retStr) {
      const rDate = parseFlexDate_(retStr);
      if (rDate && rDate.getTime() <= oneYearLater) upcomingRetireCount++;
    }

    if (m.Created_At) {
      const ts = new Date(String(m.Created_At).replace(' ', 'T')).getTime();
      if (!isNaN(ts) && ts >= thirtyDaysAgo) recentCount++;
    }
  });

  const rankTable = Object.keys(byRankGender).map(function (k) { return byRankGender[k]; })
    .filter(function (row) { return row.total > 0; });

  const pendingRegCount = pendings.filter(function (p) { return p.Status === 'Pending'; }).length;
  const pendingChangeCount = changes.filter(function (c) { return c.Status === 'Pending'; }).length;

  return {
    totalMembers: members.length,
    approvedActive: activeCount,
    maleCount: male,
    femaleCount: female,
    unitCount: Object.keys(byUnit).length,
    retiredCount: retired.length,
    upcomingRetireCount: upcomingRetireCount,
    trashCount: trash.length,
    pendingRegistrations: pendingRegCount,
    pendingChangeRequests: pendingChangeCount,
    newlyRegistered30d: recentCount,
    byRank: byRank,
    rankTable: rankTable,
    byMainUnit: byMainUnit,
    byUnit: byUnit,
    bySubUnit: bySubUnit,
    byDistrict: byDistrict,
    byThana: byThana,
    byBloodGroup: byBloodGroup
  };
}

function getPublicDashboardSummary_() {
  const ver = getCacheVersion_();
  const cKey = 'PUB_SUM_V' + ver;
  const cached = cacheGetJson_(cKey);
  if (cached) return cached;
  const summary = computeDashboardSummaryObj_();
  cachePutJson_(cKey, summary, 300);
  return summary;
}

function getPublicDirectory() {
  return {
    success: false,
    locked: true,
    message: 'সদস্য তালিকা দেখার জন্য অনুগ্রহ করে BP নম্বর দিয়ে লগইন করুন।',
    summary: getPublicDashboardSummary_()
  };
}

/**
 * ড্যাশবোর্ড পরিসংখ্যান ও ছক (CacheService সহ দ্রুত লোডিং)
 */
function getDashboardStats(token) {
  const s = requireSession_(token);
  const ver = getCacheVersion_();
  const cKey = 'DASH_V' + ver + '_' + s.role;
  const cached = cacheGetJson_(cKey);
  if (cached) return cached;

  const out = {
    success: true,
    viewerRole: s.role,
    summary: computeDashboardSummaryObj_()
  };
  cachePutJson_(cKey, out, 300);
  return out;
}

function listMembersDirectory(token, filters) {
  const s = requireSession_(token);
  const f = filters || {};
  const members = sheetToObjectsCached_(SHEETS.MEMBERS);
  const filtered = filterMemberList_(members, f);

  return {
    success: true,
    total: filtered.length,
    members: filtered.map(function (m) { return sanitizeMemberForViewer_(m, s); })
  };
}

function listRetiredMembers(token, filters) {
  const s = requireSession_(token);
  const f = filters || {};
  const retired = sheetToObjectsCached_(SHEETS.RETIRED);
  const filtered = filterMemberList_(retired, f);
  return {
    success: true,
    total: filtered.length,
    members: filtered.map(function (m) { return sanitizeMemberForViewer_(m, s); })
  };
}

function getMemberDetail(token, targetBpInput) {
  const s = requireSession_(token);
  const bp = normalizeBp_(targetBpInput || s.bp);
  const members = sheetToObjectsCached_(SHEETS.MEMBERS);
  let m = members.find(function (x) { return normalizeBp_(x.BP_Number) === bp; });
  let isRetired = false;
  if (!m) {
    const retired = sheetToObjectsCached_(SHEETS.RETIRED);
    m = retired.find(function (x) { return normalizeBp_(x.BP_Number) === bp; });
    isRetired = Boolean(m);
  }
  if (!m) return { success: false, message: 'সদস্যের তথ্য পাওয়া যায়নি।' };

  const data = sanitizeMemberForViewer_(m, s);
  data.Is_Retired = isRetired;
  data.Photo_DataUrl = m.Photo_File_ID ? readDriveDataUrlSafe_(m.Photo_File_ID) : '';
  if (data.Sensitive_Visible && m.Signature_File_ID) {
    data.Signature_DataUrl = readDriveDataUrlSafe_(m.Signature_File_ID);
  }

  const postings = sheetToObjects_(SHEETS.POSTING_HISTORY).filter(function (p) {
    return normalizeBp_(p.BP_Number) === bp;
  }).map(function (p) {
    const dur = calcDurationObj_(p.Effective_Date, p.Leave_Date || '');
    return Object.assign({}, p, { Duration_Text: dur.text });
  });

  const pendingChanges = (normalizeBp_(s.bp) === bp || s.role === 'super_admin' || hasPermission_(s, 'APPROVE_CHANGES'))
    ? sheetToObjects_(SHEETS.CHANGE_REQ).filter(function (c) {
        return normalizeBp_(c.BP_Number) === bp && c.Status === 'Pending';
      })
    : [];

  return {
    success: true,
    member: data,
    postingHistory: postings,
    pendingChanges: pendingChanges
  };
}

function listTrashMembers(token) {
  requireRole_(token, ['super_admin', 'admin']);
  const rows = sheetToObjects_(SHEETS.TRASH);
  return { success: true, members: rows.reverse() };
}
