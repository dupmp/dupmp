import type { GasFileEntry } from './gsBackendFiles';

const ADMIN_POPUP_HTML = `<style>
  #admin-content-area.pm-pop {
    position: fixed; inset: 0; z-index: 950; margin: 0 !important; overflow-y: auto; overflow-x: hidden;
    padding: 70px 14px 48px; background: rgba(3, 7, 18, .78);
    backdrop-filter: blur(12px) saturate(120%); -webkit-backdrop-filter: blur(12px) saturate(120%);
  }
  #admin-content-area.pm-pop > * {
    margin-left: auto !important; margin-right: auto !important; max-width: min(1140px, 100%);
    box-shadow: var(--shadow-card) !important;
  }
  #apBar {
    position: fixed; left: 0; right: 0; top: 0; height: 56px; z-index: 951; display: none;
    align-items: center; gap: 10px; padding: 0 16px;
    background: var(--bg-nav);
    border-bottom: 1px solid var(--border-hairline); backdrop-filter: blur(14px);
    font-family: 'Noto Sans Bengali', 'Noto Sans', sans-serif;
  }
  #apBar.on { display: flex; }
  #apBar .t { flex: 1; min-width: 0; color: var(--text-primary); font-weight: 700; font-size: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  #apClose {
    border: 1px solid rgba(255,255,255,.18); background: linear-gradient(135deg, #b91c1c, #ef4444);
    color: #fff; height: 38px; padding: 0 14px; border-radius: 10px; cursor: pointer;
    font: 700 13px 'Noto Sans Bengali', 'Noto Sans', sans-serif; display: inline-flex; align-items: center; gap: 6px;
  }
  body.ap-lock { overflow: hidden; }
  html[data-theme="light"] #admin-content-area.pm-pop { background: rgba(241, 245, 249, .88); }
</style>
<script>
(function () {
  function boot() {
    var area = document.getElementById('admin-content-area');
    if (!area) return;
    var bar = document.createElement('div');
    bar.id = 'apBar';
    bar.innerHTML = '<div class="t"><span id="apTitle">ব্যবস্থাপনা প্যানেল</span></div><button type="button" id="apClose">✕ বন্ধ করুন</button>';
    document.body.appendChild(bar);

    function sync() {
      var open = area.children.length > 0 || area.textContent.trim() !== '';
      area.classList.toggle('pm-pop', open);
      bar.classList.toggle('on', open);
      document.body.classList.toggle('ap-lock', open);
      if (open) {
        var h = area.querySelector('h2, h3, h4');
        document.getElementById('apTitle').textContent = h ? h.textContent.trim() : 'দুমকি পুলিশ প্যানেল';
        area.scrollTop = 0;
      }
    }
    window.closeAdminPopup = function () { area.innerHTML = ''; sync(); };
    new MutationObserver(sync).observe(area, { childList: true });
    document.getElementById('apClose').addEventListener('click', window.closeAdminPopup);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && area.classList.contains('pm-pop')) window.closeAdminPopup();
    });
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
</script>`;

const MORE_MENU_HTML = `<style>
  .bm-more-caret { font-size: .7em; transition: transform .2s; }
  #moreMenuBtn.open .bm-more-caret { transform: rotate(180deg); }
  #bmMoreMenu {
    position: fixed; z-index: 3500; padding: 6px;
    background: var(--bg-surface); border: 1px solid var(--border-hairline); border-radius: 14px;
    box-shadow: var(--shadow-card);
    font-family: 'Noto Sans Bengali', 'Noto Sans', sans-serif;
    max-height: 78vh; overflow-y: auto;
  }
  #bmMoreMenu .bm-more-item {
    display: flex; align-items: center; gap: 11px; width: 100%;
    background: transparent; border: 0; border-radius: 10px;
    padding: 9px 11px; cursor: pointer; text-align: left;
    color: var(--text-primary); font: 600 13.5px 'Noto Sans Bengali', 'Noto Sans', sans-serif;
  }
  #bmMoreMenu .bm-more-item:hover { background: var(--bg-elevated); }
  #bmMoreMenu .bm-more-ico {
    flex: 0 0 auto; width: 34px; height: 34px; display: grid; place-items: center;
    border-radius: 9px; color: #fff; font-size: 14px;
  }
  #bmMoreMenu .bm-more-sub { display: block; font-weight: 400; font-size: 11px; color: var(--text-muted); }
</style>
<script>
(function () {
  var ITEMS = [];
  window.bmRegisterMoreItem = function (item) {
    if (!item || !item.label || typeof item.action !== 'function') return;
    for (var i = 0; i < ITEMS.length; i++) {
      if (item.id && ITEMS[i].id === item.id) { ITEMS[i] = item; return; }
    }
    ITEMS.push(item);
  };

  function closeMenu() {
    var m = document.getElementById('bmMoreMenu');
    if (m && m.parentNode) m.parentNode.removeChild(m);
    var b = document.getElementById('moreMenuBtn');
    if (b) { b.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); }
  }

  function openMenu() {
    closeMenu();
    var btn = document.getElementById('moreMenuBtn');
    if (!btn) return;
    var menu = document.createElement('div');
    menu.id = 'bmMoreMenu';
    menu.innerHTML = ITEMS.map(function (it, idx) {
      if (typeof it.visible === 'function' && !it.visible()) return '';
      return '<button type="button" class="bm-more-item" data-idx="' + idx + '">' +
        '<span class="bm-more-ico" style="background:' + (it.bg || 'linear-gradient(135deg,#1d4ed8,#3b82f6)') + '"><i class="fas ' + (it.icon || 'fa-circle') + '"></i></span>' +
        '<span>' + it.label + (it.sub ? '<span class="bm-more-sub">' + it.sub + '</span>' : '') + '</span>' +
        '</button>';
    }).join('');
    document.body.appendChild(menu);

    var r = btn.getBoundingClientRect();
    var vw = window.innerWidth;
    var w = Math.min(295, vw - 16);
    menu.style.width = w + 'px';
    menu.style.left = Math.max(8, Math.min(r.right - w, vw - w - 8)) + 'px';
    menu.style.top = (r.bottom + 8) + 'px';
    btn.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');

    menu.addEventListener('click', function (e) {
      var el = e.target.closest('.bm-more-item');
      if (!el) return;
      var it = ITEMS[Number(el.getAttribute('data-idx'))];
      closeMenu();
      if (it && it.action) it.action();
    });
  }

  window.toggleMoreMenu = function (e) {
    if (e && e.stopPropagation) e.stopPropagation();
    if (document.getElementById('bmMoreMenu')) closeMenu(); else openMenu();
  };
  document.addEventListener('click', function (e) {
    if (!document.getElementById('bmMoreMenu')) return;
    if (e.target.closest && (e.target.closest('#bmMoreMenu') || e.target.closest('#moreMenuBtn'))) return;
    closeMenu();
  });
})();
</script>`;

const NEWS_TICKER_HTML = `<style>
  #dmNewsBar {
    width: 95%; max-width: 1380px; margin: 0 auto 14px;
    background: var(--bg-surface);
    border: 1px solid var(--border-strong); border-radius: 12px;
    display: flex; align-items: center; overflow: hidden; height: 42px;
    box-shadow: var(--shadow-card);
  }
  .dm-news-tag {
    flex: 0 0 auto; height: 100%; padding: 0 14px;
    background: linear-gradient(135deg, #d97706, #eab308); color: #0f172a;
    font-weight: 700; font-size: 13px; display: flex; align-items: center; gap: 6px;
  }
  .dm-news-track { flex: 1; overflow: hidden; white-space: nowrap; position: relative; }
  .dm-news-marquee {
    display: inline-flex; align-items: center; gap: 18px; padding-left: 100%;
    animation: dmMarquee 32s linear infinite; font-size: 13px; color: var(--text-primary);
  }
  .dm-news-track:hover .dm-news-marquee { animation-play-state: paused; }
  .dm-news-item {
    display: inline-flex; align-items: center; gap: 8px;
    font-weight: 600; color: var(--text-primary);
  }
  .dm-news-item b { color: var(--accent-gold); }
  @keyframes dmMarquee { from { transform: translateX(0); } to { transform: translateX(-100%); } }
</style>
<div id="dmNewsBar">
  <div class="dm-news-tag"><i class="fas fa-bullhorn"></i> নোটিশ</div>
  <div class="dm-news-track">
    <div class="dm-news-marquee" id="dmNewsText">
      <span class="dm-news-item"><b>★</b> Dumki Upzila Police Member Portal (DUPMP)-এ স্বাগতম।</span>
    </div>
  </div>
</div>
<script>
window.renderNewsTickerItems = function (items) {
  var el = document.getElementById('dmNewsText');
  if (!el || !Array.isArray(items) || !items.length) return;
  el.innerHTML = items.map(function (it) {
    var txt = (it.Title || '') + (it.Body ? ' — ' + it.Body : '');
    return '<span class="dm-news-item"><b>★</b> ' + escHtml(txt) + '</span>';
  }).join('');
};
window.loadNewsTicker = function () {
  google.script.run.withSuccessHandler(function (res) {
    if (!res || !res.success || !res.items || !res.items.length) return;
    window.renderNewsTickerItems(res.items);
  }).getNewsTickerItems();
};
/* getBootstrapBundle থেকে স্বয়ংক্রিয়ভাবে নোটিশ লোড হয় — অতিরিক্ত কল বাদ দিয়ে সার্ভার স্পিড বাড়ানো হয়েছে */
</script>`;

const WELCOME_POPUP_HTML = `<script>
window.showWelcomePopupAfterLogin = function (token) {
  google.script.run.withSuccessHandler(function (res) {
    if (!res || !res.success) return;
    var old = document.getElementById('dmWelcomeModal');
    if (old) old.remove();
    var w = document.createElement('div');
    w.id = 'dmWelcomeModal';
    w.className = 'modal-overlay';
    w.style.display = 'flex';
    var logoUrl = window.DUPMP_LOGO_URL || '';
    w.innerHTML =
      '<div class="modal-content" style="max-width:440px;padding:28px;text-align:center;border:1px solid var(--accent-gold);">' +
      '<div style="display:flex;justify-content:center;align-items:center;gap:14px;margin-bottom:14px;">' +
      (logoUrl ? '<img src="' + logoUrl + '" alt="DUPMP" style="width:74px;height:74px;border-radius:50%;object-fit:cover;border:3px solid #eab308;background:#fff;">' : '') +
      (res.photoDataUrl ? '<img src="' + res.photoDataUrl + '" alt="Member" style="width:74px;height:74px;border-radius:50%;object-fit:cover;border:3px solid var(--accent-blue);">' : '') +
      '</div>' +
      '<p style="font-size:11.5px;color:var(--accent-blue);margin-bottom:4px;font-weight:700;">Dumki Upzila Police Member Portal (DUPMP)</p>' +
      '<h3 style="color:var(--accent-gold);margin-bottom:4px;">স্বাগতম, ' + escHtml(res.nameBn) + '</h3>' +
      '<p style="font-size:13px;margin-bottom:6px;font-weight:600;color:var(--text-primary);">বিপি নং: ' + escHtml(res.bpNumber) + (res.rank ? ' • ' + escHtml(res.rank) : '') + '</p>' +
      (res.unit ? '<p class="muted-copy" style="font-size:12.5px;margin-bottom:12px;">' + escHtml(res.unit) + '</p>' : '') +
      (res.isBirthday ? '<div style="background:rgba(16,185,129,.14);border:1px solid var(--accent-success);color:var(--accent-success);padding:8px 12px;border-radius:10px;margin-bottom:12px;font-size:13px;">🎂 শুভ জন্মদিন! দুমকি উপজেলা পুলিশ পোর্টালের পক্ষ থেকে আন্তরিক শুভেচ্ছা।</div>' : '') +
      '<button class="btn-login" style="width:100%;justify-content:center;" onclick="document.getElementById(\\'dmWelcomeModal\\').remove()">ড্যাশবোর্ডে প্রবেশ করুন</button>' +
      '</div>';
    document.body.appendChild(w);
  }).getWelcomePopupData(token);
};
</script>`;

const BIRTHDAY_LIST_HTML = `<script>
var WHATSAPP_GROUP_DEFAULT = 'https://chat.whatsapp.com/IzEzkOW7gQD0JtsxDjq25L';

function formatWaPhone(mob) {
  var d = String(mob || '').replace(/\\D/g, '');
  if (!d) return '';
  if (d.length === 10 && d.charAt(0) === '1') d = '0' + d;
  if (d.indexOf('8801') === 0 && d.length === 13) return d;
  if (d.indexOf('01') === 0 && d.length === 11) return '88' + d;
  return '88' + d.slice(-11);
}

function copyTextFallback(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(function () {});
  } else {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }
}

window.openBirthdayModal = function () {
  if (!appState.token) return showToast('প্রথমে BP নম্বর দিয়ে লগইন করুন।', true);
  renderBirthdayMonth(new Date().getMonth());
};

function renderBirthdayMonth(monthIdx) {
  var MON = ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
  var area = document.getElementById('admin-content-area');
  area.innerHTML = '<div class="glass-panel"><h3 style="color:var(--accent-gold);"><i class="fas fa-cake-candles"></i> জন্মদিন তালিকা</h3><p class="muted-copy">লোড হচ্ছে...</p></div>';
  setBusy('জন্মদিন তালিকা লোড হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (res) {
    setBusy('', false);
    if (!res || !res.success) return showToast('তথ্য লোড করা যায়নি।', true);
    var groupUrl = res.groupUrl || WHATSAPP_GROUP_DEFAULT;
    var opts = MON.map(function (m, i) {
      return '<option value="' + i + '"' + (i === monthIdx ? ' selected' : '') + '>' + m + '</option>';
    }).join('');

    window.__lastBirthdayGreeting = (function () {
      var list = res.today && res.today.length ? res.today : res.monthList || [];
      if (!list.length) return '🎂 Dumki Upzila Police Member Portal (DUPMP) — সবার সুস্বাস্থ্য ও দীর্ঘায়ু কামনা করছি।';
      var title = res.today && res.today.length
        ? '🎂 *আজকের জন্মদিনের আন্তরিক শুভেচ্ছা!* (' + MON[new Date().getMonth()] + ')'
        : '🎂 *' + MON[monthIdx] + ' মাসের জন্মদিনের শুভেচ্ছা!*';
      var lines = list.map(function (b, idx) {
        return toBn(idx + 1) + '. ' + b.nameBn + ' (' + b.rank + ' • ' + b.unit + ') — ' + toBn(b.day) + ' ' + MON[(b.month || (monthIdx + 1)) - 1];
      });
      return title + '\\n\\n' + lines.join('\\n') + '\\n\\n— Dumki Upzila Police Member Portal (DUPMP)';
    })();

    var todayHtml = res.today.length
      ? res.today.map(function (b) {
          var mob = typeof formatBdMobile === 'function' ? formatBdMobile(b.mobile) : (b.mobile || '');
          var waNum = formatWaPhone(mob);
          var waText = encodeURIComponent('🎂 শুভ জন্মদিন ' + b.nameBn + ' (' + b.rank + ')! Dumki Upzila Police Member Portal (DUPMP)-এর পক্ষ থেকে আন্তরিক শুভেচ্ছা ও ভালোবাসা।');
          return '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:10px 12px;background:var(--bg-elevated);border:1px solid var(--accent-success);border-radius:10px;margin-bottom:8px;">' +
            '<div><b>🎂 ' + escHtml(b.nameBn) + '</b> <small style="color:var(--accent-heading);">(' + escHtml(b.rank) + ' • ' + escHtml(b.unit) + ')</small>' +
            (mob ? '<div style="font-size:12px;color:var(--accent-success);">📱 ' + escHtml(mob) + '</div>' : '') + '</div>' +
            (waNum ? '<a class="btn-sm btn-success" target="_blank" rel="noopener noreferrer" href="https://wa.me/' + escHtml(waNum) + '?text=' + waText + '"><i class="fab fa-whatsapp"></i> শুভেচ্ছা</a>' : '') +
            '</div>';
        }).join('')
      : '<p class="muted-copy" style="font-size:13px;">আজ কারও জন্মদিন নেই।</p>';

    var rowsHtml = res.monthList.length
      ? res.monthList.map(function (b) {
          var mob = typeof formatBdMobile === 'function' ? formatBdMobile(b.mobile) : (b.mobile || '');
          var waNum = formatWaPhone(mob);
          var waText = encodeURIComponent('🎂 শুভ জন্মদিন ' + b.nameBn + ' (' + b.rank + ')! Dumki Upzila Police Member Portal (DUPMP)-এর পক্ষ থেকে শুভেচ্ছা।');
          return '<tr>' +
            '<td>' + toBn(b.day) + ' ' + MON[monthIdx] + '</td>' +
            '<td><b>' + escHtml(b.bpNumber) + '</b></td>' +
            '<td>' + escHtml(b.nameBn) + '</td>' +
            '<td>' + escHtml(b.rank) + '</td>' +
            '<td>' + escHtml(b.unit) + '</td>' +
            '<td>' + escHtml(mob || '-') + '</td>' +
            '<td>' + (waNum ? '<a class="btn-sm btn-success" target="_blank" rel="noopener noreferrer" href="https://wa.me/' + escHtml(waNum) + '?text=' + waText + '">শুভেচ্ছা</a>' : '-') + '</td>' +
            '</tr>';
        }).join('')
      : '<tr><td colspan="7" style="text-align:center;" class="muted-copy">এই মাসে কোনো জন্মদিন নেই।</td></tr>';

    area.innerHTML = '<div class="glass-panel">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">' +
      '<h3><i class="fas fa-cake-candles"></i> জন্মদিন তালিকা ও শুভেচ্ছা</h3>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">' +
      '<select style="width:160px;" onchange="renderBirthdayMonth(Number(this.value))">' + opts + '</select>' +
      '<a class="btn-sm btn-success" target="_blank" rel="noopener noreferrer" href="' + escHtml(groupUrl) + '" onclick="copyBirthdayGroupGreeting()">WhatsApp গ্রুপে শুভেচ্ছা</a>' +
      '</div></div>' +
      '<h4 style="color:var(--accent-success);margin-bottom:8px;">আজকের জন্মদিন</h4>' + todayHtml +
      '<h4 style="color:var(--accent-heading);margin:16px 0 8px;">' + MON[monthIdx] + ' মাসের তালিকা</h4>' +
      '<div style="overflow-x:auto;"><table><thead><tr><th>তারিখ</th><th>BP নম্বর</th><th>নাম</th><th>পদবী</th><th>ইউনিট</th><th>মোবাইল নং</th><th>শুভেচ্ছা</th></tr></thead><tbody>' + rowsHtml + '</tbody></table></div>' +
      '</div>';
  }).withFailureHandler(function () { setBusy('', false); }).getBirthdayCalendar(appState.token, monthIdx);
}

window.copyBirthdayGroupGreeting = function () {
  if (window.__lastBirthdayGreeting) {
    copyTextFallback(window.__lastBirthdayGreeting);
    showToast('শুভেচ্ছা বার্তা কপি হয়েছে! WhatsApp গ্রুপে পেস্ট করে পাঠান।');
  }
};
</script>`;

const MESSAGE_CENTER_HTML = `<style>
  #dmMcFab {
    position: fixed; right: 18px; bottom: 20px; z-index: 3450;
    width: 54px; height: 54px; border-radius: 50%; border: 2px solid rgba(255,255,255,.32);
    background: linear-gradient(135deg, #1e3a8a, #2563eb); color: #fff; font-size: 20px;
    cursor: grab; box-shadow: 0 12px 30px rgba(30,58,138,.45); display: none; place-items: center;
    touch-action: none; user-select: none;
  }
  #dmMcFab:active { cursor: grabbing; transform: scale(1.06); }
  #dmMcFab.on { display: grid; }
</style>
<button id="dmMcFab" type="button" title="বার্তা কেন্দ্র ও পোল (টেনে যেকোনো স্থানে সরান)"><i class="fas fa-comments"></i></button>
<script>
(function initDraggableFab() {
  var fab = document.getElementById('dmMcFab');
  if (!fab) return;
  try {
    var saved = JSON.parse(localStorage.getItem('DUMKI_FAB_POS') || 'null');
    if (saved && typeof saved.left === 'number' && typeof saved.top === 'number') {
      fab.style.left = Math.max(8, Math.min(window.innerWidth - 64, saved.left)) + 'px';
      fab.style.top = Math.max(8, Math.min(window.innerHeight - 64, saved.top)) + 'px';
      fab.style.right = 'auto';
      fab.style.bottom = 'auto';
    }
  } catch (e) {}

  var dragging = false, moved = false, startX = 0, startY = 0, origLeft = 0, origTop = 0;

  fab.addEventListener('pointerdown', function (e) {
    if (e.button && e.button !== 0) return;
    dragging = true; moved = false;
    var r = fab.getBoundingClientRect();
    startX = e.clientX; startY = e.clientY;
    origLeft = r.left; origTop = r.top;
    fab.setPointerCapture && fab.setPointerCapture(e.pointerId);
  });

  window.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var dx = e.clientX - startX, dy = e.clientY - startY;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) moved = true;
    if (!moved) return;
    fab.style.left = Math.max(8, Math.min(window.innerWidth - 64, origLeft + dx)) + 'px';
    fab.style.top = Math.max(8, Math.min(window.innerHeight - 64, origTop + dy)) + 'px';
    fab.style.right = 'auto'; fab.style.bottom = 'auto';
  });

  window.addEventListener('pointerup', function (e) {
    if (!dragging) return;
    dragging = false;
    fab.releasePointerCapture && fab.releasePointerCapture(e.pointerId);
    if (moved) {
      var r = fab.getBoundingClientRect();
      try { localStorage.setItem('DUMKI_FAB_POS', JSON.stringify({ left: Math.round(r.left), top: Math.round(r.top) })); } catch (err) {}
    } else {
      window.openMessageCenter && window.openMessageCenter();
    }
  });
})();

window.openMessageCenter = function () {
  if (!appState.token) return showToast('প্রথমে BP নম্বর দিয়ে লগইন করুন।', true);
  var area = document.getElementById('admin-content-area');
  area.innerHTML = '<div class="glass-panel"><h3><i class="fas fa-comments"></i> বার্তা কেন্দ্র</h3><p class="muted-copy">লোড হচ্ছে...</p></div>';
  google.script.run.withSuccessHandler(function (res) {
    if (!res || !res.success) return showToast('বার্তা কেন্দ্র লোড করা যায়নি।', true);
    var msgsHtml = (res.messages || []).slice().reverse().map(function (m) {
      return '<div style="padding:10px 12px;border-radius:10px;background:var(--bg-elevated);border:1px solid var(--border-hairline);margin-bottom:8px;">' +
        '<div style="display:flex;justify-content:space-between;font-size:12px;color:var(--accent-blue);margin-bottom:4px;">' +
        '<span><b>' + escHtml(m.Sender_Name) + '</b> (' + escHtml(m.Sender_BP) + ' • ' + escHtml(m.Sender_Rank) + ')</span>' +
        '<span class="muted-copy">' + escHtml(m.Created_At) + '</span></div>' +
        '<div style="font-size:13.5px;color:var(--text-primary);">' + escHtml(m.Text) + '</div>' +
        (m.Mention_BP ? '<div style="font-size:11px;color:var(--accent-gold);margin-top:4px;">উল্লেখ: ' + escHtml(m.Mention_BP) + '</div>' : '') +
        '</div>';
    }).join('') || '<p class="muted-copy">এখনো কোনো বার্তা নেই।</p>';

    var pollsHtml = (res.polls || []).map(function (p) {
      var opts = p.options.map(function (o, i) {
        var c = p.counts[i] || 0;
        var pct = p.totalVotes ? Math.round((c / p.totalVotes) * 100) : 0;
        var voted = p.myOption === i;
        return '<button class="btn-sm ' + (voted ? 'btn-success' : 'btn-ghost') + '" style="width:100%;justify-content:space-between;margin-bottom:6px;" ' +
          (p.myOption !== -1 ? 'disabled' : 'onclick="castPollVote(\\'' + p.pollId + '\\',' + i + ')"') + '>' +
          '<span>' + escHtml(o) + (voted ? ' ✓' : '') + '</span><span>' + toBn(c) + ' (' + toBn(pct) + '%)</span></button>';
      }).join('');
      return '<div style="padding:12px;border-radius:12px;background:var(--bg-elevated);border:1px solid var(--border-strong);margin-bottom:10px;">' +
        '<div style="font-weight:700;color:var(--accent-gold);margin-bottom:8px;">📊 ' + escHtml(p.question) + '</div>' + opts + '</div>';
    }).join('') || '<p class="muted-copy" style="font-size:13px;">চলমান পোল নেই।</p>';

    var createPollHtml = (appState.user && (appState.user.role === 'super_admin' || appState.user.role === 'admin'))
      ? '<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border-hairline);">' +
        '<h4 style="font-size:13px;color:var(--accent-heading);margin-bottom:6px;">নতুন পোল তৈরি</h4>' +
        '<input type="text" id="mcPollQ" placeholder="পোলের প্রশ্ন লিখুন" style="margin-bottom:6px;">' +
        '<input type="text" id="mcPollOpts" placeholder="অপশনসমূহ কমা দিয়ে লিখুন (যেমন: হ্যাঁ, না)" style="margin-bottom:8px;">' +
        '<button class="btn-sm btn-warn" onclick="submitNewPoll()">পোল প্রকাশ করুন</button></div>'
      : '';

    area.innerHTML = '<div class="glass-panel">' +
      '<h3><i class="fas fa-comments"></i> বার্তা কেন্দ্র ও পোল</h3>' +
      '<div class="form-grid" style="grid-template-columns:2fr 1fr;gap:16px;">' +
      '<div>' +
      '<div style="display:flex;gap:8px;margin-bottom:10px;">' +
      '<select id="mcChannel" style="width:140px;"><option value="public">সবার জন্য</option><option value="admin">শুধু এডমিন</option></select>' +
      '<input type="text" id="mcMention" maxlength="10" inputmode="numeric" placeholder="১০ ডিজিট BP উল্লেখ (ঐচ্ছিক)" style="width:200px;" oninput="sanitizeBpField(this)">' +
      '</div>' +
      '<div style="display:flex;gap:8px;margin-bottom:14px;">' +
      '<input type="text" id="mcText" placeholder="আপনার বার্তা লিখুন...">' +
      '<button class="btn-sm btn-primary" onclick="sendCenterMsg()">পাঠান</button>' +
      '</div>' +
      '<div style="max-height:420px;overflow-y:auto;">' + msgsHtml + '</div>' +
      '</div>' +
      '<div><h4 style="color:var(--accent-gold);margin-bottom:10px;">পোল / ভোটিং</h4>' + pollsHtml + createPollHtml + '</div>' +
      '</div></div>';
  }).getMessageCenterData(appState.token);
};

window.sendCenterMsg = function () {
  var txt = document.getElementById('mcText').value.trim();
  if (!txt) return showToast('বার্তা লিখুন।', true);
  google.script.run.withSuccessHandler(function (r) {
    if (r.success) { showToast(r.message); openMessageCenter(); } else showToast(r.message, true);
  }).postCenterMessage(appState.token, {
    channel: document.getElementById('mcChannel').value,
    mentionBp: document.getElementById('mcMention').value.trim(),
    text: txt
  });
};

window.castPollVote = function (pollId, idx) {
  google.script.run.withSuccessHandler(function (r) {
    if (r.success) { showToast(r.message); openMessageCenter(); } else showToast(r.message, true);
  }).voteCenterPoll(appState.token, pollId, idx);
};

window.submitNewPoll = function () {
  var q = document.getElementById('mcPollQ').value.trim();
  var opts = document.getElementById('mcPollOpts').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  google.script.run.withSuccessHandler(function (r) {
    if (r.success) { showToast(r.message); openMessageCenter(); } else showToast(r.message, true);
  }).createCenterPoll(appState.token, q, opts);
};
</script>`;

const DOWNLOAD_MANAGER_HTML = `<style>
  #dmPrintBox { display: none; }
  @media print {
    body > *:not(#dmPrintBox) { display: none !important; }
    html, body { background: #fff !important; color: #000 !important; margin: 0 !important; padding: 0 !important; }
    #dmPrintBox {
      display: block !important;
      padding: 12px;
      font-family: 'Noto Sans Bengali', 'Noto Sans', Arial, sans-serif;
      color: #111827;
      background: #fff;
      font-size: 10.5px;
    }
    #dmPrintBox h2 { font-size: 15px; text-align: center; margin: 0 0 3px; color: #0f172a; }
    #dmPrintBox h3 { font-size: 11.5px; text-align: center; margin: 0 0 10px; color: #1e3a8a; font-weight: 700; }
    #dmPrintBox table { width: 100%; border-collapse: collapse; font-size: 10px; }
    #dmPrintBox th, #dmPrintBox td { border: 1px solid #64748b; padding: 3.5px 5px; text-align: left; color: #111827; }
    #dmPrintBox th { background: #e2e8f0; font-weight: 700; }
    #dmPrintBox .pims-cv-head-table { width: 100%; border-collapse: collapse; border-bottom: 2px solid #0f172a; margin-bottom: 8px; }
    #dmPrintBox .pims-cv-head-table td { border: none !important; padding: 0 4px 6px; vertical-align: middle; }
    #dmPrintBox .pims-kv-grid td { border: 1px solid #cbd5e1; padding: 3px 5px; font-size: 10px; color: #0f172a; }
    #dmPrintBox .pims-kv-grid td.lbl { width: 19%; font-weight: 700; background: #f8fafc; color: #1e293b; }
    #dmPrintBox .pims-kv-grid td.val { width: 31%; }
    #dmPrintBox .pims-sec-hdr { background: #e2e8f0; color: #0f172a; font-weight: 700; padding: 3px 6px; margin: 7px 0 4px; border: 1px solid #94a3b8; text-align: center; font-size: 10.5px; }
  }
</style>
<script>
window.openDownloadManager = function () {
  if (!appState.token) return showToast('প্রথমে লগইন করুন।', true);
  var area = document.getElementById('admin-content-area');
  var canSensitive = appState.user && (appState.user.role === 'super_admin' || (appState.user.permissions || []).indexOf('EXPORT_SENSITIVE_REPORTS') !== -1);
  area.innerHTML = '<div class="glass-panel">' +
    '<h3><i class="fas fa-file-export"></i> ডাউনলোড ম্যানেজার ও রিপোর্টস</h3>' +
    '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:14px;align-items:center;">' +
    '<select id="dmReportType" style="max-width:360px;" onchange="previewDmReport()">' +
    '<option value="directory">সাধারণ পুলিশ সদস্য ডিরেক্টরি (অনুমোদিত)</option>' +
    '<option value="perm_union_summary">ইউনিয়ন ভিত্তিক পরিসংখ্যান (স্থায়ী ঠিকানা — দুমকি)</option>' +
    '<option value="retired_members">অবসরপ্রাপ্ত পুলিশ সদস্য তালিকা</option>' +
    '<option value="rank_gender_summary">পদবী ও লিঙ্গভিত্তিক জনবল পরিসংখ্যান</option>' +
    '<option value="unit_summary">ইউনিটভিত্তিক সদস্য পরিসংখ্যান</option>' +
    '<option value="blood_group">রক্তের গ্রুপ ভিত্তিক জরুরি তালিকা</option>' +
    (canSensitive ? '<option value="full_sensitive_admin">পূর্ণাঙ্গ গোপনীয় রিপোর্ট (NID/DOB সহ)</option>' : '') +
    '</select>' +
    '<button class="btn-sm btn-primary" onclick="previewDmReport()"><i class="fas fa-eye"></i> প্রিভিউ দেখুন</button>' +
    '<button class="btn-sm btn-success" onclick="exportDmCsv()"><i class="fas fa-file-excel"></i> Excel (CSV) ডাউনলোড</button>' +
    '<button class="btn-sm btn-warn" onclick="printDmTable()"><i class="fas fa-print"></i> প্রিন্ট / Save as PDF</button>' +
    '<button class="btn-sm btn-success" style="background:#065f46;" onclick="openServerPdfCenter()"><i class="fas fa-file-pdf"></i> সদস্য মার্ক করে সার্ভার PDF</button>' +
    '</div>' +
    '<div id="dmReportPreview" style="overflow-x:auto;"><p class="muted-copy">রিপোর্ট লোড হচ্ছে...</p></div>' +
    '</div>';
  previewDmReport();
};

window.__lastReportData = null;

window.previewDmReport = function (cb) {
  var sel = document.getElementById('dmReportType');
  var type = sel ? sel.value : 'directory';
  var box = document.getElementById('dmReportPreview');
  if (box) box.innerHTML = '<p class="muted-copy">রিপোর্ট তৈরি হচ্ছে...</p>';
  if (window.setBusy) setBusy('রিপোর্ট তৈরি হচ্ছে...', true);
  google.script.run.withSuccessHandler(function (res) {
    if (window.setBusy) setBusy('', false);
    if (!res || !res.success) return showToast('রিপোর্ট লোড করা যায়নি।', true);
    window.__lastReportData = res;
    if (box) {
      var ths = res.headers.map(function (h) { return '<th>' + escHtml(h) + '</th>'; }).join('');
      var trs = res.rows.map(function (r) {
        return '<tr>' + r.map(function (c) { return '<td>' + escHtml(c) + '</td>'; }).join('') + '</tr>';
      }).join('') || '<tr><td colspan="' + res.headers.length + '" style="text-align:center;">কোনো তথ্য নেই</td></tr>';
      box.innerHTML = '<h4 style="color:var(--accent-gold);margin-bottom:8px;">' + escHtml(res.title) + ' (' + toBn(res.rows.length) + 'টি সারি)</h4>' +
        '<table><thead><tr>' + ths + '</tr></thead><tbody>' + trs + '</tbody></table>';
    }
    if (typeof cb === 'function') cb(res);
  }).withFailureHandler(function (err) {
    if (window.setBusy) setBusy('', false);
    if (box) box.innerHTML = '<p style="color:var(--accent-danger);">' + escHtml((err && err.message) || 'রিপোর্ট লোড ত্রুটি') + '</p>';
  }).getDownloadReportData(appState.token, type, {});
};

window.exportRowsToCsv = function (title, headers, rows, filePrefix) {
  var csvRows = [headers].concat(rows).map(function (row) {
    return row.map(function (cell) { return '"' + String(cell == null ? '' : cell).replace(/"/g, '""') + '"'; }).join(',');
  });
  var blob = new Blob(['\\ufeff' + csvRows.join('\\r\\n')], { type: 'text/csv;charset=utf-8;' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = (filePrefix || 'Dumki_Police_Report_') + Date.now() + '.csv';
  document.body.appendChild(a);
  a.click();
  setTimeout(function () {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 300);
  showToast((title || 'রিপোর্ট') + ' Excel (CSV) ডাউনলোড শুরু হয়েছে।');
};

window.exportDmCsv = function () {
  var runExport = function (d) {
    window.exportRowsToCsv(d.title, d.headers, d.rows, 'Dumki_Police_Report_');
  };
  if (window.__lastReportData && document.getElementById('dmReportType')) {
    previewDmReport(runExport);
  } else if (window.__lastReportData) {
    runExport(window.__lastReportData);
  } else {
    previewDmReport(runExport);
  }
};

window.printHtmlInPage = function (htmlContent) {
  var host = document.getElementById('dmPrintBox');
  if (!host) {
    host = document.createElement('div');
    host.id = 'dmPrintBox';
    document.body.appendChild(host);
  }
  host.innerHTML = htmlContent;
  window.print();
};

window.printDmTable = function () {
  var runPrint = function (d) {
    var ths = d.headers.map(function (h) { return '<th>' + escHtml(h) + '</th>'; }).join('');
    var trs = d.rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + escHtml(c) + '</td>'; }).join('') + '</tr>'; }).join('');
    var logoImg = window.DUPMP_LOGO_URL ? '<img src="' + window.DUPMP_LOGO_URL + '" style="width:44px;height:44px;border-radius:50%;object-fit:cover;border:1px solid #1e3a8a;">' : '';
    var html = '<table class="pims-cv-head-table"><tr>' +
      '<td style="width:52px;">' + logoImg + '</td>' +
      '<td style="text-align:center;"><h2>Dumki Upzila Police Member Portal (DUPMP)</h2>' +
      '<h3>' + escHtml(d.title) + ' (মোট: ' + toBn(d.rows.length) + 'টি সারি)</h3></td>' +
      '<td style="width:52px;"></td></tr></table>' +
      '<table><thead><tr>' + ths + '</tr></thead><tbody>' + trs + '</tbody></table>' +
      '<p style="margin-top:8px;font-size:9.5px;color:#475569;text-align:right;">প্রিন্ট সময়: ' + escHtml(new Date().toLocaleString('bn-BD')) + '</p>';
    window.printHtmlInPage(html);
  };
  previewDmReport(runPrint);
};
</script>`;

const SETUP_GUIDE_MD = `# পটুয়াখালী জেলা পুলিশ — দুমকি উপজেলা পুলিশ সদস্য তথ্য ও ব্যবস্থাপনা সিস্টেম (DUPMP)
## আপডেটেড Google Apps Script ইনস্টলেশন ও মাইগ্রেশন গাইড

### নতুন আপডেটসমূহ:
1. **সম্পূর্ণ লোগো ও লাইট/ডার্ক কনট্রাস্ট সমাধান**: অক্ষত গোল লোগো এবং লাইট/ডার্ক উভয় মোডে শতভাগ স্পষ্ট লেখা।
2. **ইউনিয়ন ভিত্তিক পরিসংখ্যান (স্থায়ী ঠিকানা)**: দুমকী উপজেলার ৫টি স্থায়ী ইউনিয়ন (\`১নং পাংগাশিয়া\`, \`২নং লেবুখালী\`, \`৩নং মুরাদিয়া\`, \`৪নং আংগারিয়া\`, \`৫নং শ্রীরামপুর\`) অনুযায়ী পরিসংখ্যান ও ক্লিক-ফিল্টার।
3. **১০-ডিজিট বিপি নম্বর ও শূন্য (0) সংরক্ষণ**: শুরুতে \`0\` থাকলেও ১০ ডিজিটের BP নম্বর সব জায়গায় প্লেইন টেক্সট (\`@\`) হিসেবে অক্ষত থাকবে।
4. **সার্ভার PDF ডাউনলোড ও পেন্ডিং বাল্ক অনুমোদন**: অ্যাডমিন বাটন থেকে বা ডিরেক্টরিতে সদস্যের নামের পাশে মার্ক করে একসাথে সার্ভার PDF ডাউনলোড এবং পেন্ডিং রেজিস্ট্রেশন মার্ক করে বাল্ক অনুমোদন।
5. **৫০০ কেবি (500 KB) ছবি আপলোড লিমিট**: সার্ভার ধীরগতি এড়াতে সকলের ছবি আপলোড সর্বোচ্চ ৫০০ কেবিতে সীমাবদ্ধ।

### আপডেট করার ধাপ:
1. আপনার Google Sheet-এর **Extensions → Apps Script** খুলুন।
2. প্রতিটি \`.gs\` এবং \`.html\` ফাইলের কোড এই পোর্টাল থেকে কপি বা ZIP ডাউনলোড করে আপডেট করুন।
3. পুরোনো শীটে থাকা \`BP8404094116\`, শুরুতে শূন্য হারানো BP বা পুরোনো ইউনিয়ন বানান এক ক্লিকে ঠিক করতে সুপার এডমিন প্যানেলের **"পুরোনো BP ও ইউনিয়ন ডেটা স্ট্যান্ডার্ডাইজ করুন"** বাটনে ক্লিক করুন।
4. **Deploy → Manage deployments → Edit → New version → Deploy** দিয়ে লাইভ করুন।`;

export const HTML_COMPONENT_FILES: GasFileEntry[] = [
  {
    filename: 'adminPopup.html',
    gasType: 'HTML',
    summary: 'থিম-সম্মত পূর্ণস্ক্রিন অ্যাডমিন ওভারলে প্যানেল।',
    content: ADMIN_POPUP_HTML
  },
  {
    filename: 'moreMenu.html',
    gasType: 'HTML',
    summary: 'লাইট ও ডার্ক মোড সাপোর্টেড ন্যাভিগেশন ড্রপডাউন মেনু।',
    content: MORE_MENU_HTML
  },
  {
    filename: 'newsTicker.html',
    gasType: 'HTML',
    summary: 'অতিরিক্ত সার্ভার কল ছাড়া বুটস্ট্র্যাপ থেকে সরাসরি নোটিশ টিকার প্রদর্শন।',
    content: NEWS_TICKER_HTML
  },
  {
    filename: 'welcomePopup.html',
    gasType: 'HTML',
    summary: 'লগইন পরবর্তী বাংলাদেশ পুলিশ বান্ধব স্বাগতম পপআপ।',
    content: WELCOME_POPUP_HTML
  },
  {
    filename: 'birthdayList.html',
    gasType: 'HTML',
    summary: 'থিম-নিরাপদ রঙ সহ জন্মদিন তালিকা ও WhatsApp শুভেচ্ছা।',
    content: BIRTHDAY_LIST_HTML
  },
  {
    filename: 'messageCenter.html',
    gasType: 'HTML',
    summary: 'বার্তা কেন্দ্র ও পোল (১০-ডিজিট BP উল্লেখ ভ্যালিডেশন ও লাইট/ডার্ক কনট্রাস্ট)।',
    content: MESSAGE_CENTER_HTML
  },
  {
    filename: 'downloadManager.html',
    gasType: 'HTML',
    summary: 'স্থায়ী ইউনিয়নভিত্তিক রিপোর্ট অপশনসহ Excel/CSV ও PDF ডাউনলোড।',
    content: DOWNLOAD_MANAGER_HTML
  },
  {
    filename: 'SETUP_GUIDE.md',
    gasType: 'Guide',
    summary: 'Apps Script আপডেট ও লেগ্যাসি ডেটা মাইগ্রেশন নির্দেশিকা।',
    content: SETUP_GUIDE_MD
  }
];
