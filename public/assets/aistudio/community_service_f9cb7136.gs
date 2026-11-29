/**
 * ═══════════════════════════════════════════════════════════════════════
 * File: community_service.gs
 * News Ticker, Welcome Popup, Birthday List, Message Center & Polls
 * ═══════════════════════════════════════════════════════════════════════
 */

function getNewsTickerItems() {
  const rows = sheetToObjects_(SHEETS.NEWS).filter(function (n) { return n.Is_Active !== 'FALSE'; });
  return { success: true, items: rows };
}

function saveNewsTickerItem(token, item) {
  const s = requirePermission_(token, 'MANAGE_NEWS');
  const title = normText_(item.title);
  const body = normText_(item.body || '');
  if (!title) return { success: false, message: 'সংবাদের শিরোনাম লিখুন।' };

  if (item.newsId) {
    updateRowByKey_(SHEETS.NEWS, NEWS_HEADERS, 'News_ID', item.newsId, {
      Title: title,
      Body: body,
      Priority: item.priority || 'normal',
      Is_Active: item.isActive === false ? 'FALSE' : 'TRUE'
    });
    bumpCacheVersion_();
    logActivity_(s.bp, s.role, 'NEWS_UPDATED', '', title);
    return { success: true, message: 'নিউজ আপডেট হয়েছে।' };
  }

  appendObjectRow_(SHEETS.NEWS, NEWS_HEADERS, {
    News_ID: 'NEWS-' + Date.now(),
    Title: title,
    Body: body,
    Priority: item.priority || 'normal',
    Is_Active: 'TRUE',
    Created_By: s.bp,
    Created_At: nowIso_()
  });
  bumpCacheVersion_();
  logActivity_(s.bp, s.role, 'NEWS_CREATED', '', title);
  return { success: true, message: 'নতুন নোটিশ/নিউজ প্রকাশ হয়েছে।' };
}

function getWelcomePopupData(token) {
  const s = requireSession_(token);
  const members = sheetToObjectsCached_(SHEETS.MEMBERS);
  const m = members.find(function (x) { return normalizeBp_(x.BP_Number) === s.bp; }) || {};
  const today = Utilities.formatDate(new Date(), 'Asia/Dhaka', 'MM-dd');
  const isBirthday = m.DOB && String(m.DOB).slice(5, 10) === today;

  return {
    success: true,
    bpNumber: s.bp,
    nameBn: m.Name_BN || s.name,
    rank: m.Rank || '',
    unit: [m.Main_Unit, m.Unit, m.Sub_Unit].filter(Boolean).join(' • '),
    joinDate: m.Unit_Join_Date || '',
    isBirthday: Boolean(isBirthday),
    photoDataUrl: m.Photo_File_ID ? readDriveDataUrlSafe_(m.Photo_File_ID) : ''
  };
}

/**
 * জন্মদিন তালিকা — শুধুমাত্র দিন/মাস দেখানো হয়, জন্মসাল বা NID লুকানো থাকে
 */
function getBirthdayCalendar(token, monthZeroBased) {
  requireSession_(token);
  const members = sheetToObjects_(SHEETS.MEMBERS);
  const now = new Date();
  const targetMonth = monthZeroBased !== undefined && monthZeroBased !== null ? Number(monthZeroBased) : now.getMonth();
  const todayMd = Utilities.formatDate(now, 'Asia/Dhaka', 'MM-dd');

  const todayList = [];
  const monthList = [];

  members.forEach(function (m) {
    if (!m.DOB || String(m.DOB).length < 10) return;
    const parts = String(m.DOB).split('-');
    if (parts.length < 3) return;
    const mm = Number(parts[1]) - 1;
    const dd = Number(parts[2]);
    const entry = {
      bpNumber: m.BP_Number,
      nameBn: m.Name_BN,
      rank: m.Rank,
      unit: m.Unit,
      mobile: normalizeMobile_(m.Mobile),
      day: dd,
      month: mm + 1
    };
    if (String(m.DOB).slice(5, 10) === todayMd) todayList.push(entry);
    if (mm === targetMonth) monthList.push(entry);
  });

  monthList.sort(function (a, b) { return a.day - b.day; });
  return { success: true, today: todayList, monthList: monthList, groupUrl: WHATSAPP_GROUP_URL };
}

function getMessageCenterData(token) {
  const s = requireSession_(token);
  const msgs = sheetToObjects_(SHEETS.MESSAGES).filter(function (m) {
    if (m.Channel === 'public') return true;
    if (m.Channel === 'admin' && (s.role === 'admin' || s.role === 'super_admin')) return true;
    return normalizeBp_(m.Sender_BP) === s.bp || normalizeBp_(m.Target_BP) === s.bp || normalizeBp_(m.Mention_BP) === s.bp;
  }).slice(-100);

  const polls = sheetToObjects_(SHEETS.POLLS).filter(function (p) { return p.Is_Active !== 'FALSE'; });
  const votes = sheetToObjects_(SHEETS.VOTES);

  const pollCards = polls.map(function (p) {
    const opts = safeJsonParse_(p.Options_JSON, []);
    const pVotes = votes.filter(function (v) { return v.Poll_ID === p.Poll_ID; });
    const myVote = pVotes.find(function (v) { return normalizeBp_(v.Voter_BP) === s.bp; });
    const counts = opts.map(function (_, idx) {
      return pVotes.filter(function (v) { return Number(v.Option_Index) === idx; }).length;
    });
    return {
      pollId: p.Poll_ID,
      question: p.Question,
      options: opts,
      counts: counts,
      totalVotes: pVotes.length,
      myOption: myVote ? Number(myVote.Option_Index) : -1,
      createdAt: p.Created_At
    };
  });

  return { success: true, messages: msgs, polls: pollCards };
}

function postCenterMessage(token, payload) {
  const s = requireSession_(token);
  const text = normText_(payload.text);
  if (!text) return { success: false, message: 'বার্তা লিখুন।' };

  const members = sheetToObjects_(SHEETS.MEMBERS);
  const me = members.find(function (x) { return normalizeBp_(x.BP_Number) === s.bp; }) || {};

  let imgId = '';
  if (payload.imageBase64) {
    imgId = saveDriveMediaFile_(DRIVE_FOLDERS.PHOTOS, 'MSG_' + Date.now(), payload.imageBase64, 'image/jpeg');
  }

  appendObjectRow_(SHEETS.MESSAGES, MESSAGES_HEADERS, {
    Msg_ID: 'MSG-' + Date.now(),
    Channel: payload.channel || 'public',
    Sender_BP: s.bp,
    Sender_Name: me.Name_BN || s.name,
    Sender_Rank: me.Rank || s.role,
    Target_BP: normalizeBp_(payload.targetBp || ''),
    Mention_BP: normalizeBp_(payload.mentionBp || ''),
    Text: text,
    Image_File_ID: imgId,
    Created_At: nowIso_()
  });
  return { success: true, message: 'বার্তা পাঠানো হয়েছে।' };
}

function createCenterPoll(token, question, optionsArr) {
  const s = requireRole_(token, ['super_admin', 'admin']);
  const q = normText_(question);
  const opts = (optionsArr || []).map(normText_).filter(Boolean);
  if (!q || opts.length < 2) return { success: false, message: 'প্রশ্ন এবং কমপক্ষে ২টি অপশন দিন।' };

  appendObjectRow_(SHEETS.POLLS, POLLS_HEADERS, {
    Poll_ID: 'POLL-' + Date.now(),
    Question: q,
    Options_JSON: JSON.stringify(opts),
    Is_Active: 'TRUE',
    Created_By: s.bp,
    Created_At: nowIso_()
  });
  return { success: true, message: 'পোল তৈরি হয়েছে।' };
}

function voteCenterPoll(token, pollId, optionIndex) {
  const s = requireSession_(token);
  const votes = sheetToObjects_(SHEETS.VOTES);
  if (votes.some(function (v) { return v.Poll_ID === pollId && normalizeBp_(v.Voter_BP) === s.bp; })) {
    return { success: false, message: 'আপনি ইতোমধ্যে এই পোলে ভোট দিয়েছেন।' };
  }
  appendObjectRow_(SHEETS.VOTES, VOTES_HEADERS, {
    Vote_ID: 'VOTE-' + Date.now(),
    Poll_ID: pollId,
    Voter_BP: s.bp,
    Option_Index: String(optionIndex),
    Voted_At: nowIso_()
  });
  return { success: true, message: 'ভোট গৃহীত হয়েছে।' };
}
