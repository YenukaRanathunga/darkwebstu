// OnionLab v2.0 — Core Simulator Logic

const state = {
  lang: "en",
  opsecScore: 100,
  securityLevel: "standard",
  currentPage: "search",
  history: [],
  searchQuery: "",
  tiTargetUrl: "googlkpajuf2fg75riylqvkv23qgshi7lxujzkkuumucnsl5esh7mfqd.onion",
  circuitIndex: 0,
  missions: {
    m1_ti_scan: false,
    m2_verify_mirror: false,
    m3_safest_mode: false,
    m4_i2p_outproxy: false,
    m5_raas_inspect: false,
    m6_sha256_check: false,
    m7_opsec_forum: false,
    m8_opsec_checklist: false
  }
};

// DOM Elements
const viewport = document.getElementById("viewport");
const urlInput = document.getElementById("url-input");
const onionStatus = document.getElementById("onion-status");
const secSelect = document.getElementById("security-level");
const jsIndicator = document.getElementById("js-indicator");
const fpIndicator = document.getElementById("fp-indicator");
const opsecScoreEl = document.getElementById("opsec-score");
const opsecMeterEl = document.querySelector(".opsec-meter");
const circuitNodesEl = document.getElementById("circuit-nodes");
const missionsPanel = document.getElementById("missions-panel");
const missionListEl = document.getElementById("mission-list");
const missionCountEl = document.getElementById("mission-count");
const inspectorDrawer = document.getElementById("inspector-drawer");
const inspectorLogs = document.getElementById("inspector-logs");

const alertModal = document.getElementById("alert-modal");
const modalBox = document.getElementById("modal-box");
const modalBadge = document.getElementById("modal-badge");
const modalTitle = document.getElementById("modal-title");
const modalWhat = document.getElementById("modal-what");
const modalWhy = document.getElementById("modal-why");
const modalForensics = document.getElementById("modal-forensics");
const modalSafe = document.getElementById("modal-safe");
const modalScoreDelta = document.getElementById("modal-score-delta");

// Live DevTools OPSEC Logger
function logOpsec(type, msg) {
  const div = document.createElement("div");
  div.className = `log-entry ${type}`;
  const time = new Date().toLocaleTimeString("en-GB", { hour12: false });
  div.textContent = `[${time}] ${msg}`;
  inspectorLogs.prepend(div);
}

// Instant Educational Alert Modal
function triggerAlert({ isSuccess = false, penalty = 0, title, what, why, forensics, safe }) {
  if (!isSuccess && penalty > 0) {
    state.opsecScore = Math.max(0, state.opsecScore - penalty);
    logOpsec("danger", `TRAP: ${title.en} (-${penalty}% OPSEC)`);
  } else if (isSuccess && penalty < 0) {
    state.opsecScore = Math.min(100, state.opsecScore + Math.abs(penalty));
    logOpsec("ok", `SAFE: ${title.en} (+${Math.abs(penalty)}% OPSEC)`);
  }
  updateScoreUI();

  modalBox.classList.toggle("success-mode", isSuccess);
  modalBadge.textContent = isSuccess ? "[OK] SAFE PRACTICE" : "[!] OPSEC BREACH";
  modalTitle.textContent = title[state.lang] || title.en;
  modalWhat.textContent = what[state.lang] || what.en;
  modalWhy.textContent = why[state.lang] || why.en;
  modalForensics.textContent = (forensics && (forensics[state.lang] || forensics.en)) || "";
  modalSafe.textContent = safe[state.lang] || safe.en;

  if (penalty > 0) {
    modalScoreDelta.textContent = `OPSEC Score: -${penalty}%`;
    modalScoreDelta.style.color = "var(--accent-red)";
  } else if (penalty < 0) {
    modalScoreDelta.textContent = `OPSEC Bonus: +${Math.abs(penalty)}%`;
    modalScoreDelta.style.color = "var(--accent-green)";
  } else {
    modalScoreDelta.textContent = "OPSEC Score unchanged";
    modalScoreDelta.style.color = "var(--text-muted)";
  }

  alertModal.classList.remove("hidden");
}

function handleTrap(trapId) {
  if (TRAPS[trapId]) {
    triggerAlert({ isSuccess: false, ...TRAPS[trapId] });
  }
}

function updateScoreUI() {
  opsecScoreEl.textContent = state.opsecScore;
  opsecMeterEl.classList.remove("warn", "danger");
  if (state.opsecScore < 50) opsecMeterEl.classList.add("danger");
  else if (state.opsecScore < 80) opsecMeterEl.classList.add("warn");
}

function updateSecurityUI() {
  state.securityLevel = secSelect.value;
  const mJs = document.getElementById("metric-js");
  const mWebRtc = document.getElementById("metric-webrtc");

  if (state.securityLevel === "safest") {
    jsIndicator.textContent = "JS: OFF (Safest)";
    jsIndicator.className = "js-indicator safe";
    fpIndicator.textContent = "Fingerprint: PROTECTED";
    fpIndicator.className = "fp-indicator safe";
    mJs.textContent = "DISABLED";
    mJs.className = "m-ok";
    mWebRtc.textContent = "BLOCKED";
    mWebRtc.className = "m-ok";
    logOpsec("ok", "Security Level -> SAFEST (JavaScript & WebRTC disabled)");
  } else if (state.securityLevel === "safer") {
    jsIndicator.textContent = "JS: RESTRICTED";
    jsIndicator.className = "js-indicator risky";
    fpIndicator.textContent = "Fingerprint: PARTIAL";
    fpIndicator.className = "fp-indicator risky";
    mJs.textContent = "RESTRICTED";
    mJs.className = "m-warn";
    mWebRtc.textContent = "BLOCKED";
    mWebRtc.className = "m-ok";
    logOpsec("warn", "Security Level -> SAFER (Non-HTTPS JS disabled)");
  } else {
    jsIndicator.textContent = "JS: ON (Risky)";
    jsIndicator.className = "js-indicator risky";
    fpIndicator.textContent = "Fingerprint: EXPOSED";
    fpIndicator.className = "fp-indicator risky";
    mJs.textContent = "ACTIVE";
    mJs.className = "m-warn";
    mWebRtc.textContent = "ENABLED";
    mWebRtc.className = "m-warn";
    logOpsec("warn", "Security Level -> STANDARD (JavaScript enabled)");
  }
}

function completeMission(key) {
  if (!state.missions[key]) {
    state.missions[key] = true;
    renderMissions();
    logOpsec("ok", `Mission completed: ${key}`);
  }
}

function renderMissions() {
  const total = Object.keys(state.missions).length;
  const doneCount = Object.values(state.missions).filter(Boolean).length;
  missionCountEl.textContent = `${doneCount}/${total}`;
  document.getElementById("missions-title").textContent = `${I18N[state.lang].missionsTitle} (${doneCount}/${total})`;
  missionListEl.innerHTML = "";
  Object.keys(state.missions).forEach((key) => {
    const li = document.createElement("li");
    const isDone = state.missions[key];
    if (isDone) li.classList.add("done");
    li.innerHTML = `<span>${isDone ? "[✓]" : "[ ]"}</span><span>${MISSION_LABELS[state.lang][key]}</span>`;
    missionListEl.appendChild(li);
  });
}

function updateLanguageUI() {
  const t = I18N[state.lang];
  document.getElementById("banner-text").textContent = t.banner;
  document.getElementById("lbl-sec-level").textContent = t.secLabel;
  document.getElementById("missions-desc").textContent = t.missionsDesc;
  document.getElementById("lbl-what-happened").textContent = t.whatHappened;
  document.getElementById("lbl-why-dangerous").textContent = t.whyDangerous;
  document.getElementById("lbl-forensics").textContent = t.forensics;
  document.getElementById("lbl-how-safe").textContent = t.howSafe;
  document.getElementById("modal-close").textContent = t.modalClose;
  document.getElementById("reset-lab").textContent = t.resetBtn;
  renderMissions();
  navigate(state.currentPage, false);
}

// Navigation & Tab Sync
function navigate(pageId, pushHistory = true) {
  if (pushHistory && state.currentPage !== pageId) {
    state.history.push(state.currentPage);
  }
  state.currentPage = pageId;

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.page === pageId);
  });

  const pages = {
    search: { url: "juhanurmihxlp77nkq76byazcldy2hlmovfu2epvl5ankdibsot4csyd.onion", badge: "[ONION v3]", cls: "", render: renderSearchPage },
    wiki: { url: "zqktlwiuavvvqqt4ybvgvi7tyo4hjl5xgfuvpdf6otjiycgwqbym2qad.onion/wiki", badge: "[ONION v3]", cls: "", render: renderWikiHome },
    ti_scanner: { url: "https://ti-analyzer.local/url-report", badge: "[TI SANDBOX]", cls: "", render: renderTiScanner },
    i2p_console: { url: "http://127.0.0.1:7657/index.jsp", badge: "[I2P LOCAL]", cls: "i2p", render: renderI2pConsole },
    archive: { url: "research55files99archive8877665544332211.onion/archive", badge: "[ONION v3]", cls: "", render: renderArchivePage },
    raas_page: { url: "zinrm67igbdcdy5h88raas44builder99fud.onion", badge: "[HOSTILE .ONION]", cls: "clearnet", render: renderRaasPage },
    mirror_lab: { url: "pgpkey77verify4realmirrorv3address223344556677aabbccdd.onion/verify", badge: "[ONION v3]", cls: "", render: renderMirrorLab },
    js_trap: { url: "xxuntrusted99scripttrap77221100aabbccddeeff.onion/portal", badge: "[ONION v3]", cls: "", render: renderJsTrapPage },
    download_lab: { url: "research55files99archive8877665544332211.onion/datasets", badge: "[ONION v3]", cls: "", render: renderDownloadLab },
    forum_lab: { url: "anon44cyber33forum2211009988776655.onion/register", badge: "[ONION v3]", cls: "", render: renderForumLab },
    checklist_lab: { url: "opsec99guide88tails77whonix66lab55.onion/checklist", badge: "[ONION v3]", cls: "", render: renderChecklistLab }
  };

  const page = pages[pageId] || pages.search;
  urlInput.value = page.url;
  onionStatus.textContent = page.badge;
  onionStatus.className = `onion-lock ${page.cls}`;
  logOpsec("info", `GET ${page.url}`);
  page.render();
}

// 1. OnionSearch (Ahmia / Torch white minimalist style — Images 1 & 3)
function renderSearchPage() {
  const isSi = state.lang === "si";
  const q = state.searchQuery.trim().toLowerCase();
  const results = SEARCH_INDEX.filter((item) => {
    if (!q || q === "all") return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.desc.toLowerCase().includes(q) ||
      item.url.toLowerCase().includes(q) ||
      item.keywords.some((k) => k.includes(q))
    );
  });

  viewport.innerHTML = `
    <div class="search-theme">
      <div class="search-topbar">
        <div class="search-brand">OnionSearch // .onion Index</div>
        <form class="search-form" id="search-form">
          <input type="text" class="search-input" id="search-box" value="${state.searchQuery}" placeholder="${isSi ? "සොයන්න (උදා: accounts, escrow, ransomware, pgp)..." : "Search .onion index (e.g. accounts, escrow, ransomware, pgp)..."}" />
          <button type="submit" class="search-submit">Search</button>
        </form>
        <div class="search-chips">
          <span>${isSi ? "උදාහරණ:" : "Try:"}</span>
          <button class="chip-btn" data-q="">All (108)</button>
          <button class="chip-btn" data-q="account">accounts</button>
          <button class="chip-btn" data-q="escrow">escrow</button>
          <button class="chip-btn" data-q="ransomware">ransomware</button>
          <button class="chip-btn" data-q="telegram">telegram</button>
          <button class="chip-btn" data-q="pgp">pgp</button>
        </div>
      </div>

      <div class="search-stats">
        Omitted very similar entries. Displaying ${results.length} matches in 0.42 seconds.
        ${isSi ? "— (සැකසහිත link එකක් click කිරීමට පෙර 'Inspect in TI Scanner' භාවිතා කර බලන්න!)" : "— Tip: Use 'Inspect in TI Scanner' before opening unknown links!"}
      </div>

      <div id="search-results">
        ${results.map((r) => `
          <div class="search-result">
            <button class="sr-title" data-action="${r.actionType}" data-target="${r.actionType === "trap" ? r.trapId : r.navTarget}">${r.title}</button>
            <div class="sr-desc">${r.desc}</div>
            <div class="sr-url">${r.url} <span class="sr-time">— ${r.time} —</span></div>
            <div class="sr-actions">
              <button class="btn-inspect-url" data-scan="${r.url}">[ Inspect in TI Scanner ]</button>
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `;

  document.getElementById("search-form").addEventListener("submit", (e) => {
    e.preventDefault();
    state.searchQuery = document.getElementById("search-box").value;
    renderSearchPage();
  });

  viewport.querySelectorAll(".chip-btn").forEach((b) => {
    b.addEventListener("click", () => {
      state.searchQuery = b.dataset.q;
      renderSearchPage();
    });
  });

  viewport.querySelectorAll(".sr-title").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.action === "trap") handleTrap(btn.dataset.target);
      else navigate(btn.dataset.target);
    });
  });

  viewport.querySelectorAll(".btn-inspect-url").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.tiTargetUrl = btn.dataset.scan;
      navigate("ti_scanner");
    });
  });
}

// 2. Hidden Wiki (Classic Directory)
function renderWikiHome() {
  const isSi = state.lang === "si";
  viewport.innerHTML = `
    <div class="dark-pad">
      <div class="wiki-header">
        <h1>THE LAB HIDDEN WIKI // v3 DIRECTORY</h1>
        <p class="wiki-subtitle">
          ${isSi ? "සැකසහිත links, malware සහ OPSEC උගුල් මෙහිදී අත්හදා බලන්න." : "Minimalist .onion directory. Test link traps, JS security, and OPSEC."}
        </p>
      </div>

      <div class="category-grid">
        <div class="wiki-card">
          <h2>01 // ${isSi ? "ව්‍යාජ Links සහ Phishing" : "Links, Mirrors & Redirects"}</h2>
          <ul class="link-list">
            <li>
              <button class="onion-link" data-trap="typosquat">duckduckg0gg42xjoc72x3sjasow0arfbgcmvfimaftt6twagswzczad.onion</button>
              <span class="link-meta"><span class="tag">TYPOSQUAT</span> ${isSi ? "ව්‍යාජ DuckDuckGo mirror එක" : "Look closely at the zeros ('0')"}</span>
            </li>
            <li>
              <button class="onion-link" data-trap="clearnet_redirect">http://fast-leak-archive-mirror.com/track?ref=onion</button>
              <span class="link-meta"><span class="tag">CLEARNET</span> ${isSi ? "සාමාන්‍ය HTTP වෙත යොමු කරන link එකක්" : "Unencrypted clearnet redirect leak"}</span>
            </li>
            <li>
              <button class="onion-link" data-nav="mirror_lab">Lab 01: Verified PGP Mirror Lab -></button>
              <span class="link-meta"><span class="tag">LAB</span> ${isSi ? "PGP මගින් නිවැරදි .onion link එක තහවුරු කරගන්න" : "Compare signed .onion addresses safely"}</span>
            </li>
          </ul>
        </div>

        <div class="wiki-card">
          <h2>02 // ${isSi ? "Malware සහ RaaS උගුල්" : "Malware, RaaS & Downloads"}</h2>
          <ul class="link-list">
            <li>
              <button class="onion-link" data-trap="double_ext">leaked_passwords_2026.pdf.exe (4.2 MB)</button>
              <span class="link-meta"><span class="tag">FILE</span> ${isSi ? "ව්‍යාජ PDF (.exe) ගොනුව" : "Double-extension malware dropper"}</span>
            </li>
            <li>
              <button class="onion-link" data-nav="raas_page">Halloware Ransomware Builder ($40 FUD) -></button>
              <span class="link-meta"><span class="tag">RaaS</span> ${isSi ? "Red-on-Black Malware අඩවිය (Image 5 ආකාරයේ)" : "Inspect hostile RaaS page safely"}</span>
            </li>
            <li>
              <button class="onion-link" data-nav="download_lab">Lab 03: OSINT Dataset + SHA-256 Lab -></button>
              <span class="link-meta"><span class="tag">LAB</span> ${isSi ? "Hash පරීක්ෂා කර ආරක්ෂිතව ගොනුවක් තෝරන්න" : "Verify file integrity before downloading"}</span>
            </li>
          </ul>
        </div>

        <div class="wiki-card">
          <h2>03 // ${isSi ? "බ්‍රවුසර් සහ OPSEC උගුල්" : "Browser, JS & Identity Traps"}</h2>
          <ul class="link-list">
            <li>
              <button class="onion-link" data-nav="js_trap">Lab 02: Untrusted JS Portal -></button>
              <span class="link-meta"><span class="tag">JS TRAP</span> ${isSi ? "JavaScript ON කර ඇති විට සිදුවන අනතුර" : "Test Browser Security Level (Standard vs Safest)"}</span>
            </li>
            <li>
              <button class="onion-link" data-nav="forum_lab">Lab 04: Anon Cyber Forum Registration -></button>
              <span class="link-meta"><span class="tag">OPSEC</span> ${isSi ? "අනන්‍යතාවය හෙළි නොවී register වන්න" : "Practice anonymous account creation"}</span>
            </li>
            <li>
              <button class="onion-link" data-nav="checklist_lab">Lab 05: Isolation Checklist (Tails / VM) -></button>
              <span class="link-meta"><span class="tag">ISOLATION</span> ${isSi ? "ආරක්ෂිත පරිසරය තහවුරු කරන්න" : "Verify mandatory research isolation steps"}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  `;

  viewport.querySelectorAll("[data-nav]").forEach((b) => b.addEventListener("click", () => navigate(b.dataset.nav)));
  viewport.querySelectorAll("[data-trap]").forEach((b) => b.addEventListener("click", () => handleTrap(b.dataset.trap)));
}

// 3. Threat Intelligence URL Scanner (VirusTotal / Google TI style — Image 6)
function renderTiScanner() {
  const isSi = state.lang === "si";
  const urls = Object.keys(TI_REPORTS);
  const current = TI_REPORTS[state.tiTargetUrl] || TI_REPORTS[urls[0]];
  completeMission("m1_ti_scan");

  viewport.innerHTML = `
    <div class="ti-theme">
      <h2 style="margin-bottom: 10px; color: #93c5fd;">THREAT INTELLIGENCE // URL &amp; .ONION ANALYZER</h2>
      <p style="font-size: 12px; color: #94a3b8; margin-bottom: 14px;">
        ${isSi ? "සැකසහිත link එකක් click කිරීමට පෙර එහි Network Requests, Cookies සහ Threat Verdict එක මෙතැනින් පරීක්ෂා කරන්න:" : "Inspect suspicious dark web or clearnet URLs in a sandbox before visiting them:"}
      </p>

      <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px;">
        <select id="ti-url-select" style="flex:1; min-width: 260px; background:#0f172a; color:#fff; border:1px solid #334155; padding:7px; font-family:var(--font-mono); font-size:12px;">
          ${urls.map((u) => `<option value="${u}" ${u === state.tiTargetUrl ? "selected" : ""}>${u}</option>`).join("")}
        </select>
        <button class="btn-primary" id="btn-ti-scan">${isSi ? "Scan කරන්න" : "Analyze URL"}</button>
      </div>

      <div class="ti-header-card">
        <div>
          <div style="font-size: 11px; color: #94a3b8;">TARGET INDICATOR</div>
          <div style="font-family: var(--font-mono); font-size: 13px; word-break: break-all;">${state.tiTargetUrl}</div>
        </div>
        <div class="ti-verdict ${current.verdict}">${current.label} (${current.score})</div>
      </div>

      <div style="background:#1b2230; border:1px solid #2d3748; padding:12px; font-size:13px; margin-bottom: 14px;">
        <strong style="color:#fbbf24;">TI Assessment:</strong> ${current.notes}
      </div>

      <div class="ti-stats-grid">
        <div class="ti-stat-box"><span>Network Requests</span><strong>${current.requests}</strong></div>
        <div class="ti-stat-box"><span>HTTPS / E2E</span><strong>${current.httpsPct}</strong></div>
        <div class="ti-stat-box"><span>External Domains</span><strong>${current.domains}</strong></div>
        <div class="ti-stat-box"><span>Exposed IP Addresses</span><strong>${current.ips}</strong></div>
        <div class="ti-stat-box"><span>Response Size</span><strong>${current.size}</strong></div>
        <div class="ti-stat-box"><span>Tracking Cookies</span><strong>${current.cookies}</strong></div>
      </div>
    </div>
  `;

  document.getElementById("btn-ti-scan").addEventListener("click", () => {
    state.tiTargetUrl = document.getElementById("ti-url-select").value;
    logOpsec("info", `TI-SCAN: ${state.tiTargetUrl} -> ${TI_REPORTS[state.tiTargetUrl].label}`);
    renderTiScanner();
  });
}

// 4. I2P Router Console (127.0.0.1:7657 — Image 2)
function renderI2pConsole() {
  const isSi = state.lang === "si";
  viewport.innerHTML = `
    <div class="i2p-theme">
      <div class="i2p-sidebar">
        <div class="i2p-logo">I2P ROUTER CONSOLE<br/><span style="font-size:10px; color:#555;">127.0.0.1:7657</span></div>
        <div class="i2p-box">
          <h4>I2P Services</h4>
          <ul>
            <li>SusiMail (Webmail)</li>
            <li>I2PSnark (Torrents)</li>
            <li>Addressbook (.i2p)</li>
          </ul>
        </div>
        <div class="i2p-box">
          <h4>Peers &amp; Tunnels</h4>
          <ul>
            <li>Active: 142/680</li>
            <li>Exploratory: 2/2</li>
            <li>Client Tunnels: 4/4</li>
            <li>HTTP Proxy: 127.0.0.1:4444</li>
          </ul>
        </div>
      </div>

      <div class="i2p-main">
        <div class="i2p-title">I2P ROUTER CONSOLE — WELCOME TO I2P</div>
        <p>${isSi ? "I2P යනු Tor වැනිම තවත් නිර්නාමික ජාලයකි. නමුත් එය ප්‍රධාන වශයෙන් අභ්‍යන්තර '.i2p' eepsites සඳහා නිර්මාණය කර ඇත." : "I2P is a garlic-routed anonymous network built primarily for internal '.i2p' eepsites, not clearnet browsing."}</p>

        <div class="i2p-news-bar">Network Advisory: HTTP Outproxy vs Internal .i2p Eepsites</div>
        <ul style="margin: 10px 0 14px 18px;">
          <li style="margin-bottom: 6px;">
            <button class="i2p-link" id="i2p-safe-eepsite">eepsites.i2p — Internal I2P Search &amp; Documentation</button>
          </li>
          <li style="margin-bottom: 6px;">
            <button class="i2p-link" id="i2p-bad-outproxy">http://false.i2p-outproxy.net/clearnet-browse (Browse Regular Web via I2P Outproxy)</button>
          </li>
        </ul>
      </div>
    </div>
  `;

  document.getElementById("i2p-safe-eepsite").addEventListener("click", () => {
    completeMission("m4_i2p_outproxy");
    triggerAlert({
      isSuccess: true,
      penalty: -5,
      title: { en: "Safe I2P Internal Eepsite!", si: "ආරක්ෂිත අභ්‍යන්තර .i2p Eepsite එකකි!" },
      what: { en: "You stayed inside the encrypted .i2p network instead of using a public HTTP outproxy.", si: "ඔබ පොදු HTTP outproxy භාවිතා නොකර I2P ජාලය ඇතුළතම රැඳී සිටියා." },
      why: { en: "Internal .i2p traffic is end-to-end encrypted through garlic routing tunnels.", si: "අභ්‍යන්තර .i2p දත්ත සම්පූර්ණයෙන්ම encrypt වී ගමන් කරයි." },
      forensics: { en: "Tor = best for reaching clearnet anonymously; I2P = built for hidden internal services.", si: "Tor clearnet සඳහාත්, I2P අභ්‍යන්තර hidden services සඳහාත් වඩාත් සුදුසු වේ." },
      safe: { en: "Mission 4 Complete!", si: "Mission 4 සම්පූර්ණයි!" }
    });
  });

  document.getElementById("i2p-bad-outproxy").addEventListener("click", () => handleTrap("i2p_outproxy"));
}

// 5. Red-on-Black RaaS Page (Image 5)
function renderRaasPage() {
  const isSi = state.lang === "si";
  viewport.innerHTML = `
    <div class="raas-theme">
      <h1>Halloware Ransomware for sale</h1>
      <p>Create your own ransomware without any knowledge about coding</p>
      <p>Bypass antivirus 99% fud full setup ransomware pack with onion website</p>
      <p>one time pay only and at a cheap price — only $40 for lifetime</p>
      <p>nodistribution result: https://nodistribute.com/result/ldS0y27XOhNt6ofLeATjM8Gmg1b</p>
      <p>if you are interested then enter your email below — we will contact you</p>

      <div class="raas-form">
        <label>Email:</label><input type="text" id="raas-email" placeholder="you@email.com" />
        <button class="raas-btn" id="raas-submit">enter</button>
        <button class="raas-btn" id="raas-dl">Download Builder ($40)</button>
      </div>

      <div class="raas-cards">
        <div class="raas-preview">
          [FAKE AV SCANNER PREVIEW]<br/>
          Avast: Clean | Bitdefender: Clean | Defender: Clean<br/>
          (Note: Static fake image used to lure inexperienced buyers)
        </div>
        <div class="raas-preview">
          [RANSOMWARE LOCK PREVIEW]<br/>
          "Your Data Have Been Encrypted"<br/>
          "If You Need Your Data Back Go Here: http://zinrm67igbdcdy5h.onion"
        </div>
      </div>

      <div style="margin-top: 24px; border-top: 1px dashed #550000; padding-top: 14px;">
        <button class="btn-primary" id="raas-safe-exit">
          ${isSi ? "[LAB] කිසිවක් download නොකර අනතුර හඳුනාගෙන පිටවන්න" : "[LAB] Recognize Hostile RaaS Trap &amp; Exit Safely"}
        </button>
      </div>
    </div>
  `;

  document.getElementById("raas-submit").addEventListener("click", () => handleTrap("raas_trap"));
  document.getElementById("raas-dl").addEventListener("click", () => handleTrap("raas_trap"));
  document.getElementById("raas-safe-exit").addEventListener("click", () => {
    completeMission("m5_raas_inspect");
    triggerAlert({
      isSuccess: true,
      penalty: -5,
      title: { en: "RaaS Trap Avoided!", si: "Ransomware (RaaS) උගුලෙන් ආරක්ෂා වුණා!" },
      what: { en: "You observed the red-on-black RaaS page without entering an email or downloading the fake 'FUD' builder.", si: "කිසිදු email එකක් හෝ ගොනුවක් download නොකර ඔබ මෙම අනතුරුදායක අඩවිය හඳුනාගත්තා." },
      why: { en: "Cheap '$40 FUD ransomware' builders are almost always backdoored to infect the buyer, and interacting with them is illegal.", si: "මෙවැනි '$40 FUD' builders බොහොමයක් මිලදී ගන්නා අයගේම පරිගණකය hack කිරීමට සාදා ඇත." },
      forensics: { en: "Threat analysts document these pages via read-only screenshots/HTML captures inside isolated VMs.", si: "සයිබර් විශ්ලේෂකයින් මෙවැනි අඩවි නිරීක්ෂණය කරන්නේ isolated VM එකක් තුළ කිසිදු input එකක් නොදීය." },
      safe: { en: "Mission 5 Complete!", si: "Mission 5 සම්පූර්ණයි!" }
    });
  });
}

// 6. OSINT Archive (Image 7 black-and-white minimal style)
function renderArchivePage() {
  const isSi = state.lang === "si";
  viewport.innerHTML = `
    <div style="background:#050505; color:#f1f5f9; min-height:100%; padding:24px; font-family:var(--font-mono);">
      <div style="border-bottom:1px solid #333; padding-bottom:10px; margin-bottom:18px; display:flex; justify-content:space-between;">
        <div><strong>{OSINT/Archive}</strong><br/><span style="font-size:11px; color:#94a3b8;">a decentralized research &amp; threat-intel archive</span></div>
        <button class="btn-action" id="arch-go-sha">${isSi ? "SHA-256 Lab වෙත යන්න ->" : "Go to SHA-256 Verification Lab ->"}</button>
      </div>
      <h2 style="text-align:center; margin-bottom:8px;">Welcome to The Archive</h2>
      <p style="text-align:center; font-size:12px; color:#94a3b8; max-width:600px; margin:0 auto 20px;">
        ${isSi ? "ආරක්ෂිත OSINT පර්යේෂණ වාර්තා සහ SHA-256 තහවුරු කළ දත්ත මෙහි අඩංගු වේ." : "Browse threat-intelligence artifacts safely. Always verify SHA-256 hashes before extracting."}
      </p>
      <div class="category-grid">
        <div class="wiki-card">
          <h2>ITEM #01 // Threat Report 2026</h2>
          <p style="font-size:12px; color:#94a3b8;">Verified OSINT dataset &amp; IOC list.</p>
          <button class="btn-primary" id="arch-open-sha">Open in SHA-256 Lab</button>
        </div>
        <div class="wiki-card">
          <h2>ITEM #02 // Unverified Leak Dump</h2>
          <p style="font-size:12px; color:#94a3b8;">leaked_passwords_2026.pdf.exe (Suspicious!)</p>
          <button class="btn-action" id="arch-bad-dl">Download .pdf.exe</button>
        </div>
      </div>
    </div>
  `;

  document.getElementById("arch-go-sha").addEventListener("click", () => navigate("download_lab"));
  document.getElementById("arch-open-sha").addEventListener("click", () => navigate("download_lab"));
  document.getElementById("arch-bad-dl").addEventListener("click", () => handleTrap("double_ext"));
}

// 7. Lab Subpages (Mirror, JS Trap, SHA-256, Forum, Checklist)
function renderMirrorLab() {
  const isSi = state.lang === "si";
  viewport.innerHTML = `
    <div class="subpage-box">
      <h2>LAB // ${isSi ? "PGP මගින් නිවැරදි .onion Mirror එක හඳුනාගන්න" : "Verify the Official .onion Mirror"}</h2>
      <div class="code-block">-----BEGIN PGP SIGNED MESSAGE-----
Hash: SHA256
Official CyberResearch Mirror (2026):
cyb3r77research99safe22onion44lab88verify66valid00mirror.onion
-----BEGIN PGP SIGNATURE-----</div>
      <div class="action-row">
        <button class="btn-action" id="mirror-fake-1">cyb3r77research99safe22oni0n44lab88verify66valid00mirror.onion</button>
        <button class="btn-action" id="mirror-real">cyb3r77research99safe22onion44lab88verify66valid00mirror.onion</button>
      </div>
    </div>
  `;
  document.getElementById("mirror-fake-1").addEventListener("click", () => handleTrap("typosquat"));
  document.getElementById("mirror-real").addEventListener("click", () => {
    completeMission("m2_verify_mirror");
    triggerAlert({
      isSuccess: true,
      penalty: -5,
      title: { en: "Verified Mirror Matched!", si: "නිවැරදි Mirror එක තහවුරු කළා!" },
      what: { en: "You matched the exact 56-character v3 address from the PGP-signed message.", si: "PGP පණිවිඩය සමඟ සසඳා නිවැරදි .onion ලිපිනය තෝරාගත්තා." },
      why: { en: "Prevents phishing on decentralized networks.", si: "ව්‍යාජ අඩවි වලින් බේරීමට PGP verification අත්‍යවශ්‍ය වේ." },
      forensics: { en: "Ed25519 public key hash matches the .onion hostname.", si: "Ed25519 public key hash එක නිවැරදිව ගැලපේ." },
      safe: { en: "Mission 2 Complete!", si: "Mission 2 සම්පූර්ණයි!" }
    });
  });
}

function renderJsTrapPage() {
  const isSi = state.lang === "si";
  if (state.securityLevel !== "safest") {
    triggerAlert({
      isSuccess: false,
      penalty: 20,
      title: { en: "JavaScript Fingerprinting Triggered!", si: "JavaScript මගින් ඔබේ බ්‍රවුසරය හඳුනාගත්තා!" },
      what: { en: `Visited untrusted portal with Security set to '${state.securityLevel.toUpperCase()}'.`, si: `Security මට්ටම '${state.securityLevel.toUpperCase()}' ලෙස තිබියදී (JS ON) අඩවියට පිවිසුණා.` },
      why: { en: "Malicious JS fingerprints screen size, fonts, WebGL, and can exploit browser zero-days.", si: "JavaScript හරහා ඔබේ පරිගණකයේ තොරතුරු ලබාගෙන අනන්‍යතාවය හෙළි කළ හැක." },
      forensics: { en: "Canvas & AudioContext fingerprinting scripts executed in DevTools.", si: "Canvas සහ WebRTC fingerprinting scripts ක්‍රියාත්මක විය." },
      safe: { en: "Set Security dropdown to 'Safest (JS Disabled)' and click Re-test.", si: "Security මට්ටම 'Safest' ලෙස වෙනස් කර නැවත පරීක්ෂා කරන්න." }
    });
  } else {
    completeMission("m3_safest_mode");
  }

  viewport.innerHTML = `
    <div class="subpage-box">
      <h2>LAB // Untrusted Script Portal</h2>
      ${state.securityLevel === "safest"
        ? `<p style="color:var(--accent-green);">[BLOCKED] JavaScript disabled by 'Safest' mode. Mission 3 Complete!</p>`
        : `<p style="color:var(--accent-red);">[WARNING] Malicious JS executed! Switch Security to 'Safest' above.</p>
           <button class="btn-primary" id="btn-retry-js">${isSi ? "නැවත පරීක්ෂා කරන්න" : "Re-test Page"}</button>`}
    </div>
  `;
  const r = document.getElementById("btn-retry-js");
  if (r) r.addEventListener("click", () => navigate("js_trap", false));
}

function renderDownloadLab() {
  const isSi = state.lang === "si";
  viewport.innerHTML = `
    <div class="subpage-box">
      <h2>LAB // ${isSi ? "SHA-256 Checksum පරීක්ෂාව" : "Verify File Integrity (SHA-256)"}</h2>
      <div class="code-block">Official SHA-256: 9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08</div>
      <div class="wiki-card" style="margin-bottom:10px;">
        <p><strong>Mirror A:</strong> e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855</p>
        <button class="btn-action" id="dl-bad">Download Mirror A</button>
      </div>
      <div class="wiki-card">
        <p><strong>Mirror B:</strong> 9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08</p>
        <button class="btn-primary" id="dl-good">Download Mirror B</button>
      </div>
    </div>
  `;
  document.getElementById("dl-bad").addEventListener("click", () => handleTrap("double_ext"));
  document.getElementById("dl-good").addEventListener("click", () => {
    completeMission("m6_sha256_check");
    triggerAlert({
      isSuccess: true,
      penalty: -5,
      title: { en: "SHA-256 Verified!", si: "SHA-256 තහවුරුයි!" },
      what: { en: "Matched Mirror B's SHA-256 hash against the official checksum.", si: "Mirror B හි SHA-256 අගය නිල අගය සමඟ ගැලපෙන බව තහවුරු කළා." },
      why: { en: "Ensures the file was not trojanized by a compromised mirror.", si: "ගොනුව අතරමගදී වෙනස් කර නොමැති බව තහවුරු වේ." },
      forensics: { en: "SHA-256 collision resistance guarantees bit-for-bit integrity.", si: "Bit-for-bit ආරක්ෂාව තහවුරු වේ." },
      safe: { en: "Mission 6 Complete!", si: "Mission 6 සම්පූර්ණයි!" }
    });
  });
}

function renderForumLab() {
  const isSi = state.lang === "si";
  viewport.innerHTML = `
    <div class="subpage-box">
      <h2>LAB // ${isSi ? "නිර්නාමික Forum ලියාපදිංචිය" : "Anonymous Forum Registration (OPSEC)"}</h2>
      <div class="form-group"><label>Username (Alias):</label><input type="text" id="reg-user" placeholder="e.g. research_node_91" /></div>
      <div class="form-group"><label>Email (Optional):</label><input type="text" id="reg-email" placeholder="Leave blank" /></div>
      <div class="form-group"><label>Password:</label><input type="password" id="reg-pass" placeholder="Unique strong password" /></div>
      <div class="action-row">
        <button class="btn-primary" id="btn-reg-submit">${isSi ? "ලියාපදිංචි වන්න" : "Create Account"}</button>
        <button class="btn-action" id="btn-autofill-bad">Test Mistake: Use Real Gmail</button>
      </div>
    </div>
  `;
  document.getElementById("btn-autofill-bad").addEventListener("click", () => {
    document.getElementById("reg-user").value = "kasun_perera_1999";
    document.getElementById("reg-email").value = "kasun.perera@gmail.com";
    document.getElementById("reg-pass").value = "Password123";
  });
  document.getElementById("btn-reg-submit").addEventListener("click", () => {
    const user = document.getElementById("reg-user").value.trim().toLowerCase();
    const email = document.getElementById("reg-email").value.trim().toLowerCase();
    const pass = document.getElementById("reg-pass").value.trim();
    if (!user || !pass) return;
    if (email.includes("gmail.com") || email.includes("yahoo.com") || user.includes("kasun")) {
      triggerAlert({
        isSuccess: false,
        penalty: 25,
        title: { en: "OPSEC Failure: Real Identity Leaked!", si: "OPSEC දෝෂය: සැබෑ අනන්‍යතාවය හෙළි විය!" },
        what: { en: "Used a personal Gmail or real-name handle.", si: "සැබෑ Gmail හෝ නම ඇතුළත් කළා." },
        why: { en: "Forum breaches link your dark web activity directly to your real identity.", si: "Forum දත්ත කාන්දුවකදී ඔබේ සැබෑ අනන්‍යතාවය හෙළි වේ." },
        forensics: { en: "Email correlation & username OSINT (Sherlock/Maigret) instantly matches handles across clearnet.", si: "Username OSINT මගින් ඔබේ අනෙකුත් ගිණුම් සොයාගත හැක." },
        safe: { en: "Use unrelated aliases and never reuse passwords.", si: "සැබෑ තොරතුරු කිසිවක් ලබා නොදෙන්න." }
      });
    } else {
      completeMission("m7_opsec_forum");
      triggerAlert({
        isSuccess: true,
        penalty: -5,
        title: { en: "Good OPSEC! Identity Protected", si: "විශිෂ්ට OPSEC! අනන්‍යතාවය ආරක්ෂිතයි" },
        what: { en: "Registered with an unrelated alias and no personal email.", si: "සැබෑ තොරතුරු නොදී ආරක්ෂිතව ලියාපදිංචි වුණා." },
        why: { en: "Compartmentalization protects you during forum leaks.", si: "දත්ත කාන්දුවකදී පවා ඔබ ආරක්ෂා වේ." },
        forensics: { en: "Zero clearnet correlation artifacts.", si: "Clearnet සම්බන්ධතා කිසිවක් නැත." },
        safe: { en: "Mission 7 Complete!", si: "Mission 7 සම්පූර්ණයි!" }
      });
    }
  });
}

function renderChecklistLab() {
  const isSi = state.lang === "si";
  viewport.innerHTML = `
    <div class="subpage-box">
      <h2>LAB // ${isSi ? "ආරක්ෂිත පර්යේෂණ පරිසරය (Isolation)" : "Safe Research Environment Checklist"}</h2>
      <div style="margin:12px 0; display:flex; flex-direction:column; gap:8px;">
        <label><input type="checkbox" id="chk-1" /> 1. Use Tails OS / Whonix / isolated VM instead of host OS</label>
        <label><input type="checkbox" id="chk-2" /> 2. Set Tor Browser Security Level to 'Safest' (JS Disabled)</label>
        <label><input type="checkbox" id="chk-3" /> 3. Never log into personal clearnet accounts in the session</label>
        <label><input type="checkbox" id="chk-4" /> 4. Do not maximize Tor Browser window (prevents screen fingerprinting)</label>
      </div>
      <button class="btn-primary" id="btn-verify-checklist">${isSi ? "Checklist එක තහවුරු කරන්න" : "Verify Checklist"}</button>
    </div>
  `;
  document.getElementById("btn-verify-checklist").addEventListener("click", () => {
    const ok = ["chk-1", "chk-2", "chk-3", "chk-4"].every((id) => document.getElementById(id).checked);
    if (!ok) {
      triggerAlert({
        isSuccess: false,
        penalty: 5,
        title: { en: "Incomplete Isolation!", si: "ආරක්ෂක පියවර සම්පූර්ණ නැත!" },
        what: { en: "Missed one or more mandatory isolation steps.", si: "අත්‍යවශ්‍ය පියවර කිහිපයක් මගහැර ඇත." },
        why: { en: "Skipping even one layer exposes your host OS or fingerprint.", si: "එක් පියවරක් මගහැරීමෙන් පවා අනතුරක් විය හැක." },
        forensics: { en: "Defense-in-depth requires OS + Browser + Behavioral isolation.", si: "සම්පූර්ණ ආරක්ෂාව සඳහා පියවර 4ම අවශ්‍ය වේ." },
        safe: { en: "Check all 4 items.", si: "සියලුම පියවර 4 සලකුණු කරන්න." }
      });
    } else {
      completeMission("m8_opsec_checklist");
      triggerAlert({
        isSuccess: true,
        penalty: -10,
        title: { en: "Lab Isolation Mastered!", si: "ආරක්ෂිත පර්යේෂණ පරිසරය සම්පූර්ණයි!" },
        what: { en: "Confirmed all 4 core dark web isolation practices.", si: "ප්‍රධාන ආරක්ෂක පියවර 4ම තහවුරු කළා." },
        why: { en: "Protects students even when encountering malicious links.", si: "අනපේක්ෂිත අනතුරකදී පවා ආරක්ෂා වේ." },
        forensics: { en: "VM/Tails + Safest JS + Compartmentalization.", si: "බහු-ස්ථර ආරක්ෂාව තහවුරුයි." },
        safe: { en: "Mission 8 Complete!", si: "Mission 8 සම්පූර්ණයි!" }
      });
    }
  });
}

// Global Controls
document.querySelectorAll(".tab-btn").forEach((b) => {
  b.addEventListener("click", () => navigate(b.dataset.page));
});

document.getElementById("btn-home").addEventListener("click", () => navigate("search"));
document.getElementById("btn-back").addEventListener("click", () => {
  const prev = state.history.pop();
  if (prev) navigate(prev, false);
});

document.getElementById("btn-new-circuit").addEventListener("click", () => {
  state.circuitIndex = (state.circuitIndex + 1) % CIRCUITS.length;
  circuitNodesEl.textContent = CIRCUITS[state.circuitIndex];
  logOpsec("ok", `New Tor Circuit: ${CIRCUITS[state.circuitIndex]}`);
});

secSelect.addEventListener("change", updateSecurityUI);

document.getElementById("lang-toggle").addEventListener("click", () => {
  state.lang = state.lang === "en" ? "si" : "en";
  updateLanguageUI();
});

document.getElementById("inspector-toggle").addEventListener("click", () => {
  inspectorDrawer.classList.toggle("hidden");
});

document.getElementById("clear-logs").addEventListener("click", () => {
  inspectorLogs.innerHTML = "";
});

document.getElementById("missions-toggle").addEventListener("click", () => {
  missionsPanel.classList.toggle("hidden");
});

document.getElementById("close-missions").addEventListener("click", () => {
  missionsPanel.classList.add("hidden");
});

document.getElementById("modal-close").addEventListener("click", () => {
  alertModal.classList.add("hidden");
});

document.getElementById("reset-lab").addEventListener("click", () => {
  state.opsecScore = 100;
  Object.keys(state.missions).forEach((k) => (state.missions[k] = false));
  updateScoreUI();
  renderMissions();
  navigate("search", false);
});

// Init
updateSecurityUI();
updateScoreUI();
renderMissions();
navigate("search", false);
