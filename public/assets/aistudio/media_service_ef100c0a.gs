/**
 * ═══════════════════════════════════════════════════════════════════════
 * File: media_service.gs
 * Private Drive Folders (Photos & Signatures), BP-Named Files,
 * One-Time Member Photo Upload Lock, Super Admin Media Management,
 * Authenticated Base64 Proxy (No Public Sharing Links!)
 * ═══════════════════════════════════════════════════════════════════════
 */

function getOrCreatePrivateFolder_(folderName) {
  const folders = DriveApp.getFoldersByName(folderName);
  if (folders.hasNext()) {
    return folders.next();
  }
  const folder = DriveApp.createFolder(folderName);
  // ব্যক্তিগত রাখুন — কোনো পাবলিক শেয়ারিং সেট করা হবে না
  return folder;
}

function trashOldBaseMediaFiles_(folder, baseName) {
  ['.jpg', '.jpeg', '.png'].forEach(function (ext) {
    const existing = folder.getFilesByName(baseName + ext);
    while (existing.hasNext()) {
      existing.next().setTrashed(true);
    }
  });
}

function saveDriveMediaFile_(folderName, baseName, base64Data, mimeType) {
  const folder = getOrCreatePrivateFolder_(folderName);
  const cleanB64 = String(base64Data).replace(/^data:[^;]+;base64,/, '');
  const bytes = Utilities.base64Decode(cleanB64);
  const ext = String(mimeType || 'image/jpeg').indexOf('png') !== -1 ? '.png' : '.jpg';
  const fileName = baseName + ext;

  // একই নামের পুরোনো (.jpg/.png) ফাইল ট্র্যাশে পাঠানো যাতে ডুপ্লিকেট বা পুরোনো ছবি না থাকে
  trashOldBaseMediaFiles_(folder, baseName);

  const blob = Utilities.newBlob(bytes, mimeType || 'image/jpeg', fileName);
  const file = folder.createFile(blob);
  return file.getId();
}

function renameOrKeepDrivePhoto_(fileId, targetName) {
  try {
    const file = DriveApp.getFileById(fileId);
    const folder = getOrCreatePrivateFolder_(DRIVE_FOLDERS.PHOTOS);
    const existing = folder.getFilesByName(targetName);
    while (existing.hasNext()) {
      const f = existing.next();
      if (f.getId() !== fileId) f.setTrashed(true);
    }
    file.setName(targetName);
    return file.getId();
  } catch (e) {
    return fileId;
  }
}

function readDriveDataUrlSafe_(fileId) {
  if (!fileId) return '';
  try {
    const file = DriveApp.getFileById(fileId);
    const blob = file.getBlob();
    const mime = blob.getContentType() || 'image/jpeg';
    return 'data:' + mime + ';base64,' + Utilities.base64Encode(blob.getBytes());
  } catch (e) {
    return '';
  }
}

/**
 * সদস্য নিজের ছবি শুধুমাত্র একবার আপলোড করতে পারবেন।
 * এরপর পরিবর্তন/পুনঃআপলোড শুধু সুপার এডমিন করতে পারবেন।
 */
function uploadOwnPhotoOnce(token, base64Data, mimeType) {
  const s = requireSession_(token);
  if (!base64Data) return { success: false, message: 'ছবির ডেটা পাওয়া যায়নি।' };

  const members = sheetToObjects_(SHEETS.MEMBERS);
  const m = members.find(function (x) { return normalizeBp_(x.BP_Number) === s.bp; });
  if (!m) return { success: false, message: 'সদস্য প্রোফাইল পাওয়া যায়নি।' };

  if (m.Photo_Uploaded_By_Member === 'TRUE' && m.Photo_File_ID) {
    return {
      success: false,
      message: 'আপনি ইতোমধ্যে একবার ছবি আপলোড করেছেন। ছবি পরিবর্তন করতে চাইলে সুপার এডমিনের সাথে যোগাযোগ করুন।'
    };
  }

  const fileId = saveDriveMediaFile_(DRIVE_FOLDERS.PHOTOS, s.bp, base64Data, mimeType || 'image/jpeg');
  updateRowByKey_(SHEETS.MEMBERS, MEMBER_HEADERS, 'BP_Number', s.bp, {
    Photo_File_ID: fileId,
    Photo_Uploaded_By_Member: 'TRUE',
    Updated_At: nowIso_()
  });

  bumpCacheVersion_();
  logActivity_(s.bp, s.role, 'MEMBER_PHOTO_UPLOAD', s.bp, 'সদস্য প্রথমবারের মতো নিজের ছবি আপলোড করেছেন');
  return {
    success: true,
    photoDataUrl: readDriveDataUrlSafe_(fileId),
    message: 'ছবি সফলভাবে আপলোড হয়েছে। নিরাপত্তার স্বার্থে ভবিষ্যতে ছবি পরিবর্তন শুধু সুপার এডমিন করতে পারবেন।'
  };
}

/**
 * সুপার এডমিন যেকোনো সদস্যের ছবি বা স্বাক্ষর আপলোড / পরিবর্তন / মুছতে পারবেন
 */
function superAdminManageMedia(token, targetBpInput, kind, action, base64Data, mimeType) {
  const s = requireRole_(token, ['super_admin']);
  const bp = normalizeBp_(targetBpInput);
  let targetSheet = SHEETS.MEMBERS;
  let targetHeaders = MEMBER_HEADERS;
  let m = sheetToObjects_(SHEETS.MEMBERS).find(function (x) { return normalizeBp_(x.BP_Number) === bp; });
  if (!m) {
    m = sheetToObjects_(SHEETS.RETIRED).find(function (x) { return normalizeBp_(x.BP_Number) === bp; });
    if (m) {
      targetSheet = SHEETS.RETIRED;
      targetHeaders = RETIRED_HEADERS;
    }
  }
  if (!m) return { success: false, message: 'সদস্য পাওয়া যায়নি।' };

  const isSig = kind === 'signature';
  const fieldId = isSig ? 'Signature_File_ID' : 'Photo_File_ID';
  const folder = isSig ? DRIVE_FOLDERS.SIGNATURES : DRIVE_FOLDERS.PHOTOS;

  if (action === 'delete') {
    if (m[fieldId]) {
      try { DriveApp.getFileById(m[fieldId]).setTrashed(true); } catch (e) {}
    }
    const patch = { Updated_At: nowIso_() };
    patch[fieldId] = '';
    if (!isSig) patch.Photo_Uploaded_By_Member = 'FALSE';
    updateRowByKey_(targetSheet, targetHeaders, 'BP_Number', bp, patch);
    bumpCacheVersion_();
    logActivity_(s.bp, s.role, 'SUPERADMIN_MEDIA_DELETE', bp, (isSig ? 'স্বাক্ষর' : 'ছবি') + ' মুছে ফেলা হয়েছে');
    return { success: true, message: 'ফাইল মুছে ফেলা হয়েছে।' };
  }

  if (!base64Data) return { success: false, message: 'ফাইল নির্বাচন করুন।' };
  if (m[fieldId]) {
    try { DriveApp.getFileById(m[fieldId]).setTrashed(true); } catch (e) {}
  }

  const newId = saveDriveMediaFile_(folder, bp + (isSig ? '_SIGN' : ''), base64Data, mimeType || 'image/jpeg');
  const patch = { Updated_At: nowIso_() };
  patch[fieldId] = newId;
  updateRowByKey_(targetSheet, targetHeaders, 'BP_Number', bp, patch);
  bumpCacheVersion_();

  logActivity_(s.bp, s.role, 'SUPERADMIN_MEDIA_UPLOAD', bp, 'সুপার এডমিন ' + (isSig ? 'স্বাক্ষর' : 'ছবি') + ' আপলোড/পরিবর্তন করেছেন');
  return {
    success: true,
    dataUrl: readDriveDataUrlSafe_(newId),
    message: (isSig ? 'স্বাক্ষর' : 'ছবি') + ' সফলভাবে সংরক্ষিত ও পূর্বের ছবি প্রতিস্থাপিত হয়েছে।'
  };
}

function getAuthenticatedMemberPhoto(token, targetBpInput) {
  requireSession_(token);
  const bp = normalizeBp_(targetBpInput);
  let m = sheetToObjectsCached_(SHEETS.MEMBERS).find(function (x) { return normalizeBp_(x.BP_Number) === bp; });
  if (!m) {
    m = sheetToObjectsCached_(SHEETS.RETIRED).find(function (x) { return normalizeBp_(x.BP_Number) === bp; });
  }
  if (!m || !m.Photo_File_ID) return { success: true, dataUrl: '' };
  return { success: true, dataUrl: readDriveDataUrlSafe_(m.Photo_File_ID) };
}
