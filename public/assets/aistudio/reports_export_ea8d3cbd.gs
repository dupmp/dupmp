/**
 * ═══════════════════════════════════════════════════════════════════════
 * File: reports_export.gs
 * Download Manager, Rank-Gender Force Summary Report, Retired Report &
 * Compact Centered Bangladesh Police PIMS Personal Information PDF Generator
 * ═══════════════════════════════════════════════════════════════════════
 */

function getDownloadReportData(token, reportType, filters) {
  const s = requireSession_(token);
  const f = filters || {};

  if (reportType === 'retired_members') {
    const retired = filterMemberList_(sheetToObjectsCached_(SHEETS.RETIRED), f);
    logActivity_(s.bp, s.role, 'EXPORT_RETIRED_REPORT', '', 'অবসরপ্রাপ্ত সদস্য রিপোর্ট (' + retired.length + ' জন)');
    return {
      success: true,
      title: 'অবসরপ্রাপ্ত পুলিশ সদস্য তালিকা',
      headers: ['BP নম্বর', 'নাম', 'পদবী', 'সর্বশেষ কর্মস্থল', 'অবসরের তারিখ', 'আদেশ নং / মন্তব্য', 'মোবাইল', 'রক্তের গ্রুপ'],
      rows: retired.map(function (m) {
        return [
          m.BP_Number, m.Name_BN, m.Rank, [m.Unit, m.Main_Unit].filter(Boolean).join(' / '),
          m.Retired_Date || m.Retirement_Date || '-', m.Retired_Order_No || m.Retired_Remarks || '-',
          normalizeMobile_(m.Mobile), m.Blood_Group || '-'
        ];
      })
    };
  }

  const members = sheetToObjectsCached_(SHEETS.MEMBERS);
  const filtered = filterMemberList_(members, f);

  if (reportType === 'full_sensitive_admin') {
    if (!hasPermission_(s, 'EXPORT_SENSITIVE_REPORTS')) {
      throw new Error('সংবেদনশীল তথ্যসহ পূর্ণাঙ্গ রিপোর্ট ডাউনলোডের অনুমতি আপনার নেই।');
    }
    logActivity_(s.bp, s.role, 'EXPORT_SENSITIVE_REPORT', '', 'পূর্ণাঙ্গ সংবেদনশীল রিপোর্ট (' + filtered.length + ' জন)');
    return {
      success: true,
      title: 'পূর্ণাঙ্গ পুলিশ সদস্য ডাটাবেজ রিপোর্ট (গোপনীয়)',
      headers: ['BP নম্বর', 'নাম', 'পদবী', 'Main Unit', 'Unit', 'Sub-Unit', 'মোবাইল', 'রক্ত', 'চাকুরীর মেয়াদ', 'বর্তমান কর্মকাল', 'NID', 'জন্ম তারিখ', 'স্বাভাবিক অবসর', 'পিতার নাম', 'বর্তমান ঠিকানা', 'স্থায়ী ঠিকানা'],
      rows: filtered.map(function (m) {
        return [
          m.BP_Number, m.Name_BN, m.Rank, m.Main_Unit, m.Unit, m.Sub_Unit, normalizeMobile_(m.Mobile), m.Blood_Group,
          calcDurationObj_(m.Recruitment_Date, '').text,
          calcDurationObj_(m.Unit_Join_Date, '').text,
          m.NID_No, m.DOB, m.DOB ? calcRetirementDate_(m.DOB) : m.Retirement_Date, m.Father_Name,
          [m.Present_Village, m.Present_Union, m.Present_Thana, m.Present_District].filter(Boolean).join(', '),
          [m.Perm_Village, m.Perm_Union, DEFAULT_THANA, DEFAULT_DISTRICT].filter(Boolean).join(', ')
        ];
      })
    };
  }

  if (reportType === 'rank_gender_summary') {
    const map = {};
    POLICE_RANKS.forEach(function (rk) { map[rk] = { total: 0, male: 0, female: 0 }; });
    filtered.forEach(function (m) {
      const r = m.Rank || 'অনির্ধারিত';
      if (!map[r]) map[r] = { total: 0, male: 0, female: 0 };
      map[r].total++;
      if (m.Gender === 'মহিলা' || m.Gender === 'নারী') map[r].female++; else map[r].male++;
    });
    return {
      success: true,
      title: 'পদবী ও লিঙ্গভিত্তিক জনবল পরিসংখ্যান রিপোর্ট',
      headers: ['পদবী', 'মোট', 'পুরুষ', 'নারী'],
      rows: Object.keys(map).filter(function (k) { return map[k].total > 0; }).map(function (k) {
        return [k, map[k].total, map[k].male, map[k].female];
      })
    };
  }

  if (reportType === 'unit_summary') {
    const counts = {};
    filtered.forEach(function (m) {
      const k = (m.Main_Unit || '-') + ' | ' + (m.Unit || '-') + ' | ' + (m.Sub_Unit || 'মূল');
      counts[k] = (counts[k] || 0) + 1;
    });
    return {
      success: true,
      title: 'ইউনিটভিত্তিক সদস্য পরিসংখ্যান রিপোর্ট',
      headers: ['Main Unit', 'Unit', 'Sub-Unit', 'সদস্য সংখ্যা'],
      rows: Object.keys(counts).map(function (k) {
        const p = k.split(' | ');
        return [p[0], p[1], p[2], counts[k]];
      })
    };
  }

  if (reportType === 'blood_group') {
    return {
      success: true,
      title: 'রক্তের গ্রুপ ভিত্তিক জরুরি ডিরেক্টরি',
      headers: ['BP নম্বর', 'নাম', 'পদবী', 'রক্তের গ্রুপ', 'মোবাইল', 'বর্তমান ইউনিট', 'থানা/জেলা'],
      rows: filtered.map(function (m) {
        return [m.BP_Number, m.Name_BN, m.Rank, m.Blood_Group || '-', normalizeMobile_(m.Mobile), m.Unit, (m.Present_Thana || '') + ', ' + (m.Present_District || '')];
      })
    };
  }

  logActivity_(s.bp, s.role, 'EXPORT_DIRECTORY_REPORT', '', 'সাধারণ সদস্য ডিরেক্টরি রিপোর্ট (' + filtered.length + ' জন)');
  return {
    success: true,
    title: APP_TITLE + ' — অনুমোদিত সদস্য তালিকা',
    headers: ['BP নম্বর', 'নাম', 'পদবী', 'Main Unit', 'Unit', 'Sub-Unit', 'মোবাইল', 'রক্তের গ্রুপ', 'চাকুরীর মেয়াদ', 'বর্তমান কর্মকাল', 'বর্তমান ঠিকানা', 'স্থায়ী ঠিকানা'],
    rows: filtered.map(function (m) {
      return [
        m.BP_Number, m.Name_BN, m.Rank, m.Main_Unit, m.Unit, m.Sub_Unit, normalizeMobile_(m.Mobile), m.Blood_Group,
        calcDurationObj_(m.Recruitment_Date, '').text,
        calcDurationObj_(m.Unit_Join_Date, '').text,
        [m.Present_Village, m.Present_Ward ? 'ওয়ার্ড-' + m.Present_Ward : '', m.Present_Union, m.Present_Thana, m.Present_District].filter(Boolean).join(', '),
        [m.Perm_Village, m.Perm_Ward ? 'ওয়ার্ড-' + m.Perm_Ward : '', m.Perm_Union, DEFAULT_THANA, DEFAULT_DISTRICT].filter(Boolean).join(', ')
      ];
    })
  };
}

/**
 * কম্প্যাক্ট ও কেন্দ্রীভূত শিরোনামসহ PIMS ব্যক্তিগত তথ্য বিবরণী A4 PDF তৈরি
 */
function generateMemberProfilePdf(token, targetBpInput) {
  const s = requireSession_(token);
  const bp = normalizeBp_(targetBpInput || s.bp);
  const members = sheetToObjectsCached_(SHEETS.MEMBERS);
  let m = members.find(function (x) { return normalizeBp_(x.BP_Number) === bp; });
  if (!m) {
    m = sheetToObjectsCached_(SHEETS.RETIRED).find(function (x) { return normalizeBp_(x.BP_Number) === bp; });
  }
  if (!m) return { success: false, message: 'সদস্য পাওয়া যায়নি।' };

  const view = sanitizeMemberForViewer_(m, s);
  const photoUrl = m.Photo_File_ID ? readDriveDataUrlSafe_(m.Photo_File_ID) : '';
  const postings = sheetToObjects_(SHEETS.POSTING_HISTORY).filter(function (p) { return normalizeBp_(p.BP_Number) === bp; });

  const esc = function (t) {
    return String(t == null || t === '' ? 'নাই' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  };

  const eduList = safeJsonParse_(view.Education_JSON, []);
  const famList = view.Sensitive_Visible ? safeJsonParse_(view.Family_JSON, []) : [];
  const trnList = safeJsonParse_(view.Training_JSON, []);
  const expList = safeJsonParse_(view.Experience_JSON, []);

  const permAddr = [view.Perm_Village ? 'গ্রামঃ ' + view.Perm_Village : '', view.Perm_Union ? 'ইউনিয়নঃ ' + view.Perm_Union : '', view.Perm_Ward ? 'ওয়ার্ডঃ ' + view.Perm_Ward : '', view.Perm_Thana ? 'থানাঃ ' + view.Perm_Thana : '', view.Perm_District ? 'জেলাঃ ' + view.Perm_District : ''].filter(Boolean).join(', ');
  const presAddr = [view.Present_Village ? 'গ্রামঃ ' + view.Present_Village : '', view.Present_Union ? 'ইউনিয়নঃ ' + view.Present_Union : '', view.Present_Ward ? 'ওয়ার্ডঃ ' + view.Present_Ward : '', view.Present_Thana ? 'থানাঃ ' + view.Present_Thana : '', view.Present_District ? 'জেলাঃ ' + view.Present_District : ''].filter(Boolean).join(', ');

  const pairs = [
    ['নাম (বাংলা)', view.Name_BN],
    ['নাম (ইংরেজী)', view.Name_EN],
    ['পুলিশের আইডি (BP)', view.BP_Number],
    ['বর্তমান র‌্যাংক', view.Rank],
    ['কর্মরত পদ', view.Designation || view.Rank],
    ['ব্রাশ নং', view.Brush_No],
    ['বর্তমান কর্মস্থল', [view.Main_Unit, view.Unit, view.Sub_Unit].filter(Boolean).join(' / ')],
    ['সংযুক্ত ইউনিট', view.Attached_Unit],
    ['কর্মস্থলে যোগদান', view.Unit_Join_Date],
    ['বর্তমান কর্মকাল', view.Unit_Service_Text],
    ['চাকুরীতে যোগদান', view.Recruitment_Date],
    ['চাকুরীর মোট মেয়াদ', view.Total_Service_Text],
    ['যোগদানের পদবী', view.Joining_Rank || view.Rank],
    ['পদোন্নতির তারিখ', view.Promotion_Date],
    ['বিসিএস ব্যাচ', view.BCS_Batch],
    ['বর্তমান অবস্থা', view.Account_Status || 'চাকুরীরত'],
    ['রক্তের গ্রুপ', view.Blood_Group],
    ['লিঙ্গ', view.Gender],
    ['মোবাইল নম্বর', view.Mobile],
    ['মোবাইল (সরকারী)', view.Official_Mobile],
    ['নিজ জেলা', view.Home_District],
    ['দায়িত্ব / মন্তব্য', view.Duty_Comment]
  ];
  if (view.Sensitive_Visible) {
    pairs.push(
      ['পিতার নাম', view.Father_Name],
      ['মাতার নাম', view.Mother_Name],
      ['স্পাউসের নাম', view.Spouse_Name],
      ['স্পাউসের জেলা', view.Spouse_District],
      ['NID নং', view.NID_No],
      ['জন্ম তারিখ', view.DOB],
      ['স্বাভাবিক অবসর', view.Retirement_Date],
      ['বৈবাহিক অবস্থা', view.Marital_Status],
      ['উচ্চতা / ওজন', [view.Height, view.Weight].filter(Boolean).join(' / ')],
      ['ধর্ম', view.Religion],
      ['জরুরি যোগাযোগ', view.Emergency_Contact],
      ['ই-মেইল (ব্যক্তিগত)', view.Personal_Email]
    );
  }

  let kvRowsHtml = '';
  for (let i = 0; i < pairs.length; i += 2) {
    const a = pairs[i];
    const b = pairs[i + 1];
    kvRowsHtml += '<tr>' +
      '<td class="lbl">' + esc(a[0]) + '</td><td class="val">' + esc(a[1]) + '</td>' +
      (b ? '<td class="lbl">' + esc(b[0]) + '</td><td class="val">' + esc(b[1]) + '</td>' : '<td class="lbl"></td><td class="val"></td>') +
      '</tr>';
  }
  kvRowsHtml += '<tr><td class="lbl">স্থায়ী ঠিকানা</td><td class="val" colspan="3">' + esc(permAddr) + '</td></tr>';
  kvRowsHtml += '<tr><td class="lbl">বর্তমান ঠিকানা</td><td class="val" colspan="3">' + esc(presAddr) + '</td></tr>';

  const eduTable = eduList.length
    ? '<div class="sec">শিক্ষাগত যোগ্যতা</div><table class="grid"><thead><tr><th>ডিগ্রী</th><th>বিষয়</th><th>প্রতিষ্ঠান</th><th>বোর্ড</th><th>সন</th></tr></thead><tbody>' +
      eduList.map(function (e) { return '<tr><td>' + esc(e.degree) + '</td><td>' + esc(e.subject) + '</td><td>' + esc(e.institute) + '</td><td>' + esc(e.board) + '</td><td>' + esc(e.year) + '</td></tr>'; }).join('') +
      '</tbody></table>' : '';

  const famTable = (view.Sensitive_Visible && famList.length)
    ? '<div class="sec">পারিবারিক তথ্য</div><table class="grid"><thead><tr><th>সম্পর্ক</th><th>নাম</th><th>NID</th><th>পেশা</th><th>রক্ত</th><th>মোবাইল</th></tr></thead><tbody>' +
      famList.map(function (f) { return '<tr><td>' + esc(f.relation) + '</td><td>' + esc(f.name) + '</td><td>' + esc(f.nid) + '</td><td>' + esc(f.occupation) + '</td><td>' + esc(f.blood) + '</td><td>' + esc(f.mobile) + '</td></tr>'; }).join('') +
      '</tbody></table>' : '';

  const postTable = '<div class="sec">পূর্ববর্তী ও বর্তমান কর্মস্থল সমূহ</div><table class="grid"><thead><tr><th>কর্মস্থল</th><th>পদবী</th><th>আদেশ/কারণ</th><th>যোগদান</th><th>প্রস্থান</th><th>কর্মকাল</th></tr></thead><tbody>' +
    (postings.length ? postings.map(function (p) {
      const dur = calcDurationObj_(p.Effective_Date, p.Leave_Date || '');
      return '<tr><td>' + esc([p.To_Main_Unit, p.To_Unit, p.To_Sub_Unit].filter(Boolean).join(' / ')) + '</td><td>' + esc(p.Posting_Rank) + '</td><td>' + esc(p.Order_No) + '</td><td>' + esc(p.Effective_Date) + '</td><td>' + esc(p.Leave_Date || 'বর্তমান') + '</td><td>' + esc(dur.text) + '</td></tr>';
    }).join('') : '<tr><td colspan="6" style="text-align:center">তথ্য নেই</td></tr>') + '</tbody></table>';

  const trnTable = trnList.length
    ? '<div class="sec">প্রশিক্ষণ</div><table class="grid"><thead><tr><th>ধরন</th><th>নাম</th><th>প্রতিষ্ঠান</th><th>শুরু</th><th>শেষ</th></tr></thead><tbody>' +
      trnList.map(function (t) { return '<tr><td>' + esc(t.type) + '</td><td>' + esc(t.name) + '</td><td>' + esc(t.institute) + '</td><td>' + esc(t.start) + '</td><td>' + esc(t.end) + '</td></tr>'; }).join('') +
      '</tbody></table>' : '';

  const expTable = expList.length
    ? '<div class="sec">অভিজ্ঞতা</div><table class="grid"><thead><tr><th>বিষয়</th><th>প্রতিষ্ঠান</th><th>যোগদান</th><th>প্রস্থান</th><th>দেশ</th></tr></thead><tbody>' +
      expList.map(function (x) { return '<tr><td>' + esc(x.subject) + '</td><td>' + esc(x.institute) + '</td><td>' + esc(x.start) + '</td><td>' + esc(x.end) + '</td><td>' + esc(x.country || 'বাংলাদেশ') + '</td></tr>'; }).join('') +
      '</tbody></table>' : '';

  const html = '<!doctype html><html lang="bn"><head><meta charset="utf-8"><style>' +
    '@page{size:A4;margin:10mm;}' +
    'body{font-family:Arial,sans-serif;color:#111827;margin:0;padding:8px 10px;font-size:10px;line-height:1.3;}' +
    'table.hdr{width:100%;border-collapse:collapse;border-bottom:2px solid #0f172a;margin-bottom:8px;}' +
    'table.hdr td{vertical-align:middle;padding-bottom:6px;}' +
    '.logo{width:54px;height:54px;border-radius:50%;object-fit:cover;border:1.5px solid #1e3a8a;}' +
    '.photo{width:68px;height:80px;object-fit:cover;border:1px solid #475569;border-radius:4px;}' +
    '.title{text-align:center;padding:0 8px;}.title h1{margin:0;font-size:14px;color:#0f172a;}.title h2{margin:2px 0 0;font-size:10.5px;font-weight:bold;color:#1e3a8a;}' +
    'table.kv{width:100%;border-collapse:collapse;margin-bottom:6px;}table.kv td{border:1px solid #cbd5e1;padding:3px 5px;vertical-align:top;}' +
    'table.kv td.lbl{width:19%;font-weight:bold;background:#f8fafc;color:#1e293b;}table.kv td.val{width:31%;color:#0f172a;}' +
    '.sec{background:#e2e8f0;font-weight:bold;padding:3px 6px;margin:7px 0 4px;border:1px solid #94a3b8;text-align:center;font-size:10.5px;}' +
    'table.grid{width:100%;border-collapse:collapse;margin-bottom:6px;font-size:9.5px;}table.grid th,table.grid td{border:1px solid #64748b;padding:2.5px 4px;text-align:left;}table.grid th{background:#f1f5f9;}' +
    '.ft{margin-top:8px;border-top:1px solid #94a3b8;padding-top:4px;font-size:8.5px;color:#475569;display:flex;justify-content:space-between;}' +
    '</style></head><body>' +
    '<table class="hdr"><tr>' +
    '<td style="width:66px;text-align:left;"><img class="logo" src="' + BRAND_LOGO_DATA_URL + '"/></td>' +
    '<td class="title"><h1>ব্যক্তিগত তথ্য বিবরণী (PIMS)</h1><h2>' + esc(APP_TITLE) + '</h2></td>' +
    '<td style="width:74px;text-align:right;">' + (photoUrl ? '<img class="photo" src="' + photoUrl + '"/>' : '<div class="photo" style="line-height:80px;text-align:center;color:#94a3b8;font-size:9px;">ছবি নেই</div>') + '</td>' +
    '</tr></table>' +
    '<table class="kv">' + kvRowsHtml + '</table>' +
    eduTable + famTable + postTable + trnTable + expTable +
    '<div class="ft"><span>' + esc(APP_TITLE) + '</span><span>প্রিন্ট তারিখ: ' + esc(nowIso_()) + '</span></div>' +
    '</body></html>';

  const blob = Utilities.newBlob(html, 'text/html', bp + '.html').getAs('application/pdf');
  blob.setName('Police_PIMS_' + bp + '.pdf');
  logActivity_(s.bp, s.role, 'PDF_PROFILE_EXPORT', bp, 'PIMS প্রোফাইল PDF ডাউনলোড');
  return {
    success: true,
    fileName: 'Police_PIMS_' + bp + '.pdf',
    base64: Utilities.base64Encode(blob.getBytes())
  };
}
