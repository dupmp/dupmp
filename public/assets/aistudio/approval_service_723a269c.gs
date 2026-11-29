/**
 * ═══════════════════════════════════════════════════════════════════════
 * File: approval_service.gs
 * Admin Direct Add / Edit / Delete / Restore / Retire & Restore,
 * Member Profile Edit / Workplace Change / Delete Request (Super Admin Approval),
 * Pending Registration Approval & Duplicate BP Prevention
 * ═══════════════════════════════════════════════════════════════════════
 */

function sanitizePayloadFields_(rawObj) {
  const out = {};
  MEMBER_HEADERS.forEach(function (k) {
    if (Object.prototype.hasOwnProperty.call(rawObj || {}, k)) {
      out[k] = typeof rawObj[k] === 'object' ? JSON.stringify(rawObj[k]) : normText_(rawObj[k]);
    }
  });
  return out;
}

function adminCreateMember(token, formData) {
  const s = requirePermission_(token, 'MANAGE_MEMBERS');
  const bp = normalizeBp_(formData.BP_Number || formData.bpNumber);
  const nameBn = normText_(formData.Name_BN || formData.nameBn);
  const rank = normText_(formData.Rank || formData.rank);
  const mobile = normalizeMobile_(formData.Mobile || formData.mobile);

  if (!bp || !nameBn || !rank || !mobile) {
    return { success: false, message: 'BP নম্বর, নাম (বাংলা), পদবী ও মোবাইল নম্বর বাধ্যতামূলক।' };
  }

  const existing = sheetToObjectsCached_(SHEETS.MEMBERS);
  const retired = sheetToObjectsCached_(SHEETS.RETIRED);
  const inTrash = sheetToObjects_(SHEETS.TRASH);
  if (existing.some(function (m) { return normalizeBp_(m.BP_Number) === bp; })) {
    return { success: false, message: 'এই BP নম্বর (' + bp + ') ইতোমধ্যে মূল ডাটাবেজে রয়েছে!' };
  }
  if (retired.some(function (m) { return normalizeBp_(m.BP_Number) === bp; })) {
    return { success: false, message: 'এই BP নম্বর অবসরপ্রাপ্ত সদস্য তালিকায় রয়েছে।' };
  }
  if (inTrash.some(function (m) { return normalizeBp_(m.BP_Number) === bp; })) {
    return { success: false, message: 'এই BP নম্বর ট্র্যাশ শিটে রয়েছে। ট্র্যাশ থেকে পুনরুদ্ধার করুন।' };
  }

  let photoId = '';
  if (formData.photoBase64) {
    photoId = saveDriveMediaFile_(DRIVE_FOLDERS.PHOTOS, bp, formData.photoBase64, formData.photoMime || 'image/jpeg');
  }

  const now = nowIso_();
  const rowObj = sanitizePayloadFields_(formData);
  rowObj.BP_Number = bp;
  rowObj.Name_BN = nameBn;
  rowObj.Rank = rank;
  rowObj.Mobile = mobile;
  rowObj.Official_Mobile = normalizeMobile_(formData.Official_Mobile || '');
  rowObj.Emergency_Contact = normalizeMobile_(formData.Emergency_Contact || '');
  rowObj.Main_Unit = normText_(formData.Main_Unit || 'জেলা পুলিশ, পটুয়াখালী');
  rowObj.Unit = normText_(formData.Unit || 'দুমকি থানা');
  rowObj.Present_Division = normText_(formData.Present_Division || DEFAULT_DIVISION);
  rowObj.Present_District = normText_(formData.Present_District || DEFAULT_DISTRICT);
  rowObj.Present_Thana = normText_(formData.Present_Thana || DEFAULT_THANA);
  rowObj.Perm_Division = DEFAULT_DIVISION;
  rowObj.Perm_District = DEFAULT_DISTRICT;
  rowObj.Perm_Thana = DEFAULT_THANA;
  if (rowObj.DOB) {
    rowObj.Retirement_Date = calcRetirementDate_(rowObj.DOB);
  }
  rowObj.Photo_File_ID = photoId;
  rowObj.Photo_Uploaded_By_Member = 'FALSE';
  rowObj.Account_Status = normText_(formData.Account_Status || 'চাকুরীরত');
  rowObj.Approved_By = s.bp;
  rowObj.Approved_At = now;
  rowObj.Created_At = now;
  rowObj.Updated_At = now;

  if (rowObj.Account_Status === 'অবসরপ্রাপ্ত') {
    const retObj = Object.assign({}, rowObj, {
      Retired_Date: rowObj.Retirement_Date || now.slice(0, 10),
      Retired_Order_No: 'অ্যাডমিন সরাসরি এন্ট্রি',
      Retired_Remarks: normText_(formData.Duty_Comment || 'অবসরপ্রাপ্ত এন্ট্রি'),
      Retired_By: s.bp,
      Recorded_At: now
    });
    appendObjectRow_(SHEETS.RETIRED, RETIRED_HEADERS, retObj);
  } else {
    appendObjectRow_(SHEETS.MEMBERS, MEMBER_HEADERS, rowObj);
  }

  const users = sheetToObjects_(SHEETS.USER_ACCESS);
  if (!users.some(function (u) { return normalizeBp_(u.BP_Number) === bp; })) {
    const initialPw = String(formData.initialPassword || '123456');
    const salt = Utilities.getUuid().replace(/-/g, '').slice(0, 16);
    appendObjectRow_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, {
      BP_Number: bp,
      Name_BN: nameBn,
      Password_Hash: hashPassword_(initialPw, salt),
      Password_Salt: salt,
      Role: 'member',
      Permissions_JSON: '[]',
      Status: 'Active',
      Failed_Attempts: 0,
      Lock_Until: '',
      Trusted_Devices_JSON: '[]',
      Last_Login: '',
      Created_At: now,
      Updated_At: now
    });
  }

  saveAddressIfNew_({
    division: rowObj.Present_Division, district: rowObj.Present_District,
    thana: rowObj.Present_Thana, union: rowObj.Present_Union,
    village: rowObj.Present_Village, ward: rowObj.Present_Ward
  });

  appendObjectRow_(SHEETS.POSTING_HISTORY, POSTING_HISTORY_HEADERS, {
    History_ID: 'POST-' + Date.now(),
    BP_Number: bp,
    From_Main_Unit: '',
    From_Unit: '',
    From_Sub_Unit: '',
    To_Main_Unit: rowObj.Main_Unit,
    To_Unit: rowObj.Unit,
    To_Sub_Unit: rowObj.Sub_Unit || '',
    Posting_Rank: rank,
    Order_No: 'অ্যাডমিন সরাসরি এন্ট্রি',
    Effective_Date: rowObj.Unit_Join_Date || now.slice(0, 10),
    Leave_Date: '',
    Approved_By: s.bp,
    Recorded_At: now
  });

  bumpCacheVersion_();
  logActivity_(s.bp, s.role, 'ADMIN_ADD_MEMBER', bp, nameBn + ' (' + rank + ' • ' + rowObj.Account_Status + ')');
  return {
    success: true,
    message: rowObj.Account_Status === 'অবসরপ্রাপ্ত'
      ? 'সদস্য (' + bp + ') অবসরপ্রাপ্ত তালিকায় সরাসরি যুক্ত করা হয়েছে।'
      : 'নতুন সদস্য (' + bp + ') সফলভাবে যোগ করা হয়েছে।'
  };
}

function adminDeleteMember(token, targetBpInput, reason) {
  const s = requirePermission_(token, 'MANAGE_MEMBERS');
  const bp = normalizeBp_(targetBpInput);
  if (bp === normalizeBp_(s.bp)) {
    return { success: false, message: 'নিজের সক্রিয় অ্যাকাউন্ট সরাসরি ডিলিট করা যাবে না।' };
  }
  const members = sheetToObjects_(SHEETS.MEMBERS);
  const m = members.find(function (x) { return normalizeBp_(x.BP_Number) === bp; });
  if (!m) return { success: false, message: 'সদস্য পাওয়া যায়নি।' };

  const trashObj = Object.assign({}, m, {
    Deleted_By: s.bp,
    Deleted_At: nowIso_(),
    Delete_Reason: normText_(reason || 'অ্যাডমিন ডিলিট')
  });
  appendObjectRow_(SHEETS.TRASH, TRASH_HEADERS, trashObj);
  deleteRowByKey_(SHEETS.MEMBERS, MEMBER_HEADERS, 'BP_Number', m.BP_Number);
  updateRowByKey_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, 'BP_Number', m.BP_Number, { Status: 'Suspended', Updated_At: nowIso_() });
  bumpCacheVersion_();

  logActivity_(s.bp, s.role, 'ADMIN_DELETE_MEMBER', bp, 'সদস্যকে ট্র্যাশে পাঠানো হয়েছে: ' + (reason || ''));
  return { success: true, message: 'সদস্যকে (' + bp + ') ট্র্যাশে পাঠানো হয়েছে।' };
}

function adminRestoreMember(token, targetBpInput) {
  const s = requirePermission_(token, 'MANAGE_MEMBERS');
  const bp = normalizeBp_(targetBpInput);
  const trash = sheetToObjects_(SHEETS.TRASH);
  const m = trash.find(function (x) { return normalizeBp_(x.BP_Number) === bp; });
  if (!m) return { success: false, message: 'ট্র্যাশে সদস্য পাওয়া যায়নি।' };

  const members = sheetToObjects_(SHEETS.MEMBERS);
  if (members.some(function (x) { return normalizeBp_(x.BP_Number) === bp; })) {
    return { success: false, message: 'এই BP নম্বর মূল ডাটাবেজে ইতোমধ্যে রয়েছে।' };
  }

  m.Updated_At = nowIso_();
  appendObjectRow_(SHEETS.MEMBERS, MEMBER_HEADERS, m);
  deleteRowByKey_(SHEETS.TRASH, TRASH_HEADERS, 'BP_Number', m.BP_Number);
  updateRowByKey_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, 'BP_Number', m.BP_Number, { Status: 'Active', Updated_At: nowIso_() });
  bumpCacheVersion_();

  logActivity_(s.bp, s.role, 'ADMIN_RESTORE_MEMBER', bp, 'ট্র্যাশ থেকে পুনরুদ্ধার');
  return { success: true, message: 'সদস্যকে (' + bp + ') মূল ডাটাবেজে ফিরিয়ে আনা হয়েছে।' };
}

/**
 * সদস্যকে অবসরপ্রাপ্ত তালিকায় স্থানান্তর
 */
function adminRetireMember(token, targetBpInput, retiredDate, orderNo, remarks) {
  const s = requirePermission_(token, 'MANAGE_MEMBERS');
  const bp = normalizeBp_(targetBpInput);
  if (bp === normalizeBp_(s.bp)) {
    return { success: false, message: 'নিজের সক্রিয় অ্যাকাউন্ট সরাসরি অবসরে পাঠানো যাবে না।' };
  }
  const members = sheetToObjects_(SHEETS.MEMBERS);
  const m = members.find(function (x) { return normalizeBp_(x.BP_Number) === bp; });
  if (!m) return { success: false, message: 'সক্রিয় সদস্য তালিকায় পাওয়া যায়নি।' };

  const now = nowIso_();
  const retDate = normText_(retiredDate || m.Retirement_Date || (m.DOB ? calcRetirementDate_(m.DOB) : now.slice(0, 10)));
  const retObj = Object.assign({}, m, {
    Account_Status: 'অবসরপ্রাপ্ত',
    Retirement_Date: retDate,
    Retired_Date: retDate,
    Retired_Order_No: normText_(orderNo || ''),
    Retired_Remarks: normText_(remarks || 'স্বাভাবিক অবসর'),
    Retired_By: s.bp,
    Recorded_At: now,
    Updated_At: now
  });

  appendObjectRow_(SHEETS.RETIRED, RETIRED_HEADERS, retObj);
  deleteRowByKey_(SHEETS.MEMBERS, MEMBER_HEADERS, 'BP_Number', m.BP_Number);
  bumpCacheVersion_();

  logActivity_(s.bp, s.role, 'ADMIN_RETIRE_MEMBER', bp, 'অবসরপ্রাপ্ত তালিকায় স্থানান্তর (' + retDate + ')');
  return { success: true, message: 'সদস্যকে (' + bp + ') অবসরপ্রাপ্ত পুলিশ সদস্য তালিকায় স্থানান্তর করা হয়েছে।' };
}

function adminRestoreRetiredMember(token, targetBpInput) {
  const s = requirePermission_(token, 'MANAGE_MEMBERS');
  const bp = normalizeBp_(targetBpInput);
  const retired = sheetToObjects_(SHEETS.RETIRED);
  const m = retired.find(function (x) { return normalizeBp_(x.BP_Number) === bp; });
  if (!m) return { success: false, message: 'অবসরপ্রাপ্ত তালিকায় সদস্য পাওয়া যায়নি।' };

  const members = sheetToObjects_(SHEETS.MEMBERS);
  if (members.some(function (x) { return normalizeBp_(x.BP_Number) === bp; })) {
    return { success: false, message: 'এই BP নম্বর মূল ডাটাবেজে ইতোমধ্যে রয়েছে।' };
  }

  m.Account_Status = 'চাকুরীরত';
  m.Updated_At = nowIso_();
  appendObjectRow_(SHEETS.MEMBERS, MEMBER_HEADERS, m);
  deleteRowByKey_(SHEETS.RETIRED, RETIRED_HEADERS, 'BP_Number', m.BP_Number);
  bumpCacheVersion_();

  logActivity_(s.bp, s.role, 'ADMIN_RESTORE_RETIRED', bp, 'অবসর তালিকা থেকে সক্রিয় তালিকায় পুনরুদ্ধার');
  return { success: true, message: 'সদস্যকে (' + bp + ') সক্রিয় ডাটাবেজে ফিরিয়ে আনা হয়েছে।' };
}

function listPendingRegistrations(token) {
  requirePermission_(token, 'APPROVE_REGISTRATIONS');
  const rows = sheetToObjects_(SHEETS.PENDING_REG);
  return {
    success: true,
    requests: rows.map(function (r) {
      return {
        requestId: r.Request_ID,
        bpNumber: r.BP_Number,
        nameBn: r.Name_BN,
        rank: r.Rank,
        mainUnit: r.Main_Unit,
        unit: r.Unit,
        subUnit: r.Sub_Unit,
        mobile: r.Mobile,
        submittedData: safeJsonParse_(r.Submitted_Data_JSON, {}),
        tempPhotoFileId: r.Temp_Photo_File_ID,
        status: r.Status,
        requestedAt: r.Requested_At,
        reviewedBy: r.Reviewed_By,
        reviewedAt: r.Reviewed_At,
        adminRemarks: r.Admin_Remarks
      };
    })
  };
}

function approvePendingRegistration(token, requestId, editedData, remarks) {
  const s = requirePermission_(token, 'APPROVE_REGISTRATIONS');
  const rows = sheetToObjects_(SHEETS.PENDING_REG);
  const req = rows.find(function (r) { return r.Request_ID === requestId; });
  if (!req || req.Status !== 'Pending') {
    return { success: false, message: 'অপেক্ষমাণ আবেদন পাওয়া যায়নি বা ইতোমধ্যে সিদ্ধান্ত নেওয়া হয়েছে।' };
  }

  const baseData = safeJsonParse_(req.Submitted_Data_JSON, {});
  const merged = Object.assign({}, baseData, editedData || {});
  const bp = normalizeBp_(merged.BP_Number || req.BP_Number);

  const existingMembers = sheetToObjects_(SHEETS.MEMBERS);
  if (existingMembers.some(function (m) { return normalizeBp_(m.BP_Number) === bp; })) {
    return { success: false, message: 'ডুপ্লিকেট BP নম্বর (' + bp + ') ইতোমধ্যে মূল ডাটাবেজে রয়েছে!' };
  }

  let finalPhotoId = '';
  let photoByMember = 'FALSE';
  if (req.Temp_Photo_File_ID) {
    finalPhotoId = renameOrKeepDrivePhoto_(req.Temp_Photo_File_ID, bp + '.jpg');
    photoByMember = 'TRUE';
  }

  const now = nowIso_();
  merged.BP_Number = bp;
  merged.Mobile = normalizeMobile_(merged.Mobile || '');
  merged.Official_Mobile = normalizeMobile_(merged.Official_Mobile || '');
  merged.Emergency_Contact = normalizeMobile_(merged.Emergency_Contact || '');
  merged.Perm_Division = DEFAULT_DIVISION;
  merged.Perm_District = DEFAULT_DISTRICT;
  merged.Perm_Thana = DEFAULT_THANA;
  if (merged.DOB) merged.Retirement_Date = calcRetirementDate_(merged.DOB);
  merged.Photo_File_ID = finalPhotoId;
  merged.Photo_Uploaded_By_Member = photoByMember;
  merged.Signature_File_ID = '';
  merged.Account_Status = merged.Account_Status || 'চাকুরীরত';
  merged.Approved_By = s.bp;
  merged.Approved_At = now;
  merged.Created_At = req.Requested_At || now;
  merged.Updated_At = now;

  if (merged.Account_Status === 'অবসরপ্রাপ্ত') {
    appendObjectRow_(SHEETS.RETIRED, RETIRED_HEADERS, Object.assign({}, merged, {
      Retired_Date: merged.Retirement_Date || now.slice(0, 10),
      Retired_Order_No: 'নিবন্ধন অনুমোদন',
      Retired_Remarks: 'অবসরপ্রাপ্ত হিসেবে নিবন্ধন',
      Retired_By: s.bp,
      Recorded_At: now
    }));
  } else {
    appendObjectRow_(SHEETS.MEMBERS, MEMBER_HEADERS, merged);
  }

  saveAddressIfNew_({
    division: merged.Present_Division, district: merged.Present_District,
    thana: merged.Present_Thana, union: merged.Present_Union,
    village: merged.Present_Village, ward: merged.Present_Ward,
    postOffice: merged.Present_PostOffice, postCode: merged.Present_PostCode
  });

  appendObjectRow_(SHEETS.POSTING_HISTORY, POSTING_HISTORY_HEADERS, {
    History_ID: 'POST-' + Date.now(),
    BP_Number: bp,
    From_Main_Unit: '',
    From_Unit: '',
    From_Sub_Unit: '',
    To_Main_Unit: merged.Main_Unit || '',
    To_Unit: merged.Unit || '',
    To_Sub_Unit: merged.Sub_Unit || '',
    Posting_Rank: merged.Rank || '',
    Order_No: 'প্রাথমিক নিবন্ধন',
    Effective_Date: merged.Unit_Join_Date || now.slice(0, 10),
    Leave_Date: '',
    Approved_By: s.bp,
    Recorded_At: now
  });

  updateRowByKey_(SHEETS.PENDING_REG, PENDING_REG_HEADERS, 'Request_ID', requestId, {
    Status: 'Approved',
    Reviewed_By: s.bp,
    Reviewed_At: now,
    Admin_Remarks: normText_(remarks || 'অনুমোদিত')
  });

  updateRowByKey_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, 'BP_Number', bp, {
    Name_BN: merged.Name_BN,
    Status: 'Active',
    Updated_At: now
  });

  bumpCacheVersion_();
  logActivity_(s.bp, s.role, 'APPROVE_REGISTRATION', bp, 'নিবন্ধন অনুমোদন (' + requestId + ')');
  return { success: true, message: 'সদস্য (' + bp + ') সফলভাবে অনুমোদিত ও মূল ডাটাবেজে যুক্ত হয়েছেন।' };
}

function rejectPendingRegistration(token, requestId, remarks) {
  const s = requirePermission_(token, 'APPROVE_REGISTRATIONS');
  const rows = sheetToObjects_(SHEETS.PENDING_REG);
  const req = rows.find(function (r) { return r.Request_ID === requestId; });
  if (!req || req.Status !== 'Pending') {
    return { success: false, message: 'অপেক্ষমাণ আবেদন পাওয়া যায়নি।' };
  }

  const now = nowIso_();
  updateRowByKey_(SHEETS.PENDING_REG, PENDING_REG_HEADERS, 'Request_ID', requestId, {
    Status: 'Rejected',
    Reviewed_By: s.bp,
    Reviewed_At: now,
    Admin_Remarks: normText_(remarks || 'বাতিল করা হয়েছে')
  });
  updateRowByKey_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, 'BP_Number', req.BP_Number, {
    Status: 'Rejected',
    Updated_At: now
  });

  bumpCacheVersion_();
  logActivity_(s.bp, s.role, 'REJECT_REGISTRATION', req.BP_Number, 'নিবন্ধন বাতিল: ' + normText_(remarks || ''));
  return { success: true, message: 'আবেদনটি বাতিল করা হয়েছে।' };
}

function submitMemberChangeRequest(token, requestType, proposedAfter, reason) {
  const s = requireSession_(token);
  const members = sheetToObjects_(SHEETS.MEMBERS);
  const current = members.find(function (m) { return normalizeBp_(m.BP_Number) === s.bp; });
  if (!current) return { success: false, message: 'সদস্যের তথ্য পাওয়া যায়নি।' };

  const reqId = 'CHG-' + Date.now();

  if (requestType === 'Delete_Request') {
    const deleteFields = (proposedAfter && proposedAfter._deleteFields) || [];
    const summaryTitle = current.Name_BN + ' — তথ্য/প্রোফাইল ডিলিট আবেদন';
    appendObjectRow_(SHEETS.CHANGE_REQ, CHANGE_REQ_HEADERS, {
      Request_ID: reqId,
      BP_Number: s.bp,
      Request_Type: 'Delete_Request',
      Summary_Title: summaryTitle,
      Before_JSON: JSON.stringify({ target: deleteFields.length ? deleteFields.join(', ') : 'সম্পূর্ণ সদস্য প্রোফাইল' }),
      After_JSON: JSON.stringify({ deleteAll: deleteFields.length === 0, deleteFields: deleteFields }),
      Reason: normText_(reason || 'সদস্য কর্তৃক ডিলিট অনুরোধ'),
      Status: 'Pending',
      Requested_At: nowIso_(),
      Approved_By: '',
      Approved_At: '',
      Admin_Remarks: ''
    });
    bumpCacheVersion_();
    logActivity_(s.bp, s.role, 'DELETE_REQUEST_SUBMITTED', s.bp, summaryTitle + ' (' + reqId + ')');
    return { success: true, requestId: reqId, message: 'ডিলিট আবেদন জমা হয়েছে। সুপার এডমিনের অনুমোদনের পর কার্যকর হবে।' };
  }

  const forbidden = ['BP_Number', 'Photo_File_ID', 'Photo_Uploaded_By_Member', 'Signature_File_ID', 'Approved_By', 'Approved_At', 'Perm_District', 'Perm_Thana'];
  const cleanAfter = {};
  const before = {};

  Object.keys(proposedAfter || {}).forEach(function (k) {
    if (forbidden.indexOf(k) !== -1) return;
    if (MEMBER_HEADERS.indexOf(k) === -1) return;
    let newVal = typeof proposedAfter[k] === 'object' ? JSON.stringify(proposedAfter[k]) : normText_(proposedAfter[k]);
    if (MOBILE_TEXT_COLS.indexOf(k) !== -1) newVal = normalizeMobile_(newVal);
    let oldVal = normText_(current[k] || '');
    if (MOBILE_TEXT_COLS.indexOf(k) !== -1) oldVal = normalizeMobile_(oldVal);
    if (newVal !== oldVal) {
      before[k] = oldVal;
      cleanAfter[k] = newVal;
    }
  });

  if (Object.keys(cleanAfter).length === 0) {
    return { success: false, message: 'কোনো তথ্য পরিবর্তন করা হয়নি।' };
  }

  const typeLabel = cleanAfter.Account_Status === 'অবসরপ্রাপ্ত'
    ? 'Retirement_Status_Change'
    : ((cleanAfter.Main_Unit || cleanAfter.Unit || cleanAfter.Sub_Unit !== undefined) ? 'Workplace_Change' : 'Profile_Edit');
  const summaryTitle = typeLabel === 'Retirement_Status_Change'
    ? (current.Name_BN + ' — অবসর / চাকুরীর অবস্থা পরিবর্তন আবেদন')
    : (typeLabel === 'Workplace_Change'
      ? (current.Name_BN + ' — কর্মস্থল পরিবর্তন আবেদন')
      : (current.Name_BN + ' — প্রোফাইল তথ্য হালনাগাদ'));

  appendObjectRow_(SHEETS.CHANGE_REQ, CHANGE_REQ_HEADERS, {
    Request_ID: reqId,
    BP_Number: s.bp,
    Request_Type: typeLabel,
    Summary_Title: summaryTitle,
    Before_JSON: JSON.stringify(before),
    After_JSON: JSON.stringify(cleanAfter),
    Reason: normText_(reason || ''),
    Status: 'Pending',
    Requested_At: nowIso_(),
    Approved_By: '',
    Approved_At: '',
    Admin_Remarks: ''
  });

  bumpCacheVersion_();
  logActivity_(s.bp, s.role, 'CHANGE_REQUEST_SUBMITTED', s.bp, summaryTitle + ' (' + reqId + ')');
  return { success: true, requestId: reqId, message: 'পরিবর্তনের আবেদন জমা হয়েছে। সুপার এডমিনের অনুমোদনের পর মূল ডাটাবেজ হালনাগাদ হবে।' };
}

function listChangeRequests(token, statusFilter) {
  requirePermission_(token, 'APPROVE_CHANGES');
  const rows = sheetToObjects_(SHEETS.CHANGE_REQ);
  return {
    success: true,
    requests: rows.filter(function (r) {
      return !statusFilter || r.Status === statusFilter;
    }).map(function (r) {
      return {
        requestId: r.Request_ID,
        bpNumber: r.BP_Number,
        requestType: r.Request_Type,
        summaryTitle: r.Summary_Title,
        before: safeJsonParse_(r.Before_JSON, {}),
        after: safeJsonParse_(r.After_JSON, {}),
        reason: r.Reason,
        status: r.Status,
        requestedAt: r.Requested_At,
        approvedBy: r.Approved_By,
        approvedAt: r.Approved_At,
        adminRemarks: r.Admin_Remarks
      };
    })
  };
}

function decideChangeRequest(token, requestId, decision, remarks) {
  const s = requirePermission_(token, 'APPROVE_CHANGES');
  const rows = sheetToObjects_(SHEETS.CHANGE_REQ);
  const req = rows.find(function (r) { return r.Request_ID === requestId; });
  if (!req || req.Status !== 'Pending') {
    return { success: false, message: 'অপেক্ষমাণ পরিবর্তন আবেদন পাওয়া যায়নি।' };
  }

  const now = nowIso_();
  if (decision === 'Rejected') {
    updateRowByKey_(SHEETS.CHANGE_REQ, CHANGE_REQ_HEADERS, 'Request_ID', requestId, {
      Status: 'Rejected',
      Approved_By: s.bp,
      Approved_At: now,
      Admin_Remarks: normText_(remarks || 'বাতিল')
    });
    bumpCacheVersion_();
    logActivity_(s.bp, s.role, 'REJECT_CHANGE_REQUEST', req.BP_Number, 'আবেদন বাতিল (' + requestId + ')');
    return { success: true, message: 'আবেদন বাতিল করা হয়েছে।' };
  }

  const before = safeJsonParse_(req.Before_JSON, {});
  const after = safeJsonParse_(req.After_JSON, {});
  const members = sheetToObjects_(SHEETS.MEMBERS);
  const current = members.find(function (m) { return normalizeBp_(m.BP_Number) === normalizeBp_(req.BP_Number); });
  if (!current) return { success: false, message: 'সদস্য পাওয়া যায়নি।' };

  if (req.Request_Type === 'Delete_Request') {
    if (s.role !== 'super_admin') {
      return { success: false, message: 'ডিলিট আবেদন অনুমোদন শুধু সুপার এডমিন করতে পারবেন।' };
    }
    if (after.deleteAll) {
      appendObjectRow_(SHEETS.TRASH, TRASH_HEADERS, Object.assign({}, current, {
        Deleted_By: s.bp, Deleted_At: now, Delete_Reason: req.Reason || 'সদস্য অনুরোধ অনুমোদিত'
      }));
      deleteRowByKey_(SHEETS.MEMBERS, MEMBER_HEADERS, 'BP_Number', current.BP_Number);
      updateRowByKey_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, 'BP_Number', current.BP_Number, { Status: 'Suspended', Updated_At: now });
    } else if (Array.isArray(after.deleteFields) && after.deleteFields.length) {
      const clearPatch = { Updated_At: now };
      after.deleteFields.forEach(function (f) {
        if (MEMBER_HEADERS.indexOf(f) !== -1 && f !== 'BP_Number') clearPatch[f] = '';
      });
      updateRowByKey_(SHEETS.MEMBERS, MEMBER_HEADERS, 'BP_Number', current.BP_Number, clearPatch);
    }
    updateRowByKey_(SHEETS.CHANGE_REQ, CHANGE_REQ_HEADERS, 'Request_ID', requestId, {
      Status: 'Approved', Approved_By: s.bp, Approved_At: now, Admin_Remarks: normText_(remarks || 'অনুমোদিত')
    });
    bumpCacheVersion_();
    logActivity_(s.bp, s.role, 'APPROVE_DELETE_REQUEST', current.BP_Number, req.Summary_Title);
    return { success: true, message: 'ডিলিট আবেদন অনুমোদিত ও কার্যকর হয়েছে।' };
  }

  const patch = Object.assign({}, after, { Updated_At: now });
  if (patch.DOB) patch.Retirement_Date = calcRetirementDate_(patch.DOB);
  if (patch.Mobile !== undefined) patch.Mobile = normalizeMobile_(patch.Mobile);
  if (patch.Official_Mobile !== undefined) patch.Official_Mobile = normalizeMobile_(patch.Official_Mobile);
  if (patch.Emergency_Contact !== undefined) patch.Emergency_Contact = normalizeMobile_(patch.Emergency_Contact);

  if (after.Account_Status === 'অবসরপ্রাপ্ত') {
    const mergedRet = Object.assign({}, current, patch, {
      Account_Status: 'অবসরপ্রাপ্ত',
      Retired_Date: patch.Retirement_Date || current.Retirement_Date || (current.DOB ? calcRetirementDate_(current.DOB) : now.slice(0, 10)),
      Retired_Order_No: normText_(remarks || req.Reason || 'সদস্য আবেদন অনুমোদিত'),
      Retired_Remarks: normText_(req.Reason || 'অবসরপ্রাপ্ত তালিকায় স্থানান্তর'),
      Retired_By: s.bp,
      Recorded_At: now
    });
    appendObjectRow_(SHEETS.RETIRED, RETIRED_HEADERS, mergedRet);
    deleteRowByKey_(SHEETS.MEMBERS, MEMBER_HEADERS, 'BP_Number', current.BP_Number);
  } else {
    updateRowByKey_(SHEETS.MEMBERS, MEMBER_HEADERS, 'BP_Number', current.BP_Number, patch);
  }

  if (after.Name_BN) {
    updateRowByKey_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, 'BP_Number', current.BP_Number, {
      Name_BN: after.Name_BN, Updated_At: now
    });
  }

  if (after.Main_Unit || after.Unit || after.Sub_Unit) {
    appendObjectRow_(SHEETS.POSTING_HISTORY, POSTING_HISTORY_HEADERS, {
      History_ID: 'POST-' + Date.now(),
      BP_Number: current.BP_Number,
      From_Main_Unit: current.Main_Unit || '',
      From_Unit: current.Unit || '',
      From_Sub_Unit: current.Sub_Unit || '',
      To_Main_Unit: after.Main_Unit || current.Main_Unit || '',
      To_Unit: after.Unit || current.Unit || '',
      To_Sub_Unit: after.Sub_Unit !== undefined ? after.Sub_Unit : (current.Sub_Unit || ''),
      Posting_Rank: after.Rank || current.Rank || '',
      Order_No: normText_(remarks || req.Reason || 'অনুমোদিত বদলি'),
      Effective_Date: after.Unit_Join_Date || now.slice(0, 10),
      Leave_Date: '',
      Approved_By: s.bp,
      Recorded_At: now
    });
  }

  saveAddressIfNew_({
    division: after.Present_Division || current.Present_Division,
    district: after.Present_District || current.Present_District,
    thana: after.Present_Thana || current.Present_Thana,
    union: after.Present_Union || current.Present_Union,
    village: after.Present_Village || current.Present_Village,
    ward: after.Present_Ward || current.Present_Ward
  });

  updateRowByKey_(SHEETS.CHANGE_REQ, CHANGE_REQ_HEADERS, 'Request_ID', requestId, {
    Status: 'Approved', Approved_By: s.bp, Approved_At: now, Admin_Remarks: normText_(remarks || 'অনুমোদিত')
  });

  bumpCacheVersion_();
  logEditHistory_(s.bp, current.BP_Number, Object.keys(after), before, after, 'Change Request: ' + requestId);
  logActivity_(s.bp, s.role, 'APPROVE_CHANGE_REQUEST', current.BP_Number, 'তথ্য/কর্মস্থল পরিবর্তন অনুমোদন (' + requestId + ')');
  return {
    success: true,
    message: after.Account_Status === 'অবসরপ্রাপ্ত'
      ? 'পরিবর্তন আবেদন অনুমোদিত হয়েছে এবং সদস্যকে অবসরপ্রাপ্ত তালিকায় স্থানান্তর করা হয়েছে।'
      : 'পরিবর্তন আবেদন অনুমোদিত ও মূল ডাটাবেজ আপডেট হয়েছে।'
  };
}

function adminDirectUpdateMember(token, targetBpInput, updatedObj, reason) {
  const s = requirePermission_(token, 'MANAGE_MEMBERS');
  const bp = normalizeBp_(targetBpInput);
  let inRetired = false;
  let current = sheetToObjects_(SHEETS.MEMBERS).find(function (m) { return normalizeBp_(m.BP_Number) === bp; });
  if (!current) {
    current = sheetToObjects_(SHEETS.RETIRED).find(function (m) { return normalizeBp_(m.BP_Number) === bp; });
    inRetired = Boolean(current);
  }
  if (!current) return { success: false, message: 'সদস্য পাওয়া যায়নি।' };

  const now = nowIso_();
  const before = {};
  const after = {};
  const patch = { Updated_At: now };

  Object.keys(updatedObj || {}).forEach(function (k) {
    if (k === 'BP_Number' || k === 'Perm_District' || k === 'Perm_Thana' || MEMBER_HEADERS.indexOf(k) === -1) return;
    if (SENSITIVE_FIELDS.indexOf(k) !== -1 && !canViewSensitiveOf_(s, bp)) return;
    let nv = typeof updatedObj[k] === 'object' ? JSON.stringify(updatedObj[k]) : normText_(updatedObj[k]);
    if (MOBILE_TEXT_COLS.indexOf(k) !== -1) nv = normalizeMobile_(nv);
    let ov = normText_(current[k] || '');
    if (MOBILE_TEXT_COLS.indexOf(k) !== -1) ov = normalizeMobile_(ov);
    if (nv !== ov) {
      before[k] = ov;
      after[k] = nv;
      patch[k] = nv;
    }
  });

  if (current.Perm_District !== DEFAULT_DISTRICT) patch.Perm_District = DEFAULT_DISTRICT;
  if (current.Perm_Thana !== DEFAULT_THANA) patch.Perm_Thana = DEFAULT_THANA;

  if (patch.DOB) {
    patch.Retirement_Date = calcRetirementDate_(patch.DOB);
  }

  if (updatedObj && updatedObj.photoBase64 && s.role === 'super_admin') {
    if (current.Photo_File_ID) {
      try { DriveApp.getFileById(current.Photo_File_ID).setTrashed(true); } catch (e) {}
    }
    const newPhotoId = saveDriveMediaFile_(DRIVE_FOLDERS.PHOTOS, bp, updatedObj.photoBase64, updatedObj.photoMime || 'image/jpeg');
    patch.Photo_File_ID = newPhotoId;
    before.Photo_Updated = 'পূর্বের ছবি';
    after.Photo_Updated = 'নতুন ছবি আপলোড ও প্রতিস্থাপিত';
  }

  if (Object.keys(after).length === 0) {
    return { success: false, message: 'কোনো পরিবর্তন পাওয়া যায়নি।' };
  }

  const nextStatus = patch.Account_Status || current.Account_Status;
  if (!inRetired && nextStatus === 'অবসরপ্রাপ্ত') {
    const retObj = Object.assign({}, current, patch, {
      Account_Status: 'অবসরপ্রাপ্ত',
      Retired_Date: patch.Retirement_Date || current.Retirement_Date || (current.DOB ? calcRetirementDate_(current.DOB) : now.slice(0, 10)),
      Retired_Order_No: normText_(reason || 'অ্যাডমিন সম্পাদনা'),
      Retired_Remarks: 'স্ট্যাটাস পরিবর্তনের মাধ্যমে অবসরপ্রাপ্ত তালিকায় স্থানান্তর',
      Retired_By: s.bp,
      Recorded_At: now
    });
    appendObjectRow_(SHEETS.RETIRED, RETIRED_HEADERS, retObj);
    deleteRowByKey_(SHEETS.MEMBERS, MEMBER_HEADERS, 'BP_Number', current.BP_Number);
  } else if (inRetired && nextStatus === 'চাকুরীরত') {
    const restored = Object.assign({}, current, patch, { Account_Status: 'চাকুরীরত' });
    appendObjectRow_(SHEETS.MEMBERS, MEMBER_HEADERS, restored);
    deleteRowByKey_(SHEETS.RETIRED, RETIRED_HEADERS, 'BP_Number', current.BP_Number);
  } else if (inRetired) {
    updateRowByKey_(SHEETS.RETIRED, RETIRED_HEADERS, 'BP_Number', bp, patch);
  } else {
    updateRowByKey_(SHEETS.MEMBERS, MEMBER_HEADERS, 'BP_Number', bp, patch);
  }

  if (after.Name_BN) {
    updateRowByKey_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, 'BP_Number', bp, {
      Name_BN: after.Name_BN, Updated_At: now
    });
  }

  if (after.Main_Unit || after.Unit || after.Sub_Unit) {
    appendObjectRow_(SHEETS.POSTING_HISTORY, POSTING_HISTORY_HEADERS, {
      History_ID: 'POST-' + Date.now(),
      BP_Number: bp,
      From_Main_Unit: current.Main_Unit || '',
      From_Unit: current.Unit || '',
      From_Sub_Unit: current.Sub_Unit || '',
      To_Main_Unit: after.Main_Unit || current.Main_Unit || '',
      To_Unit: after.Unit || current.Unit || '',
      To_Sub_Unit: after.Sub_Unit !== undefined ? after.Sub_Unit : (current.Sub_Unit || ''),
      Posting_Rank: after.Rank || current.Rank || '',
      Order_No: normText_(reason || 'অ্যাডমিন আপডেট'),
      Effective_Date: after.Unit_Join_Date || now.slice(0, 10),
      Leave_Date: '',
      Approved_By: s.bp,
      Recorded_At: now
    });
  }

  bumpCacheVersion_();
  logEditHistory_(s.bp, bp, Object.keys(after), before, after, reason || 'Admin Direct Edit');
  logActivity_(s.bp, s.role, 'ADMIN_EDIT_MEMBER', bp, 'সদস্যের তথ্য সম্পাদনা: ' + Object.keys(after).join(', '));
  return {
    success: true,
    message: (!inRetired && nextStatus === 'অবসরপ্রাপ্ত')
      ? 'তথ্য হালনাগাদ হয়েছে এবং সদস্যকে অবসরপ্রাপ্ত তালিকায় স্থানান্তর করা হয়েছে।'
      : 'সদস্যের তথ্য হালনাগাদ হয়েছে।'
  };
}
