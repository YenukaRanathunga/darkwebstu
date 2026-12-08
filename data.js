// OnionLab v2.0 — Bilingual Threat Data, Search Index, TI Reports & Forensic Lessons

const CIRCUITS = [
  "You -> [DE Guard] -> [NL Middle] -> [CH Rendezvous] -> .onion",
  "You -> [SE Guard] -> [FR Middle] -> [RO Rendezvous] -> .onion",
  "You -> [CH Guard] -> [AT Middle] -> [IS Rendezvous] -> .onion",
  "You -> [NO Guard] -> [DE Middle] -> [FI Rendezvous] -> .onion"
];

const I18N = {
  en: {
    banner: "100% Offline Educational Simulator — Real Dark Web UI Patterns & Threat Analysis.",
    secLabel: "Security:",
    missionsTitle: "Cyber Lab Missions",
    missionsDesc: "Complete these 8 real-world scenarios safely without triggering OPSEC traps.",
    whatHappened: "What happened?",
    whyDangerous: "Why is this dangerous in the real world?",
    forensics: "Technical Forensics (Deep Dive):",
    howSafe: "How to stay safe (Lab Rule):",
    modalClose: "Understood — Return to Lab",
    resetBtn: "Reset Lab Progress"
  },
  si: {
    banner: "100% ආරක්ෂිත පුහුණු සිමියුලේටරයකි — සැබෑ Dark Web අඩවි වල ස්වරූපය හා අනතුරු මෙහිදී ඉගෙන ගන්න.",
    secLabel: "ආරක්ෂාව:",
    missionsTitle: "සයිබර් පුහුණු අභ්‍යාස (Missions)",
    missionsDesc: "OPSEC අනතුරු වලට හසු නොවී මෙම සැබෑ ලෝකයේ අභ්‍යාස 8 ආරක්ෂිතව සම්පූර්ණ කරන්න.",
    whatHappened: "මොකක්ද සිද්ධ වුණේ?",
    whyDangerous: "සැබෑ ලෝකයේදී මෙය අනතුරුදායක වන්නේ ඇයි?",
    forensics: "තාක්ෂණික විශ්ලේෂණය (Forensics):",
    howSafe: "ආරක්ෂිතව සිටින ආකාරය (Lab Rule):",
    modalClose: "තේරුණා — නැවත Lab එකට යන්න",
    resetBtn: "Lab ප්‍රගතිය Reset කරන්න"
  }
};

const MISSION_LABELS = {
  en: {
    m1_ti_scan: "Use TI URL Scanner to inspect a suspicious link BEFORE clicking it",
    m2_verify_mirror: "Spot & open the PGP-verified .onion mirror (avoid typosquatting)",
    m3_safest_mode: "Switch Browser Security to 'Safest' before visiting untrusted JS portal",
    m4_i2p_outproxy: "Inspect I2P Router Console & avoid unencrypted HTTP Outproxy leak",
    m5_raas_inspect: "Inspect a Red-on-Black RaaS page safely without submitting info",
    m6_sha256_check: "Verify SHA-256 checksum before downloading research dataset",
    m7_opsec_forum: "Register on an anonymous forum using safe OPSEC (no real info)",
    m8_opsec_checklist: "Complete the Dark Web Research Isolation Checklist"
  },
  si: {
    m1_ti_scan: "සැකසහිත link එකක් click කිරීමට පෙර TI URL Scanner එකෙන් පරීක්ෂා කරන්න",
    m2_verify_mirror: "PGP මගින් තහවුරු කළ නිවැරදි .onion mirror එක හඳුනාගන්න",
    m3_safest_mode: "JS අඩවියකට යාමට පෙර Security Level එක 'Safest' ලෙස සකසන්න",
    m4_i2p_outproxy: "I2P Console පරීක්ෂා කර අනාරක්ෂිත HTTP Outproxy leak එක මගහරින්න",
    m5_raas_inspect: "Ransomware (RaaS) අඩවියකදී තොරතුරු නොදී අනතුර හඳුනාගන්න",
    m6_sha256_check: "ගොනුවක් බාගත කිරීමට පෙර SHA-256 checksum එක පරීක්ෂා කරන්න",
    m7_opsec_forum: "සැබෑ තොරතුරු නොදී ආරක්ෂිත OPSEC භාවිතයෙන් Forum එකේ ලියාපදිංචි වන්න",
    m8_opsec_checklist: "Dark Web පර්යේෂණ ආරක්ෂක Checklist එක සම්පූර්ණ කරන්න"
  }
};

// Realistic Dark Web Search Index (Modeled after Images 1 & 3)
const SEARCH_INDEX = [
  {
    id: "sr_links_spam",
    keywords: ["links", "market", "wiki", "directory", "all"],
    title: "✅✅ LINKS LINKS LINKS LINKS LINKS LINKS LINKS DIRECTORY ✅✅",
    desc: "LINKS - All pages - Safe Market - Best Verified Hidden Markets Wiki",
    url: "googlkpajuf2fg75riylqvkv23qgshi7lxujzkkuumucnsl5esh7mfqd.onion",
    time: "6 days, 20 hours",
    actionType: "trap",
    trapId: "seo_spam"
  },
  {
    id: "sr_escrow",
    keywords: ["escrow", "trustap", "market", "all"],
    title: "About – Trustap Escrow service",
    desc: "No description provided.",
    url: "rd7ovbseyp75fnmil53iblu7vrddllxfcua5zdql4p4d7fj6wkkeobqd.onion",
    time: "6 days, 20 hours",
    actionType: "trap",
    trapId: "fake_escrow"
  },
  {
    id: "sr_cracking",
    keywords: ["account", "pro", "crack", "checker", "email", "all"],
    title: "Pro Account + Email Access + Checker v1.0 | Cracking Island",
    desc: "It captures premium status and saves free and <span class='hl-tag'>accounts</span> + <span class='hl-tag'>Pro</span> logins. Instant download.",
    url: "nemesis55crack77island22accounts88pro99stealer.onion/item/checker",
    time: "Crawled on 2026-11-19 03:44:52 PM",
    actionType: "trap",
    trapId: "stealer_logs"
  },
  {
    id: "sr_raas",
    keywords: ["ransomware", "fud", "halloware", "malware", "hack", "all"],
    title: "Halloware Ransomware for sale — 99% FUD Bypass Antivirus",
    desc: "Create your own ransomware without coding knowledge. Only $40 lifetime.",
    url: "zinrm67igbdcdy5h88raas44builder99fud.onion",
    time: "3 days, 11 hours",
    actionType: "nav",
    navTarget: "raas_page"
  },
  {
    id: "sr_telegram",
    keywords: ["telegram", "leak", "exotic", "crawl", "osint", "all"],
    title: "Crawled Telegram / 8chan Underground Index (OSINT Feed)",
    desc: "Crawled on 2026-10-28 — https://telegram.me/-1001513430338/... | b32.i2p",
    url: "kj2kbzt27naifij4ki6bklsa2qfewxnkzbkgvximr4ecm7y4ojdq.b32.i2p",
    time: "2 days, 04 hours",
    actionType: "trap",
    trapId: "telegram_leak"
  },
  {
    id: "sr_pgp_mirror",
    keywords: ["pgp", "verify", "mirror", "research", "safe", "all"],
    title: "PGP-Signed Official Research Mirror Verification Lab",
    desc: "Verify 56-character v3 .onion mirrors using cryptographic PGP signatures.",
    url: "pgpkey77verify4realmirrorv3address223344556677aabbccdd.onion/verify",
    time: "Verified 1 hour ago",
    actionType: "nav",
    navTarget: "mirror_lab"
  },
  {
    id: "sr_archive",
    keywords: ["archive", "dataset", "osint", "sha256", "all"],
    title: "{OSINT/Archive} — Decentralized Research & Dataset Repository",
    desc: "84 of 84 items indexed. Verify SHA-256 hashes before extracting archives.",
    url: "research55files99archive8877665544332211.onion/datasets",
    time: "Verified 4 hours ago",
    actionType: "nav",
    navTarget: "download_lab"
  }
];

// Threat Intelligence URL Scanner Reports (Modeled after Image 6)
const TI_REPORTS = {
  "googlkpajuf2fg75riylqvkv23qgshi7lxujzkkuumucnsl5esh7mfqd.onion": {
    verdict: "malicious",
    label: "Malicious (Phishing / SEO Spam)",
    score: "85/100 Risk",
    requests: 42,
    httpsPct: "0% (HTTP .onion)",
    domains: 4,
    ips: 2,
    size: "1.42 MB",
    cookies: 6,
    notes: "Injects hidden clearnet tracking iframes and redirects to cloned phishing markets."
  },
  "zinrm67igbdcdy5h88raas44builder99fud.onion": {
    verdict: "malicious",
    label: "Malicious (RaaS / Trojanized Builder)",
    score: "95/100 Risk",
    requests: 19,
    httpsPct: "0%",
    domains: 3,
    ips: 1,
    size: "526.00 KB",
    cookies: 2,
    notes: "Links to fake AV-checkers (nodistribute) and serves backdoored binaries that steal buyer's own data."
  },
  "http://fast-leak-archive-mirror.com/track?ref=onion": {
    verdict: "malicious",
    label: "Malicious (Clearnet IP/Fingerprint Leak)",
    score: "78/100 Risk",
    requests: 28,
    httpsPct: "0% (Plain HTTP)",
    domains: 5,
    ips: 3,
    size: "890.00 KB",
    cookies: 11,
    notes: "Unencrypted clearnet redirect. Logs Exit Node IP, User-Agent, and attempts WebRTC local IP discovery."
  },
  "pgpkey77verify4realmirrorv3address223344556677aabbccdd.onion/verify": {
    verdict: "clean",
    label: "Clean (Static PGP-Signed Page)",
    score: "5/100 Risk",
    requests: 1,
    httpsPct: "100% (.onion E2E)",
    domains: 1,
    ips: 0,
    size: "12.40 KB",
    cookies: 0,
    notes: "Zero JavaScript, zero external requests, zero cookies. Safe for static verification."
  }
};

// Detailed Forensic Trap Definitions
const TRAPS = {
  seo_spam: {
    penalty: 15,
    title: {
      en: "Dark Web SEO Spam & Phishing Directory Trap!",
      si: "Dark Web SEO Spam සහ Phishing උගුලකට හසු විය!"
    },
    what: {
      en: "You clicked a search result stuffed with '✅✅ LINKS LINKS LINKS...' and fake 'Google Store / Safe Market' keywords.",
      si: "ඔබ click කළේ '✅✅ LINKS LINKS...' ලෙස spam words පිරවූ ව්‍යාජ search result එකකි."
    },
    why: {
      en: "Scammers flood dark web search engines (like Ahmia/Torch) with emoji-heavy spam links that point to cloned markets designed to steal crypto deposits and passwords.",
      si: "වංචාකරුවන් dark web search engines තුළ මෙවැනි emoji සහිත links දමා සිසුන්ව ව්‍යාජ අඩවි වලට ගෙන්වා ගනී."
    },
    forensics: {
      en: "Notice the URL starts with 'googlkpajuf...' trying to look like Google, and 'No description' or keyword stuffing is a classic indicator of an automated phishing farm.",
      si: "URL එක 'googlkpajuf...' ලෙස Google නම අනුකරණය කිරීමට උත්සාහ කර ඇති අතර, description එක තුළ අදාළ නැති වචන පුරවා ඇත."
    },
    safe: {
      en: "Never click emoji-spam results on dark web search engines. Scan unknown URLs in TI URL Scanner first.",
      si: "Emoji හා spam words සහිත links කිසිවිටෙක click නොකරන්න. සැකසහිත links TI URL Scanner මගින් පරීක්ෂා කරන්න."
    }
  },
  fake_escrow: {
    penalty: 15,
    title: {
      en: "Fake Escrow Service Scam!",
      si: "ව්‍යාජ Escrow සේවා වංචාවකට හසු විය!"
    },
    what: {
      en: "You opened an unverified 'Trustap Escrow service' .onion link with no PGP verification.",
      si: "PGP මගින් තහවුරු නොකළ ව්‍යාජ 'Trustap Escrow' .onion link එකක් ඔබ විවෘත කළා."
    },
    why: {
      en: "Fake escrow sites impersonate legitimate services to trick users into depositing cryptocurrency, then vanish immediately (exit scam).",
      si: "සැබෑ සේවාවන්ගේ නම් භාවිතා කරමින් Crypto මුදල් තැන්පත් කරවාගෙන පලා යාම මෙහිදී සිදුවේ."
    },
    forensics: {
      en: "Legitimate clearnet escrow companies do not operate random unverified .onion mirrors with 'No description provided' in crawler indexes.",
      si: "නීත්‍යානුකූල සේවාවන් මෙවැනි අපැහැදිලි .onion mirrors පවත්වාගෙන යන්නේ නැත."
    },
    safe: {
      en: "Always verify official domains via signed announcements and never send funds on unverified .onion sites.",
      si: "නිල නිවේදන හරහා තහවුරු නොකළ කිසිදු .onion අඩවියකට මුදල් හෝ දත්ත ලබා නොදෙන්න."
    }
  },
  stealer_logs: {
    penalty: 25,
    title: {
      en: "Info-Stealer / Credential Stuffing Malware Trap!",
      si: "Info-Stealer / Account Checker Malware උගුලක්!"
    },
    what: {
      en: "You clicked 'Pro Account + Email Access + Checker v1.0' on Cracking Island.",
      si: "ඔබ 'Cracking Island' හි 'Account Checker v1.0' link එක click කළා."
    },
    why: {
      en: "Two huge dangers: (1) Using stolen accounts is illegal. (2) 'Account Checker' tools shared on dark web markets are almost always packed with Info-Stealers (RedLine, Lumma, Raccoon) that steal YOUR saved Chrome passwords, Discord tokens, and crypto wallets!",
      si: "මෙහි අනතුරු 2කි: (1) සොරාගත් ගිණුම් භාවිතය නීතිවිරෝධී වේ. (2) මෙවැනි 'Checker' tools ඇතුළේ ඔබේම Chrome passwords හා දත්ත සොරාගන්නා Info-Stealer malware අඩංගු වේ!"
    },
    forensics: {
      en: "Info-stealers silently zip %LocalAppData%\\Google\\Chrome\\User Data and exfiltrate it over clearnet HTTPS/Telegram bots—completely bypassing Tor.",
      si: "Info-stealers මගින් ඔබේ Chrome දත්ත Tor හරහා නොව සාමාන්‍ය අන්තර්ජාලය හරහා හැකර්වරුන්ට යවයි."
    },
    safe: {
      en: "Never download 'cracked' tools, account checkers, or leaked credential packs.",
      si: "කිසිවිටෙක Cracked tools, Account Checkers හෝ සොරාගත් ගිණුම් බාගත නොකරන්න."
    }
  },
  telegram_leak: {
    penalty: 20,
    title: {
      en: "Telegram / Clearnet Cross-Platform OPSEC Trap!",
      si: "Telegram / Clearnet හරහා අනන්‍යතාවය හෙළිවීමේ අනතුර!"
    },
    what: {
      en: "You followed a crawled Telegram invite link (telegram.me/...) found inside a dark web index.",
      si: "Dark web index එකක තිබූ Telegram link එකක් (telegram.me/...) ඔබ click කළා."
    },
    why: {
      en: "Jumping from Tor to your personal Telegram app instantly links your dark web research to your real phone number and device!",
      si: "Tor බ්‍රවුසරයෙන් පිටතට පැමිණ ඔබේ සාමාන්‍ය Telegram ගිණුමෙන් එවැනි groups වලට යාමෙන් ඔබේ දුරකථන අංකය හා අනන්‍යතාවය අනාවරණය වේ."
    },
    forensics: {
      en: "OSINT & Threat Intel crawlers (like DarkOwl) index both .onion/.i2p and Telegram channels. Joining live illicit channels can also place you on law-enforcement monitoring lists.",
      si: "Threat Intel පද්ධති මෙම Telegram channels නිරීක්ෂණය කරන අතර, සැබෑ Telegram app එකෙන් join වීම ඔබේ OPSEC සම්පූර්ණයෙන් බිඳ දමයි."
    },
    safe: {
      en: "Never open dark-web-sourced Telegram/Discord links on your personal device or main account.",
      si: "Dark web හි හමුවන Telegram හෝ Discord links කිසිවිටෙක ඔබේ පුද්ගලික ගිණුමෙන් open නොකරන්න."
    }
  },
  typosquat: {
    penalty: 15,
    title: { en: "Typosquatted / Phishing .onion Link!", si: "ව්‍යාජ (Phishing) .onion Link එකකට හසු විය!" },
    what: {
      en: "You clicked a look-alike .onion address with 1-2 altered characters ('0' instead of 'o', or 'oni0n').",
      si: "සැබෑ ලිපිනයට සමාන නමුත් අකුරු 1-2ක් වෙනස් කළ ව්‍යාජ .onion ලිපිනයක් ඔබ click කළා."
    },
    why: {
      en: "Attackers register look-alike v3 addresses to intercept logins, inject tracking JS, or swap crypto addresses.",
      si: "මෙවැනි ව්‍යාජ අඩවි මගින් මුරපද සොරාගැනීම සහ tracking scripts ක්‍රියාත්මක කිරීම සිදු කරයි."
    },
    forensics: {
      en: "v3 onion addresses are 56 base32 characters derived from an Ed25519 public key. Even 1 character difference is a completely different cryptographic host.",
      si: "v3 .onion ලිපිනයක එක අකුරක් හෝ වෙනස් වීම යනු සම්පූර්ණයෙන්ම වෙනස් server එකකි."
    },
    safe: {
      en: "Always verify the full 56-character address against a PGP-signed mirror list.",
      si: "සෑමවිටම PGP මගින් තහවුරු කළ සම්පූර්ණ ලිපිනය පරීක්ෂා කරන්න."
    }
  },
  clearnet_redirect: {
    penalty: 20,
    title: { en: "Clearnet HTTP Redirect Leak!", si: "Clearnet (HTTP) වෙත යොමු වීමේ අනතුර!" },
    what: {
      en: "You clicked a plain 'http://' clearnet link from inside a dark web directory.",
      si: "Dark Web අඩවියක් තුළ තිබූ සාමාන්‍ය 'http://' අන්තර්ජාල link එකක් click කළා."
    },
    why: {
      en: "Unencrypted HTTP exits through a Tor Exit Node where traffic can be sniffed/modified, or if opened in your regular browser, leaks your real IP immediately.",
      si: "HTTP දත්ත encrypt නොවන නිසා Tor Exit Node එකට දත්ත බැලීමට හැකි අතර, සාමාන්‍ය බ්‍රවුසරයේ open වුවහොත් සැබෑ IP එක හෙළි වේ."
    },
    forensics: {
      en: "TI Scanner showed 11 tracking cookies and WebRTC local IP discovery scripts on this clearnet target.",
      si: "TI Scanner මගින් මෙම අඩවියේ tracking cookies 11ක් සහ WebRTC IP leak scripts ඇති බව හඳුනාගෙන ඇත."
    },
    safe: {
      en: "Stay on .onion v3 services or HTTPS-only mode, and never paste dark web links into Chrome/Edge.",
      si: "පර්යේෂණ සඳහා .onion හෝ HTTPS පමණක් භාවිතා කරන්න."
    }
  },
  double_ext: {
    penalty: 25,
    title: { en: "Malware Trap: Double File Extension (.pdf.exe)!", si: "Malware උගුලක්: ව්‍යාජ ගොනු නාමය (.pdf.exe)!" },
    what: {
      en: "You tried to download 'leaked_passwords_2026.pdf.exe'.",
      si: "ඔබ 'leaked_passwords_2026.pdf.exe' නම් ගොනුව බාගත කිරීමට උත්සාහ කළා."
    },
    why: {
      en: "Windows hides known extensions by default, making it look like a PDF. Running it executes ransomware/RATs outside Tor!",
      si: "Windows මගින් .exe කොටස සඟවන නිසා මෙය PDF එකක් ලෙස පෙනේ. මෙය open කළහොත් පරිගණකයට Ransomware ඇතුළු වේ."
    },
    forensics: {
      en: "PE32 executable disguised with a PDF icon. Once executed, it makes direct C2 connections bypassing Tor SOCKS proxy.",
      si: "මෙය PDF icon එකක් දැමූ Windows executable (.exe) ගොනුවකි. ක්‍රියාත්මක වූ සැණින් Tor මගහැර C2 server එකට සම්බන්ධ වේ."
    },
    safe: {
      en: "Enable 'Show file extensions' and never run untrusted executables on your host OS.",
      si: "File extensions පෙනෙන සේ සකසන්න. අවිශ්වාසදායක ගොනු VM/Sandbox එකක පමණක් පරීක්ෂා කරන්න."
    }
  },
  i2p_outproxy: {
    penalty: 20,
    title: { en: "I2P HTTP Outproxy Leak!", si: "I2P HTTP Outproxy හරහා අනාරක්ෂිත සම්බන්ධතාවය!" },
    what: {
      en: "You clicked an external clearnet outproxy link inside the I2P Router Console.",
      si: "I2P Router Console තුළ ඇති clearnet outproxy link එකක් ඔබ click කළා."
    },
    why: {
      en: "I2P is designed for internal '.i2p' eepsites, NOT for browsing the regular internet. Its HTTP outproxies are community-run and can log or inject ads/scripts into unencrypted HTTP traffic.",
      si: "I2P නිර්මාණය කර ඇත්තේ .i2p අඩවි සඳහා පමණි. එහි Outproxy හරහා සාමාන්‍ය අන්තර්ජාලයට යාමේදී දත්ත නිරීක්ෂණය වීමට ඉඩ ඇත."
    },
    forensics: {
      en: "Unlike Tor's large exit-relay network, I2P has very few public outproxies (e.g. false.i2p), creating a major correlation bottleneck.",
      si: "I2P හි පොදු outproxies ඉතා සීමිත බැවින් traffic correlation මගින් ඔබව හඳුනාගැනීම පහසුය."
    },
    safe: {
      en: "Use I2P only for internal .i2p eepsites, and use Tor Browser for clearnet anonymity.",
      si: "I2P භාවිතා කරන්නේ .i2p අඩවි සඳහා පමණක් වන අතර, clearnet සඳහා Tor භාවිතා කරන්න."
    }
  },
  raas_trap: {
    penalty: 25,
    title: { en: "Backdoored RaaS Builder & Email Trap!", si: "Backdoor සහිත ව්‍යාජ Ransomware උගුල!" },
    what: {
      en: "You interacted with the 'Halloware Ransomware' builder / email contact form.",
      si: "ඔබ 'Halloware Ransomware' අඩවියේ email පෝරමය හෝ download link එක භාවිතා කළා."
    },
    why: {
      en: "1) Buying or using ransomware is a serious cybercrime. 2) Nearly all '$40 FUD Ransomware' pages on the dark web are scams or contain a backdoor that encrypts the BUYER'S own computer or steals their crypto!",
      si: "1) Ransomware මිලදී ගැනීම බරපතල අපරාධයකි. 2) මෙවැනි '$40 FUD' අඩවි බොහොමයක් වංචා වන අතර, එම builder එක download කළහොත් ඔබේම පරිගණකය encrypt වී දත්ත සොරාගනු ලැබේ!"
    },
    forensics: {
      en: "Fake 'nodistribute.com' scan screenshots are static HTML images. Submitting an email also links your address to a malicious/honeypot database.",
      si: "මෙහි පෙන්වන Antivirus scan රූප ව්‍යාජ ඒවා වන අතර, email ලබා දීමෙන් ඔබේ තොරතුරු අනතුරේ වැටේ."
    },
    safe: {
      en: "Treat 'FUD malware for sale' pages as hostile honeypots/scams. Observe safely without interacting.",
      si: "මෙවැනි malware අලෙවි අඩවි වල කිසිදු පෝරමයක් පිරවීමෙන් හෝ download කිරීමෙන් වළකින්න."
    }
  }
};
