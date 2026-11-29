import type { GasFileEntry } from './gsBackendFiles';

const INDEX_HTML = `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Dumki Upzila Police Member Portal (DUPMP)</title>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
  <script>
    window.DUPMP_LOGO_URL = "<?!= BRAND_LOGO_DATA_URL ?>";
    window.APP_TITLE = "Dumki Upzila Police Member Portal (DUPMP)";
    (function () {
      var saved = localStorage.getItem('DUMKI_THEME') || 'dark';
      document.documentElement.setAttribute('data-theme', saved);
    })();
  </script>
  <?!= include('style'); ?>
</head>
<body>
  <div id="busyScreen" aria-live="polite" role="status">
    <div class="busy-card">
      <div class="busy-logo-ring">
        <img src="<?!= BRAND_LOGO_DATA_URL ?>" alt="DUPMP Logo">
      </div>
      <div class="busy-title">Dumki Upzila Police Member Portal (DUPMP)</div>
      <div class="busy-msg" id="busyText">লোডিং হচ্ছে...</div>
      <div class="busy-sub">অনুগ্রহ করে অপেক্ষা করুন</div>
    </div>
  </div>

  <nav class="top-nav">
    <div class="brand-logo" onclick="goDashboard()">
      <img class="brand-emblem" src="<?!= BRAND_LOGO_DATA_URL ?>" alt="DUPMP">
      <span class="brand-title-text">Dumki Upzila Police Member Portal (DUPMP)</span>
    </div>
    <div class="nav-actions">
      <button type="button" class="btn-theme" id="themeToggleBtn" onclick="toggleAppTheme()" title="ডার্ক / লাইট থিম পরিবর্তন">
        <i class="fas fa-sun" id="themeToggleIcon"></i> <span id="themeToggleLabel">লাইট</span>
      </button>
      <button class="btn-signup-nav" id="signupNavBtn" onclick="openSignupModal()">
        <i class="fas fa-user-plus"></i> <span>নিবন্ধন</span>
      </button>
      <button class="btn-tv" id="moreMenuBtn" onclick="toggleMoreMenu(event)" aria-haspopup="true" aria-expanded="false">
        <i class="fas fa-ellipsis-vertical"></i> <span>অন্যান্য</span> <i class="fas fa-chevron-down bm-more-caret"></i>
      </button>
      <button class="btn-login" id="authNavBtn" onclick="handleAuthButton()">
        <i class="fas fa-right-to-bracket"></i> <span>লগইন</span>
      </button>
    </div>
  </nav>

  <header class="hero-banner">
    <div class="police-motto-bar">বাংলাদেশ পুলিশ · শৃঙ্খলা · নিরাপত্তা · প্রগতি</div>
    <h1>Dumki Upzila Police Member Portal (DUPMP)</h1>
    <p>পটুয়াখালী জেলা পুলিশ · দুমকি উপজেলা পুলিশ সদস্য তথ্য, স্থায়ী ইউনিয়ন পরিসংখ্যান ও PIMS ব্যবস্থাপনা</p>
  </header>

  <?!= include('newsTicker'); ?>

  <main class="stats-container">
    <div id="publicGatePanel" style="margin-bottom:18px;">
      <div class="glass-panel gate-banner">
        <div class="gate-brand">
          <img src="<?!= BRAND_LOGO_DATA_URL ?>" alt="DUPMP" class="gate-crest">
          <div>
            <h2 class="gate-title">দুমকি উপজেলা পুলিশ সদস্য পোর্টাল (DUPMP)</h2>
            <p class="gate-sub">নিচে দুমকি উপজেলার সার্বিক ফোর্স ও স্থায়ী ইউনিয়নভিত্তিক পরিসংখ্যান প্রদর্শিত হচ্ছে। সদস্যদের তালিকা ও PIMS বিবরণীর জন্য ১০ ডিজিটের বিপি নং দিয়ে লগইন করুন।</p>
          </div>
        </div>
        <div class="gate-cta">
          <button class="btn-login" onclick="openLoginModal()"><i class="fas fa-right-to-bracket"></i> বিপি লগইন</button>
          <button class="btn-signup-nav" onclick="openSignupModal()"><i class="fas fa-user-plus"></i> নতুন সদস্য নিবন্ধন</button>
        </div>
      </div>
    </div>

    <div id="dashboardStatsSection">
      <div class="grid-layout">
        <div class="stat-card highlight-card" onclick="handleStatCardClick(function(){ openMemberDirectory(); })">
          <i class="fas fa-shield-halved"></i>
          <h3>মোট সক্রিয় পুলিশ সদস্য (Dumki Upzila Police Member Portal)</h3>
          <div class="value" id="statTotalMembers">০</div>
        </div>
        <div class="stat-card" onclick="handleStatCardClick(function(){ openMemberDirectory({gender:'পুরুষ'}); })">
          <i class="fas fa-person-military-pointing"></i>
          <h3>পুরুষ সদস্য</h3>
          <div class="value" id="statMale">০</div>
        </div>
        <div class="stat-card" onclick="handleStatCardClick(function(){ openMemberDirectory({gender:'মহিলা'}); })">
          <i class="fas fa-user-shield"></i>
          <h3>নারী সদস্য</h3>
          <div class="value" id="statFemale">০</div>
        </div>
        <div class="stat-card" onclick="handleStatCardClick(function(){ openMemberDirectory(); })">
          <i class="fas fa-building-shield"></i>
          <h3>মোট কর্মস্থল / ইউনিট</h3>
          <div class="value" id="statUnitsCount">০</div>
        </div>
        <div class="stat-card" onclick="handleStatCardClick(function(){ openRetiredMembersManager(); })">
          <i class="fas fa-medal"></i>
          <h3>অবসরপ্রাপ্ত সদস্য</h3>
          <div class="value" id="statRetiredCount">০</div>
        </div>
        <div class="stat-card" onclick="handleStatCardClick(function(){ openMemberDirectory(); })">
          <i class="fas fa-hourglass-half"></i>
          <h3>আসন্ন অবসর (১ বছর)</h3>
          <div class="value" id="statUpcomingRetire">০</div>
        </div>
        <div class="stat-card" onclick="handleStatCardClick(function(){ if(hasPerm('APPROVE_REGISTRATIONS')||hasPerm('APPROVE_CHANGES')) openPendingApprovals(); })">
          <i class="fas fa-user-clock"></i>
          <h3>অপেক্ষমাণ নিবন্ধন</h3>
          <div class="value" id="statPendingReg">০</div>
        </div>
        <div class="stat-card" onclick="handleStatCardClick(function(){ if(hasPerm('APPROVE_REGISTRATIONS')||hasPerm('APPROVE_CHANGES')) openPendingApprovals(); })">
          <i class="fas fa-file-pen"></i>
          <h3>পরিবর্তন / ডিলিট আবেদন</h3>
          <div class="value" id="statPendingChanges">০</div>
        </div>
        <div class="stat-card" onclick="handleStatCardClick(function(){ if(hasPerm('MANAGE_MEMBERS')) openTrashManager(); })">
          <i class="fas fa-trash-can-arrow-up"></i>
          <h3>ট্র্যাশ (ডিলিটেড)</h3>
          <div class="value" id="statTrashCount">০</div>
        </div>
      </div>

      <div class="fh-grid">
        <div class="fh-card">
          <h3>
            <span><i class="fas fa-chart-pie"></i> পদ অনুযায়ী জনবল (ডোনাট ও ছক)</span>
            <button class="btn-sm btn-ghost" onclick="handleStatCardClick(function(){ openMemberDirectory(); })">সব সদস্য দেখুন</button>
          </h3>
          <div class="fh-donut-wrap">
            <div class="fh-donut" id="fhRankDonut">
              <div class="fh-donut-hole">
                <strong id="fhDonutTotal">০</strong>
                <span>মোট সদস্য</span>
              </div>
            </div>
            <div class="fh-leg" id="fhRankLeg"></div>
          </div>
          <div style="overflow-x:auto;">
            <table class="fh-tbl">
              <thead>
                <tr><th>পদবী / র‌্যাংক</th><th>মোট</th><th>পুরুষ</th><th>নারী</th></tr>
              </thead>
              <tbody id="fhRankTbody"></tbody>
              <tfoot id="fhRankTfoot"></tfoot>
            </table>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:18px;">
          <div class="fh-card">
            <h3><span><i class="fas fa-building-shield"></i> কর্মস্থল / Unit অনুযায়ী জনবল</span></h3>
            <div class="fh-bars" id="breakdownUnit"></div>
          </div>
          <div class="fh-card">
            <h3><span><i class="fas fa-map-location-dot"></i> ইউনিয়ন ভিত্তিক পরিসংখ্যান (স্থায়ী ঠিকানা)</span></h3>
            <div class="fh-bars" id="breakdownLocation"></div>
          </div>
        </div>
      </div>
    </div>

    <div id="publicDirectoryLockCard" class="glass-panel lock-directory-card">
      <div class="lock-icon-badge"><i class="fas fa-lock"></i></div>
      <h3 class="lock-title">সদস্য ফিল্টার ও ডিরেক্টরি লগইন সুরক্ষিত</h3>
      <p class="muted-copy lock-desc">
        নিরাপত্তা ও তথ্য সুরক্ষার স্বার্থে পুলিশ সদস্যদের ব্যক্তিগত ও চাকুরীরত ডিরেক্টরি শুধুমাত্র নিবন্ধিত সদস্যদের জন্য সংরক্ষিত। সদস্য তালিকা ও PIMS বিবরণী দেখতে ১০ ডিজিটের BP নম্বর দিয়ে লগইন করুন।
      </p>
      <div class="lock-cta">
        <button class="btn-login" onclick="openLoginModal()"><i class="fas fa-right-to-bracket"></i> বিপি নম্বর দিয়ে লগইন করুন</button>
        <button class="btn-signup-nav" onclick="openSignupModal()"><i class="fas fa-user-plus"></i> নতুন সদস্য নিবন্ধন</button>
      </div>
    </div>

    <div class="admin-section" id="adminPanel" style="display:none;">
      <h2 class="quick-action-title">
        <i class="fas fa-grid-2"></i> কুইক অ্যাকশন ও ব্যবস্থাপনা — <span id="displayUserRoleLabel">সদস্য</span>
      </h2>
      <div class="action-buttons-grid" id="actionButtonsGrid"></div>
    </div>

    <div id="admin-content-area" style="margin-top:20px;"></div>
  </main>

  <div class="modal-overlay" id="loginModal">
    <div class="modal-content" style="max-width:430px;padding:26px;">
      <div style="text-align:center;margin-bottom:18px;">
        <img src="<?!= BRAND_LOGO_DATA_URL ?>" alt="DUPMP" class="modal-crest">
        <h2 id="loginModalTitle" class="modal-main-title">১০ ডিজিটের বিপি নম্বর দিয়ে লগইন</h2>
        <p class="muted-copy" style="font-size:12px;">Dumki Upzila Police Member Portal (DUPMP)</p>
      </div>
      <div id="loginFormBox" style="display:flex;flex-direction:column;gap:12px;">
        <div>
          <label class="field-label">বিপি নং (শুধুমাত্র ১০ ডিজিটের সংখ্যা, BP ছাড়া)</label>
          <input type="text" id="loginBp" maxlength="10" inputmode="numeric" pattern="[0-9]{10}" placeholder="যেমন: 9012345678" oninput="sanitizeBpField(this)">
        </div>
        <div>
          <label class="field-label">পাসওয়ার্ড</label>
          <input type="password" id="loginPass" placeholder="পাসওয়ার্ড লিখুন" onkeydown="if(event.key==='Enter') submitLogin()">
        </div>
        <button class="btn-login" id="btnLoginSubmit" style="width:100%;justify-content:center;" onclick="submitLogin(this)">লগইন করুন</button>
        <div style="display:flex;justify-content:space-between;font-size:12px;margin-top:4px;">
          <button type="button" class="link-btn-primary" onclick="toggleForgotPassword(true)">পাসওয়ার্ড ভুলে গেছেন?</button>
          <button type="button" class="link-btn-success" onclick="closeLoginModal();openSignupModal()">নতুন নিবন্ধন করুন</button>
        </div>
      </div>

      <div id="forgotPassBox" style="display:none;flex-direction:column;gap:10px;">
        <p class="muted-copy" style="font-size:12.5px;">আপনার ১০ ডিজিটের BP নম্বর ও মোবাইলের শেষ ৪টি সংখ্যা দিন।</p>
        <input type="text" id="fpBp" maxlength="10" inputmode="numeric" placeholder="১০ ডিজিটের বিপি নম্বর" oninput="sanitizeBpField(this)">
        <input type="text" id="fpMob4" maxlength="4" inputmode="numeric" placeholder="মোবাইল নম্বরের শেষ ৪ সংখ্যা">
        <button class="btn-sm btn-primary" onclick="sendForgotOtp(this)">OTP পাঠান</button>
        <input type="text" id="fpOtp" placeholder="৬ সংখ্যার OTP কোড">
        <input type="password" id="fpNewPass" placeholder="নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)">
        <button class="btn-sm btn-success" onclick="confirmForgotOtp(this)">পাসওয়ার্ড রিসেট করুন</button>
        <button type="button" class="link-btn-muted" onclick="toggleForgotPassword(false)">লগইনে ফিরে যান</button>
      </div>

      <div id="firstSuperSetupBox" style="display:none;flex-direction:column;gap:10px;">
        <p class="warn-copy" style="font-size:12.5px;">প্রথমবার ব্যবহারের জন্য সুপার এডমিন অ্যাকাউন্ট তৈরি করুন (১০ ডিজিটের বিপি নম্বর):</p>
        <input type="text" id="initBp" maxlength="10" inputmode="numeric" placeholder="১০ ডিজিটের বিপি নম্বর (BP ছাড়া)" oninput="sanitizeBpField(this)">
        <input type="text" id="initName" placeholder="পূর্ণ নাম (বাংলায়)">
        <input type="text" id="initMob" placeholder="মোবাইল নম্বর">
        <input type="password" id="initPass" placeholder="শক্তিশালী পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)">
        <button class="btn-login" onclick="submitFirstSuperAdmin(this)">সুপার এডমিন তৈরি করুন</button>
      </div>

      <p id="loginMsg" class="err-copy" style="text-align:center;font-size:12.5px;margin-top:10px;min-height:18px;"></p>
      <div style="text-align:center;margin-top:8px;">
        <button type="button" class="link-btn-muted" onclick="closeLoginModal()">বন্ধ করুন</button>
      </div>
    </div>
  </div>

  <div class="modal-overlay" id="signupModal">
    <div class="modal-content" style="max-width:980px;">
      <div class="modal-header">
        <h3 id="memberEntryModalTitle" style="margin:0;"><i class="fas fa-user-plus"></i> পুলিশ সদস্য PIMS এন্ট্রি ফরম</h3>
        <span class="modal-close-x" onclick="closeSignupModal()">&times;</span>
      </div>
      <div class="scroll-area" id="signupFormBody"></div>
    </div>
  </div>

  <div class="modal-overlay" id="memberDetailModal">
    <div class="modal-content" style="max-width:960px;">
      <div class="modal-header">
        <h3 style="margin:0;"><i class="fas fa-id-card"></i> ব্যক্তিগত তথ্য বিবরণী (PIMS)</h3>
        <span class="modal-close-x" onclick="document.getElementById('memberDetailModal').style.display='none'">&times;</span>
      </div>
      <div class="scroll-area" id="memberDetailBody"></div>
    </div>
  </div>

  <div id="dmToastHost"></div>

  <footer class="app-footer">
    <p class="footer-brand">Dumki Upzila Police Member Portal (DUPMP)</p>
    <p class="footer-sub">পটুয়াখালী জেলা পুলিশ · দুমকি উপজেলা · বাংলাদেশ পুলিশ বান্ধব নিরাপদ ডিজিটাল ডিরেক্টরি</p>
  </footer>

  <?!= include('moreMenu'); ?>
  <?!= include('welcomePopup'); ?>
  <?!= include('birthdayList'); ?>
  <?!= include('messageCenter'); ?>
  <?!= include('downloadManager'); ?>
  <?!= include('premiumMotion'); ?>
  <?!= include('adminPopup'); ?>
  <?!= include('script'); ?>
</body>
</html>`;

const STYLE_HTML = `<style>
  :root {
    --bg-canvas: #060d1b;
    --bg-surface: #0f1a2e;
    --bg-elevated: #162440;
    --bg-input: #0a1222;
    --bg-nav: rgba(10, 18, 34, 0.88);
    --border-hairline: rgba(148, 163, 184, 0.18);
    --border-strong: rgba(59, 130, 246, 0.35);
    --text-primary: #f8fafc;
    --text-secondary: #cbd5e1;
    --text-muted: #94a3b8;
    --accent-blue: #3b82f6;
    --accent-navy: #1e3a8a;
    --accent-gold: #fbbf24;
    --accent-heading: #93c5fd;
    --accent-success: #34d399;
    --accent-danger: #f87171;
    --shadow-card: 0 10px 30px rgba(0, 0, 0, 0.35);
  }
  html[data-theme="light"] {
    --bg-canvas: #f1f5f9;
    --bg-surface: #ffffff;
    --bg-elevated: #f8fafc;
    --bg-input: #ffffff;
    --bg-nav: rgba(255, 255, 255, 0.94);
    --border-hairline: #cbd5e1;
    --border-strong: #93c5fd;
    --text-primary: #0f172a;
    --text-secondary: #1e293b;
    --text-muted: #475569;
    --accent-blue: #1d4ed8;
    --accent-navy: #0f294a;
    --accent-gold: #b45309;
    --accent-heading: #0f294a;
    --accent-success: #047857;
    --accent-danger: #b91c1c;
    --shadow-card: 0 6px 20px rgba(15, 23, 42, 0.07);
  }

  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { color-scheme: dark; }
  html[data-theme="light"], html[data-theme="light"] body { color-scheme: light; }

  body {
    font-family: 'Noto Sans Bengali', 'Noto Sans', sans-serif;
    background: var(--bg-canvas);
    color: var(--text-primary);
    line-height: 1.6;
    overflow-x: hidden;
  }

  #busyScreen {
    display: none; position: fixed; inset: 0; z-index: 99998;
    background: rgba(3, 7, 18, 0.82); backdrop-filter: blur(8px);
    justify-content: center; align-items: center; padding: 20px;
  }
  #busyScreen.on { display: flex; }
  .busy-card {
    background: var(--bg-surface); border: 1px solid var(--accent-gold);
    border-radius: 18px; padding: 26px 32px; text-align: center;
    max-width: 340px; width: 100%; box-shadow: 0 24px 50px rgba(0, 0, 0, 0.6);
  }
  .busy-logo-ring { position: relative; width: 92px; height: 92px; margin: 0 auto 14px; display: grid; place-items: center; }
  .busy-logo-ring::before {
    content: ""; position: absolute; inset: -4px; border-radius: 50%;
    border: 3px solid rgba(59, 130, 246, 0.25);
    border-top-color: #fbbf24; border-right-color: #3b82f6;
    animation: busySpin 0.95s linear infinite;
  }
  .busy-logo-ring img { width: 80px; height: 80px; border-radius: 50%; object-fit: cover; background: #fff; }
  @keyframes busySpin { to { transform: rotate(360deg); } }
  .busy-title { color: var(--accent-gold); font-weight: 700; font-size: 0.98rem; margin-bottom: 4px; }
  .busy-msg { color: var(--text-primary); font-size: 13.5px; font-weight: 600; }
  .busy-sub { color: var(--text-muted); font-size: 11.5px; margin-top: 5px; }

  button.is-busy, .btn-sm.is-busy, .btn-login.is-busy, .btn-signup-nav.is-busy {
    opacity: 0.72 !important; pointer-events: none !important; cursor: wait !important;
  }

  .top-nav {
    display: flex; justify-content: space-between; align-items: center; gap: 16px;
    padding: 10px 24px; background: var(--bg-nav);
    backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--border-hairline);
    position: sticky; top: 0; z-index: 100;
  }
  .brand-logo {
    display: flex; align-items: center; gap: 10px; cursor: pointer;
    font-size: 1.08rem; font-weight: 700; color: var(--text-primary); white-space: nowrap;
  }
  .brand-emblem { width: 38px; height: 38px; border-radius: 50%; object-fit: cover; border: 2px solid #eab308; background: #fff; flex-shrink: 0; }
  .nav-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }

  .btn-login, .btn-tv, .btn-signup-nav, .btn-theme {
    padding: 8px 14px; border-radius: 8px; font-weight: 700; cursor: pointer;
    font-family: 'Noto Sans Bengali', 'Noto Sans', sans-serif; font-size: 13px;
    display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; transition: transform .15s ease, opacity .15s ease;
  }
  .btn-login { background: linear-gradient(135deg, #fbbf24, #d97706); color: #0f172a; border: none; }
  .btn-tv { background: #1e3a8a; color: #ffffff; border: 1px solid rgba(255,255,255,0.16); }
  .btn-signup-nav { background: #047857; color: #ffffff; border: none; }
  .btn-theme { background: var(--bg-elevated); color: var(--text-primary); border: 1px solid var(--border-hairline); }
  .btn-login:hover, .btn-tv:hover, .btn-signup-nav:hover, .btn-theme:hover { transform: translateY(-1px); opacity: 0.94; }

  .hero-banner {
    padding: 24px 20px 16px; text-align: center;
    background: radial-gradient(circle at top, rgba(30, 58, 138, 0.35), transparent 72%);
  }
  html[data-theme="light"] .hero-banner {
    background: radial-gradient(circle at top, rgba(30, 58, 138, 0.09), transparent 72%);
  }
  .police-motto-bar {
    font-size: 12px; font-weight: 700; letter-spacing: 0.04em;
    color: var(--accent-gold); margin-bottom: 6px;
  }
  .hero-banner h1 {
    font-size: clamp(1.5rem, 3.6vw, 2.35rem); margin-bottom: 6px;
    color: var(--text-primary); font-weight: 700; text-wrap: balance;
  }
  .hero-banner p { color: var(--text-muted); font-size: 0.94rem; }

  .stats-container { width: 95%; max-width: 1380px; margin: 16px auto 40px; }
  .grid-layout { display: grid; grid-template-columns: repeat(auto-fit, minmax(205px, 1fr)); gap: 14px; }

  .stat-card {
    background: var(--bg-surface); border: 1px solid var(--border-hairline);
    border-radius: 14px; padding: 18px; position: relative; overflow: hidden; cursor: pointer;
    box-shadow: var(--shadow-card); transition: transform .18s ease, border-color .18s ease;
  }
  .stat-card:hover { transform: translateY(-2px); border-color: var(--accent-blue); }
  .stat-card i { position: absolute; right: 16px; top: 16px; font-size: 1.5rem; opacity: 0.28; color: var(--accent-blue); }
  .stat-card h3 { font-size: 0.87rem; color: var(--text-muted); margin-bottom: 6px; font-weight: 600; padding-right: 24px; }
  .stat-card .value { font-size: 1.65rem; font-weight: 700; color: var(--text-primary); font-variant-numeric: tabular-nums; }
  .highlight-card {
    background: linear-gradient(135deg, #0f294a, #1d4ed8);
    border: 1px solid rgba(251, 191, 36, 0.4); grid-column: 1 / -1; text-align: center;
  }
  .highlight-card h3 { color: #e2e8f0; padding-right: 0; }
  .highlight-card .value, .highlight-card i { color: #ffffff; }

  .gate-banner { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; border: 1px solid var(--border-strong); }
  .gate-brand { display: flex; align-items: center; gap: 14px; }
  .gate-crest { width: 60px; height: 60px; border-radius: 50%; object-fit: cover; border: 2px solid #eab308; background: #fff; flex-shrink: 0; }
  .gate-title { color: var(--text-primary); font-size: 1.12rem; margin-bottom: 3px; }
  .gate-sub, .muted-copy { color: var(--text-muted); }
  .gate-cta { display: flex; gap: 10px; flex-wrap: wrap; }

  .lock-directory-card { margin-top: 20px; text-align: center; padding: 32px 20px; border: 1px dashed var(--accent-gold); }
  .lock-icon-badge {
    width: 60px; height: 60px; border-radius: 50%; background: rgba(234, 179, 8, 0.14);
    border: 1px solid var(--accent-gold); display: grid; place-items: center;
    margin: 0 auto 12px; font-size: 24px; color: var(--accent-gold);
  }
  .lock-title { justify-content: center; color: var(--accent-gold) !important; margin-bottom: 8px; }
  .lock-desc { font-size: 13.5px; max-width: 560px; margin: 0 auto 16px; }
  .lock-cta { display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; }

  .dr-filter-bar {
    display: flex; flex-wrap: wrap; gap: 8px; align-items: center;
    padding: 12px; border-radius: 12px; margin-bottom: 14px;
    background: var(--bg-elevated); border: 1px solid var(--border-hairline);
  }
  .dr-filter-bar input, .dr-filter-bar select { width: auto; min-width: 130px; flex: 1 1 135px; padding: 8px 10px; font-size: 13px; }
  .dr-tenure-box {
    display: flex; gap: 4px; align-items: center; flex: 1 1 250px;
    background: var(--bg-input); border: 1px solid var(--border-hairline); border-radius: 8px; padding: 3px 6px;
  }
  .dr-tenure-box select, .dr-tenure-box input { border: none !important; background: transparent !important; padding: 5px 4px !important; min-width: 55px !important; box-shadow: none !important; }

  .fh-grid { display: grid; grid-template-columns: 1.25fr 1fr; gap: 18px; margin-top: 22px; }
  @media (max-width: 960px) { .fh-grid { grid-template-columns: 1fr; } }
  .fh-card, .glass-panel {
    background: var(--bg-surface); border: 1px solid var(--border-hairline);
    border-radius: 16px; padding: 20px; box-shadow: var(--shadow-card);
  }
  .fh-card h3, .glass-panel h3 {
    color: var(--accent-heading); font-size: 1.05rem; margin-bottom: 14px;
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
  }
  .fh-donut-wrap { display: flex; flex-wrap: wrap; align-items: center; gap: 22px; margin-bottom: 16px; }
  .fh-donut { position: relative; width: 144px; height: 144px; border-radius: 50%; flex-shrink: 0; background: conic-gradient(#334155 0 100%); }
  .fh-donut-hole {
    position: absolute; inset: 24px; border-radius: 50%; background: var(--bg-surface);
    border: 1px solid var(--border-hairline);
    display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;
  }
  .fh-donut-hole strong { font-size: 1.5rem; line-height: 1.1; color: var(--text-primary); font-variant-numeric: tabular-nums; }
  .fh-donut-hole span { font-size: 11px; color: var(--text-muted); }
  .fh-leg { flex: 1; min-width: 190px; display: grid; grid-template-columns: repeat(auto-fill, minmax(145px, 1fr)); gap: 7px 12px; }
  .fh-leg-i { display: flex; align-items: center; gap: 7px; font-size: 12.5px; color: var(--text-secondary); }
  .fh-dot { width: 10px; height: 10px; border-radius: 3px; flex-shrink: 0; }

  .fh-tbl { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 8px; font-variant-numeric: tabular-nums; }
  .fh-tbl th, .fh-tbl td { padding: 8px 10px; border-bottom: 1px solid var(--border-hairline); text-align: center; color: var(--text-primary); }
  .fh-tbl th:first-child, .fh-tbl td:first-child { text-align: left; }
  .fh-tbl thead th { background: var(--bg-elevated); color: var(--text-secondary); position: static; }
  .fh-tbl tfoot td { font-weight: 700; color: var(--accent-gold); background: rgba(234, 179, 8, 0.1); }

  .fh-bars { display: flex; flex-direction: column; gap: 10px; }
  .fh-bar-r { display: flex; flex-direction: column; gap: 4px; padding: 4px 6px; border-radius: 8px; transition: background .15s; }
  .fh-bar-r.clickable:hover { background: var(--bg-elevated); cursor: pointer; }
  .fh-bar-top { display: flex; justify-content: space-between; font-size: 13px; color: var(--text-secondary); font-variant-numeric: tabular-nums; }
  .fh-bar-track { height: 8px; border-radius: 999px; background: var(--bg-elevated); border: 1px solid var(--border-hairline); overflow: hidden; }
  .fh-bar-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #1d4ed8, #eab308); }

  .admin-section { display: none; margin-top: 26px; padding: 22px; background: var(--bg-surface); border-radius: 18px; border: 1px solid var(--border-strong); }
  .quick-action-title { text-align: center; color: var(--accent-heading); margin-bottom: 18px; }
  .action-buttons-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; width: 100%; }
  .btn-action {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    padding: 16px 10px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.12);
    color: #fff; cursor: pointer; transition: transform 0.2s; font-family: 'Noto Sans Bengali', 'Noto Sans', sans-serif; font-weight: 600; min-height: 90px; text-align: center;
  }
  .btn-action i { font-size: 20px; margin-bottom: 7px; }
  .btn-action:hover { transform: translateY(-3px); }

  .modal-overlay {
    display: none; position: fixed; inset: 0; background: rgba(2, 6, 23, 0.82); backdrop-filter: blur(8px);
    z-index: 2000; justify-content: center; align-items: center; padding: 14px; overflow-y: auto;
  }
  .modal-content {
    background: var(--bg-surface); color: var(--text-primary); width: 95%; max-width: 980px;
    border-radius: 18px; max-height: 90vh; overflow: hidden; border: 1px solid var(--border-hairline);
    box-shadow: 0 25px 50px rgba(0, 0, 0, 0.5);
  }
  .modal-header { padding: 14px 22px; background: var(--bg-elevated); border-bottom: 1px solid var(--border-hairline); display: flex; justify-content: space-between; align-items: center; }
  .modal-header h3 { color: var(--text-primary); }
  .modal-close-x { cursor: pointer; font-size: 24px; color: var(--text-muted); }
  .modal-crest { width: 64px; height: 64px; border-radius: 50%; object-fit: cover; border: 2px solid #eab308; background: #fff; }
  .modal-main-title { margin: 8px 0 4px; color: var(--text-primary); font-size: 1.2rem; }
  .scroll-area { padding: 20px; overflow-y: auto; max-height: calc(90vh - 64px); }

  table { width: 100%; border-collapse: separate; border-spacing: 0; font-variant-numeric: tabular-nums; }
  th { background: var(--bg-elevated); color: var(--text-secondary); font-weight: 700; font-size: 0.84rem; padding: 10px 9px; text-align: left; position: sticky; top: 0; z-index: 5; border-bottom: 1px solid var(--border-hairline); }
  td { padding: 9px; border-bottom: 1px solid var(--border-hairline); font-size: 0.88rem; color: var(--text-primary); }
  tr:hover td { background: rgba(59, 130, 246, 0.07); }

  input[type="text"], input[type="password"], input[type="number"], input[type="date"], input[type="email"], select, textarea {
    background: var(--bg-input); border: 1px solid var(--border-hairline); color: var(--text-primary);
    padding: 9px 12px; border-radius: 8px; outline: none; width: 100%;
    font-family: 'Noto Sans Bengali', 'Noto Sans', sans-serif; font-size: 13.5px;
  }
  input[readonly] { background: var(--bg-elevated); color: var(--accent-gold); border-style: dashed; }
  input:focus, select:focus, textarea:focus { border-color: var(--accent-blue); box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2); }
  .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; }
  .field-label { display: block; font-size: 12px; color: var(--text-muted); margin-bottom: 4px; font-weight: 600; }
  .bp-hint { font-size: 11px; color: var(--accent-gold); margin-top: 3px; }

  .pims-tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; border-bottom: 1px solid var(--border-hairline); padding-bottom: 10px; }
  .pims-tab { padding: 8px 14px; border-radius: 8px; border: 1px solid var(--border-hairline); background: var(--bg-elevated); color: var(--text-secondary); cursor: pointer; font-weight: 600; font-size: 12.5px; font-family: 'Noto Sans Bengali', 'Noto Sans', sans-serif; }
  .pims-tab.active { background: var(--accent-navy); color: #fff; border-color: var(--accent-blue); }
  .pims-panel { display: none; }
  .pims-panel.active { display: block; }
  .pims-dyn-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 8px; padding: 10px; background: var(--bg-elevated); border: 1px solid var(--border-hairline); border-radius: 10px; margin-bottom: 8px; align-items: end; }

  .pims-cv { background: var(--bg-elevated); border: 1px solid var(--border-hairline); border-radius: 14px; padding: 16px; }
  .pims-cv-head-table { width: 100%; border-collapse: collapse; border-bottom: 2px solid var(--accent-blue); margin-bottom: 12px; }
  .pims-cv-head-table td { border: none !important; padding: 0 4px 10px; vertical-align: middle; background: transparent !important; }
  .pims-kv-grid { width: 100%; border-collapse: collapse; margin-bottom: 10px; font-size: 12.5px; }
  .pims-kv-grid td { padding: 4px 7px; border: 1px solid var(--border-hairline); vertical-align: top; }
  .pims-kv-grid td.lbl { width: 19%; color: var(--accent-heading); font-weight: 700; background: var(--bg-surface); }
  .pims-kv-grid td.val { width: 31%; color: var(--text-primary); }
  .pims-sec-hdr { background: rgba(59, 130, 246, 0.16); color: var(--accent-heading); font-weight: 700; padding: 5px 10px; border-radius: 6px; margin: 12px 0 6px; font-size: 12.5px; text-align: center; }

  .btn-sm { padding: 6px 12px; border-radius: 8px; border: none; cursor: pointer; font-family: 'Noto Sans Bengali', 'Noto Sans', sans-serif; font-weight: 600; font-size: 12px; display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }
  .btn-primary { background: #1d4ed8; color: #fff; }
  .btn-success { background: #047857; color: #fff; }
  .btn-danger { background: #b91c1c; color: #fff; }
  .btn-warn { background: #b45309; color: #fff; }
  .btn-ghost { background: var(--bg-elevated); color: var(--text-primary); border: 1px solid var(--border-hairline); }

  .dir-sel-bar, .pend-sel-bar {
    display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
    padding: 10px 14px; border-radius: 12px; margin-bottom: 12px;
    background: var(--bg-elevated); border: 1px solid var(--border-strong);
  }
  .chk-wrap {
    width: 17px; height: 17px; accent-color: var(--accent-blue); cursor: pointer; vertical-align: middle; flex-shrink: 0;
  }
  .name-chk-label {
    display: inline-flex; align-items: center; gap: 8px; cursor: pointer; font-weight: 600; color: var(--text-primary);
  }
  .photo-limit-hint {
    font-size: 11px; color: var(--accent-gold); margin-top: 4px; font-weight: 600;
  }
  .chg-diff-list {
    margin: 8px 0 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px;
  }
  .chg-diff-row {
    padding: 8px 10px; border-radius: 9px; background: var(--bg-surface); border: 1px solid var(--border-hairline);
    font-size: 12.5px; line-height: 1.55;
  }
  .chg-diff-lbl {
    font-weight: 700; color: var(--accent-heading); display: inline-block; margin-right: 6px;
  }
  .chg-diff-sub {
    display: flex; flex-direction: column; gap: 3px; margin-top: 4px;
  }
  .chg-diff-old { color: var(--accent-danger); }
  .chg-diff-new { color: var(--accent-success); font-weight: 600; }

  .link-btn-primary { background: none; border: none; color: var(--accent-blue); cursor: pointer; font-weight: 600; }
  .link-btn-success { background: none; border: none; color: var(--accent-success); cursor: pointer; font-weight: 600; }
  .link-btn-muted { background: none; border: none; color: var(--text-muted); cursor: pointer; font-size: 12px; }
  .warn-copy { color: var(--accent-gold); }
  .err-copy { color: var(--accent-danger); }
  .ok-copy { color: var(--accent-success); }

  #dmToastHost { position: fixed; right: 16px; bottom: 20px; z-index: 99999; display: flex; flex-direction: column; gap: 8px; max-width: 340px; }
  .dm-toast { padding: 12px 16px; border-radius: 12px; font-size: 13px; font-weight: 600; background: var(--bg-surface); color: var(--text-primary); border: 1px solid var(--accent-blue); box-shadow: 0 12px 30px rgba(0,0,0,0.4); }
  .dm-toast.err { border-color: #ef4444; color: var(--accent-danger); }
  .dm-toast.ok { border-color: #10b981; color: var(--accent-success); }

  .app-footer { border-top: 1px solid var(--border-hairline); color: var(--text-muted); text-align: center; padding: 26px 16px; margin-top: 40px; font-size: 13px; }
  .footer-brand { color: var(--accent-heading); font-weight: 700; }
  .footer-sub { font-size: 12px; margin-top: 4px; }

  @media (max-width: 768px) {
    .top-nav { padding: 8px 12px; gap: 6px; flex-wrap: wrap; }
    .brand-logo { font-size: 0.9rem; }
    .brand-emblem { width: 32px; height: 32px; }
    .nav-actions { flex-wrap: wrap; gap: 6px; }
    .nav-actions button { padding: 7px 9px; font-size: 11.5px; }
    .grid-layout { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    .stat-card { padding: 14px; }
    .stat-card .value { font-size: 1.35rem; }
  }
</style>`;

const PREMIUM_MOTION_HTML = `<style>
  #pmProgress {
    position: fixed; left: 0; top: 0; height: 3px; width: 100%; z-index: 3000;
    transform-origin: 0 50%; transform: scaleX(0);
    background: linear-gradient(90deg, #1d4ed8, #eab308, #059669); pointer-events: none;
  }
  #pmGreet {
    display: inline-flex; align-items: center; gap: 9px; margin: 0 auto 12px;
    padding: 6px 16px; border-radius: 999px; font-size: 13px;
    color: var(--text-secondary);
    background: var(--bg-surface);
    border: 1px solid var(--border-hairline);
    box-shadow: var(--shadow-card);
  }
  #pmGreet b { color: var(--accent-gold); }
  #pmTop {
    position: fixed; left: 16px; bottom: 18px; z-index: 3400; width: 44px; height: 44px; border-radius: 50%;
    border: 1px solid var(--border-hairline); cursor: pointer; color: #fff; font-size: 18px;
    display: grid; place-items: center; background: #1e3a8a; opacity: 0; pointer-events: none;
    transition: opacity .25s, transform .25s; box-shadow: 0 8px 20px rgba(0,0,0,0.3);
  }
  #pmTop.on { opacity: 1; pointer-events: auto; }
</style>
<script>
(function () {
  var BN = '০১২৩৪৫৬৭৮৯';
  function bn(v) { return String(v).replace(/\\d/g, function (d) { return BN[d]; }); }
  function boot() {
    var pr = document.createElement('div'); pr.id = 'pmProgress'; document.body.appendChild(pr);
    var h1 = document.querySelector('.hero-banner h1');
    if (h1 && !document.getElementById('pmGreet')) {
      var g = document.createElement('div'); g.id = 'pmGreet'; g.innerHTML = '<span></span>';
      var w = document.createElement('div'); w.style.textAlign = 'center'; w.appendChild(g);
      h1.parentNode.insertBefore(w, h1);
      var DAYS = ['রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার'];
      var MON = ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
      function paint() {
        var d = new Date(), h = d.getHours(), hh = h % 12 || 12, mm = ('0' + d.getMinutes()).slice(-2);
        var hi = h < 5 ? 'শুভ রাত্রি' : h < 12 ? 'শুভ সকাল' : h < 15 ? 'শুভ দুপুর' : h < 18 ? 'শুভ বিকাল' : 'শুভ সন্ধ্যা';
        g.querySelector('span').innerHTML = '<b>' + hi + '</b> · ' + DAYS[d.getDay()] + ', ' + bn(d.getDate()) + ' ' + MON[d.getMonth()] + ' ' + bn(d.getFullYear()) + ' · ' + bn(hh + ':' + mm);
      }
      paint(); setInterval(paint, 30000);
    }
    var topBtn = document.createElement('button'); topBtn.id = 'pmTop'; topBtn.type = 'button'; topBtn.innerHTML = '↑';
    topBtn.onclick = function () { window.scrollTo({ top: 0, behavior: 'smooth' }); };
    document.body.appendChild(topBtn);
    window.addEventListener('scroll', function () {
      var h = document.documentElement, max = h.scrollHeight - h.clientHeight, y = window.pageYOffset || 0;
      pr.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
      topBtn.classList.toggle('on', y > 450);
    }, { passive: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
</script>`;

export const HTML_SHELL_FILES: GasFileEntry[] = [
  {
    filename: 'index.html',
    gasType: 'HTML',
    summary: 'বাংলাদেশ পুলিশ বান্ধব হিরো ব্যানার, ১০-ডিজিট বিপি লগইন, এবং স্থায়ী ইউনিয়নভিত্তিক পরিসংখ্যান কার্ড।',
    content: INDEX_HTML
  },
  {
    filename: 'style.html',
    gasType: 'HTML',
    summary: 'সম্পূর্ণ ডার্ক ও লাইট মোড CSS ভেরিয়েবল — লাইট মোডে শতভাগ স্পষ্ট ও উচ্চ কনট্রাস্ট নিশ্চিত করে।',
    content: STYLE_HTML
  },
  {
    filename: 'premiumMotion.html',
    gasType: 'HTML',
    summary: 'লাইট ও ডার্ক উভয় মোডে স্পষ্ট অভিবাদন, স্ক্রল প্রগ্রেস ও টপ বাটন।',
    content: PREMIUM_MOTION_HTML
  }
];
