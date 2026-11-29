/**
 * ═══════════════════════════════════════════════════════════════════════
 * File: unit_address_service.gs
 * 3-Tier Workplace Management (Main Unit, Unit, Sub-Unit) + Excel Bulk Import
 * Address Master (Default Patuakhali / Dumki, Auto-Suggest & Duplicate Prevention)
 * ═══════════════════════════════════════════════════════════════════════
 */

function getUnitsAndAddressOptions() {
  const units = sheetToObjectsCached_(SHEETS.UNITS_MASTER).filter(function (u) {
    return u.Is_Active !== 'FALSE';
  });
  const addresses = sheetToObjectsCached_(SHEETS.ADDRESS_MASTER);

  const mainUnitMap = {};
  units.forEach(function (u) {
    if (!mainUnitMap[u.Main_Unit]) mainUnitMap[u.Main_Unit] = [];
    if (mainUnitMap[u.Main_Unit].indexOf(u.Unit_Name) === -1) {
      mainUnitMap[u.Main_Unit].push(u.Unit_Name);
    }
  });

  const divisions = [];
  const districts = [];
  const thanas = [];
  const unions = [];
  const villages = [];
  const wards = [];

  addresses.forEach(function (a) {
    if (a.Division && divisions.indexOf(a.Division) === -1) divisions.push(a.Division);
    if (a.District && districts.indexOf(a.District) === -1) districts.push(a.District);
    if (a.Upazila_Thana && thanas.indexOf(a.Upazila_Thana) === -1) thanas.push(a.Upazila_Thana);
    if (a.Union && unions.indexOf(a.Union) === -1) unions.push(a.Union);
    if (a.Village && villages.indexOf(a.Village) === -1) villages.push(a.Village);
    if (a.Ward_No && wards.indexOf(a.Ward_No) === -1) wards.push(a.Ward_No);
  });

  return {
    success: true,
    mainUnits: Object.keys(mainUnitMap),
    unitsByMainUnit: mainUnitMap,
    unitRows: units,
    addressRows: addresses,
    addressOptions: {
      divisions: divisions.length ? divisions : [DEFAULT_DIVISION],
      districts: districts.length ? districts : [DEFAULT_DISTRICT],
      thanas: thanas.length ? thanas : [DEFAULT_THANA],
      unions: unions,
      villages: villages,
      wards: wards
    }
  };
}

function addUnitEntry(token, mainUnit, unitName) {
  const s = requirePermission_(token, 'MANAGE_UNITS');
  const mu = normText_(mainUnit);
  const un = normText_(unitName);
  if (!mu || !un) return { success: false, message: 'Main Unit এবং Unit উভয় নাম লিখুন।' };

  const key = normKey_(mu + '|' + un);
  const existing = sheetToObjects_(SHEETS.UNITS_MASTER);
  if (existing.some(function (u) { return u.Normalized_Key === key; })) {
    return { success: false, message: 'এই Main Unit ও Unit ইতোমধ্যে তালিকায় রয়েছে।' };
  }

  appendObjectRow_(SHEETS.UNITS_MASTER, UNITS_MASTER_HEADERS, {
    Unit_ID: 'UNIT-' + Date.now(),
    Main_Unit: mu,
    Unit_Name: un,
    Normalized_Key: key,
    Is_Active: 'TRUE',
    Created_By: s.bp,
    Created_At: nowIso_()
  });

  bumpCacheVersion_();
  logActivity_(s.bp, s.role, 'UNIT_ADDED', '', mu + ' → ' + un);
  return { success: true, message: 'নতুন ইউনিট সফলভাবে যুক্ত হয়েছে।' };
}

/**
 * Excel থেকে কপি-পেস্ট বা CSV ফরম্যাটে Main Unit ও Unit একসাথে ইমপোর্ট (ডুপ্লিকেট ছাড়া)
 * ফরম্যাট: প্রতি লাইনে "Main Unit, Unit" অথবা ট্যাব-সেপারেটেড
 */
function bulkImportUnitsFromText(token, rawText) {
  const s = requirePermission_(token, 'MANAGE_UNITS');
  const lines = String(rawText || '').split(/\r?\n/);
  const existing = sheetToObjects_(SHEETS.UNITS_MASTER);
  const seen = {};
  existing.forEach(function (u) { seen[u.Normalized_Key] = true; });

  let added = 0, skipped = 0;
  const now = nowIso_();

  lines.forEach(function (line, idx) {
    const clean = line.trim();
    if (!clean) return;
    const parts = clean.indexOf('\t') !== -1 ? clean.split('\t') : clean.split(',');
    if (parts.length < 2) { skipped++; return; }
    const mu = normText_(parts[0]);
    const un = normText_(parts.slice(1).join(', '));
    if (!mu || !un || (idx === 0 && /main.?unit/i.test(mu))) return;

    const key = normKey_(mu + '|' + un);
    if (seen[key]) { skipped++; return; }
    seen[key] = true;

    appendObjectRow_(SHEETS.UNITS_MASTER, UNITS_MASTER_HEADERS, {
      Unit_ID: 'UNIT-' + (Date.now() + idx),
      Main_Unit: mu,
      Unit_Name: un,
      Normalized_Key: key,
      Is_Active: 'TRUE',
      Created_By: s.bp,
      Created_At: now
    });
    added++;
  });

  bumpCacheVersion_();
  logActivity_(s.bp, s.role, 'UNIT_BULK_IMPORT', '', 'যোগ হয়েছে: ' + added + ', ডুপ্লিকেট/বাদ: ' + skipped);
  return {
    success: true,
    message: 'ইমপোর্ট সম্পন্ন! নতুন যুক্ত: ' + toBanglaNumber_(added) + 'টি, ডুপ্লিকেট/বাদ: ' + toBanglaNumber_(skipped) + 'টি।'
  };
}

function saveAddressIfNew_(addr) {
  const div = normText_(addr.division || DEFAULT_DIVISION);
  const dist = normText_(addr.district || '');
  const th = normText_(addr.thana || '');
  const un = normText_(addr.union || '');
  const vil = normText_(addr.village || '');
  const ward = normText_(addr.ward || '');
  if (!dist && !th && !un && !vil) return false;

  const key = normKey_([div, dist, th, un, vil, ward].join('|'));
  const existing = sheetToObjects_(SHEETS.ADDRESS_MASTER);
  if (existing.some(function (a) { return a.Normalized_Key === key; })) {
    return false;
  }

  appendObjectRow_(SHEETS.ADDRESS_MASTER, ADDRESS_MASTER_HEADERS, {
    Address_ID: 'ADDR-' + Date.now() + Math.floor(Math.random() * 100),
    Division: div,
    District: dist,
    Upazila_Thana: th,
    Union: un,
    Village: vil,
    Ward_No: ward,
    Post_Office: normText_(addr.postOffice || ''),
    Post_Code: normText_(addr.postCode || ''),
    Normalized_Key: key,
    Created_At: nowIso_()
  });
  bumpCacheVersion_();
  return true;
}

function addAddressEntryByAdmin(token, addr) {
  const s = requirePermission_(token, 'MANAGE_ADDRESSES');
  const added = saveAddressIfNew_(addr);
  if (!added) {
    return { success: false, message: 'এই ঠিকানা ইতোমধ্যে ডাটাবেজে রয়েছে অথবা তথ্য অসম্পূর্ণ।' };
  }
  logActivity_(s.bp, s.role, 'ADDRESS_ADDED', '', [addr.district, addr.thana, addr.union, addr.village].filter(Boolean).join(', '));
  return { success: true, message: 'ঠিকানা সফলভাবে সংরক্ষিত হয়েছে।' };
}
