var GOAL_FLAT_BONUS = 500.00;
var MIN_INV_BONUS = 1000.00;
var completedWeek = 15;
var upcomingWeek = 16;
var cash = 18500.00;
var realizedPnl = 0.00;
var totalGoalBonuses = 1000.00;
var currentFilter = "ALL";
var activeId = null;
var bankMode = "DEPOSIT";
var toastTimer = null;
var selectedLogoId = Number(localStorage.getItem("sk_logo_id") || 1);

function getLogoSvg(id) {
  if (id === 1) {
    return '<svg viewBox="0 0 100 100" width="100%" height="100%"><rect width="100" height="100" rx="22" fill="#064e3b"/><path d="M50 12 L82 25 V52 C82 72 68 84 50 91 C32 84 18 72 18 52 V25 Z" fill="#042f2e" stroke="#fbbf24" stroke-width="4"/><polyline points="28,62 43,47 53,54 71,32" fill="none" stroke="#00e676" stroke-width="6" stroke-linecap="round"/><polygon points="72,25 77,39 63,33" fill="#fbbf24"/></svg>';
  }
  if (id === 2) {
    return '<svg viewBox="0 0 100 100" width="100%" height="100%"><rect width="100" height="100" rx="22" fill="#0f172a" stroke="#38bdf8" stroke-width="3"/><rect x="22" y="54" width="12" height="24" rx="4" fill="#38bdf8"/><rect x="44" y="38" width="12" height="40" rx="4" fill="#00e676"/><rect x="66" y="22" width="12" height="56" rx="4" fill="#fbbf24"/><circle cx="34" cy="30" r="12" fill="none" stroke="#fff" stroke-width="3.5"/><circle cx="34" cy="30" r="4" fill="#00e676"/></svg>';
  }
  if (id === 3) {
    return '<svg viewBox="0 0 100 100" width="100%" height="100%"><rect width="100" height="100" rx="22" fill="#9f1239" stroke="#fbbf24" stroke-width="3"/><polygon points="50,12 54,22 65,22 56,28 59,38 50,32 41,38 44,28 35,22 46,22" fill="#fbbf24"/><text x="50" y="74" text-anchor="middle" fill="#fff" font-size="38" font-weight="900" font-family="Arial">SK</text></svg>';
  }
  if (id === 4) {
    return '<svg viewBox="0 0 100 100" width="100%" height="100%"><rect width="100" height="100" rx="22" fill="#1e1b4b"/><circle cx="50" cy="50" r="30" fill="none" stroke="#2dd4bf" stroke-width="3.5" stroke-dasharray="8 5"/><line x1="50" y1="16" x2="50" y2="84" stroke="#2dd4bf" stroke-width="2" opacity="0.4"/><polyline points="24,66 45,44 55,54 76,28" fill="none" stroke="#f43f5e" stroke-width="6.5" stroke-linecap="round"/></svg>';
  }
  return '<svg viewBox="0 0 100 100" width="100%" height="100%"><rect width="100" height="100" rx="22" fill="#09090b" stroke="#fbbf24" stroke-width="3.5"/><path d="M32 25 H68 V44 C68 56 60 64 50 64 C40 64 32 56 32 44 Z" fill="#fbbf24"/><rect x="45" y="64" width="10" height="12" fill="#d97706"/><rect x="34" y="76" width="32" height="7" rx="3" fill="#fbbf24"/><text x="50" y="50" text-anchor="middle" fill="#09090b" font-size="20" font-weight="900" font-family="Arial">%</text></svg>';
}

var LOGO_INFO = [
  { id: 1, title: "1. Şampiyon Kalkanı", desc: "Zümrüt saha kalkanı ve altın yükseliş oku" },
  { id: 2, title: "2. FinTech Top ve Grafik", desc: "Borsa mum grafikleri ve futbol topu" },
  { id: 3, title: "3. Elit SK Arması", desc: "Kırmızı altın arma ve yıldızlı SK monogramı" },
  { id: 4, title: "4. Saha Radarı", desc: "Orta saha dairesi ve yükseliş çizgisi" },
  { id: 5, title: "5. VIP Altın Kupa", desc: "Siyah altın kupa ve yüzdelik kazanç simgesi" }
];

var players = [
  { id: 1, name: "Orkun Kökçü", team: "BJK", pos: "Orta Saha", change: 6.4, rating: 7.7, apps: 14, starts: 14, goals: 4, assists: 5, saves: 0, cs: 0, hist: [100, 102, 101, 104, 106.4] },
  { id: 2, name: "Dusan Vlahoviç", team: "BJK", pos: "Forvet", change: 9.8, rating: 8.1, apps: 15, starts: 14, goals: 10, assists: 2, saves: 0, cs: 0, hist: [100, 103, 106, 105, 109.8] },
  { id: 3, name: "Aleksander Nübel", team: "BJK", pos: "Kaleci", change: -2.1, rating: 6.9, apps: 15, starts: 15, goals: 0, assists: 0, saves: 46, cs: 5, hist: [102, 101, 100, 99, 97.9] },
  { id: 4, name: "İlhan Fakılı", team: "BJK", pos: "Forvet", change: 16.5, rating: 7.4, apps: 9, starts: 3, goals: 2, assists: 2, saves: 0, cs: 0, hist: [92, 96, 100, 104, 116.5] },
  { id: 5, name: "Leandro Trossard", team: "BJK", pos: "Orta Saha", change: -3.4, rating: 6.8, apps: 13, starts: 11, goals: 3, assists: 3, saves: 0, cs: 0, hist: [104, 103, 101, 100, 96.6] },
  { id: 6, name: "Romelu Lukaku", team: "FB", pos: "Forvet", change: 8.5, rating: 7.9, apps: 15, starts: 14, goals: 9, assists: 3, saves: 0, cs: 0, hist: [98, 101, 103, 104, 108.5] },
  { id: 7, name: "Kerem Aktürkoğlu", team: "FB", pos: "Forvet", change: 11.8, rating: 8.2, apps: 15, starts: 15, goals: 8, assists: 6, saves: 0, cs: 0, hist: [96, 100, 104, 106, 111.8] },
  { id: 8, name: "Ngolo Kante", team: "FB", pos: "Orta Saha", change: 2.4, rating: 7.3, apps: 14, starts: 14, goals: 1, assists: 2, saves: 0, cs: 0, hist: [99, 100, 100, 101, 102.4] },
  { id: 9, name: "İsmail Yüksek", team: "FB", pos: "Orta Saha", change: -4.8, rating: 6.6, apps: 12, starts: 8, goals: 0, assists: 1, saves: 0, cs: 0, hist: [103, 101, 99, 98, 95.2] },
  { id: 10, name: "Ederson", team: "FB", pos: "Kaleci", change: 4.6, rating: 7.6, apps: 15, starts: 15, goals: 0, assists: 1, saves: 41, cs: 7, hist: [98, 100, 101, 102, 104.6] },
  { id: 11, name: "Victor Osimhen", team: "GS", pos: "Forvet", change: 14.6, rating: 8.6, apps: 14, starts: 13, goals: 12, assists: 4, saves: 0, cs: 0, hist: [98, 102, 106, 109, 114.6] },
  { id: 12, name: "Leroy Sane", team: "GS", pos: "Forvet", change: 3.9, rating: 7.5, apps: 13, starts: 12, goals: 5, assists: 5, saves: 0, cs: 0, hist: [99, 100, 101, 102, 103.9] },
  { id: 13, name: "Gabriel Sara", team: "GS", pos: "Orta Saha", change: 7.9, rating: 8.0, apps: 15, starts: 15, goals: 3, assists: 7, saves: 0, cs: 0, hist: [97, 100, 103, 105, 107.9] },
  { id: 14, name: "Uğurcan Çakır", team: "GS", pos: "Kaleci", change: -6.2, rating: 6.5, apps: 15, starts: 15, goals: 0, assists: 0, saves: 52, cs: 4, hist: [104, 102, 99, 97, 93.8] },
  { id: 15, name: "Yunus Akgün", team: "GS", pos: "Orta Saha", change: 13.4, rating: 8.1, apps: 15, starts: 14, goals: 6, assists: 6, saves: 0, cs: 0, hist: [95, 99, 104, 108, 113.4] }
];

var portfolio = [
  { id: 11, invested: 3000.0, currentVal: 3438.0, bonusEarned: 500.0 },
  { id: 1, invested: 2000.0, currentVal: 2128.0, bonusEarned: 500.0 },
  { id: 7, invested: 1500.0, currentVal: 1677.0, bonusEarned: 0.0 }
];

var ledger = [
  { title: "Osimhen Gol Ödülü (1 Gol)", amt: "+₺500,00", color: "#fbbf24" },
  { title: "Orkun Kökçü Gol Ödülü (1 Gol)", amt: "+₺500,00", color: "#fbbf24" },
  { title: "FAST Bakiye Yükleme", amt: "+₺25.000,00", color: "#00e676" }
];

var clubFixtures = {
  BJK: { clubName: "Beşiktaş", badge: "bjk", lastMatch: "Beşiktaş - Gaziantep FK", lastDate: "15. Hafta Sonucu", nextMatch: "16. Hafta Maçı", nextDate: "16. Hafta Programı" },
  GS: { clubName: "Galatasaray", badge: "gs", lastMatch: "15. Hafta Karşılaşması", lastDate: "15. Hafta Sonucu", nextMatch: "16. Hafta Maçı", nextDate: "16. Hafta Programı" },
  FB: { clubName: "Fenerbahçe", badge: "fb", lastMatch: "15. Hafta Karşılaşması", lastDate: "15. Hafta Sonucu", nextMatch: "16. Hafta Maçı", nextDate: "16. Hafta Programı" }
};

var headlines = [
  "[Transfer Gündemi] Avrupa kulüplerinin gözlemcileri Victor Osimhen ve Yunus Akgün için İstanbul'da maç takip etti.",
  "[Beşiktaş Haberleri] Orkun Kökçü ve Dusan Vlahoviç'in son maçtaki uyumu teknik heyetten tam not aldı.",
  "[Fenerbahçe Gündemi] Kerem Aktürkoğlu bu sezon ürettiği skor katkısıyla takımın hücum lideri konumunda.",
  "[Transfer Dedikodusu] Beşiktaş'ın genç yeteneği İlhan Fakılı için Süper Lig ekiplerinden kiralama teklifleri geliyor."
];

function fmt(n) {
  return "₺" + Number(n).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function slug(s) {
  return (s || "").toLowerCase()
    .replace(/ı/g, "i").replace(/i̇/g, "i")
    .replace(/ş/g, "s").replace(/ğ/g, "g")
    .replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function showToast(msg) {
  var el = document.getElementById("toast");
  el.innerHTML = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function() { el.classList.remove("show"); }, 3600);
}

function applyLogo(id) {
  selectedLogoId = id;
  localStorage.setItem("sk_logo_id", String(id));
  var svg = getLogoSvg(id);
  var box = document.getElementById("header-logo-box");
  if (box) box.innerHTML = svg;
  try {
    var img = new Image();
    var blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    img.onload = function() {
      var c = document.createElement("canvas");
      c.width = 180; c.height = 180;
      c.getContext("2d").drawImage(img, 0, 0, 180, 180);
      var link = document.getElementById("app-icon");
      if (link) link.href = c.toDataURL("image/png");
      URL.revokeObjectURL(url);
    };
    img.src = url;
  } catch (e) {}
}

window.openLogoModal = function() {
  var grid = document.getElementById("logo-options-grid");
  grid.innerHTML = LOGO_INFO.map(function(l) {
    var cls = l.id === selectedLogoId ? "logo-card selected" : "logo-card";
    return '<div class="' + cls + '" onclick="selectLogoOption(' + l.id + ')">' +
      '<div class="logo-preview">' + getLogoSvg(l.id) + '</div>' +
      '<div><div style="font-size:12px; font-weight:900; color:#fff;">' + l.title + '</div>' +
      '<div style="font-size:10px; color:#94a3b8; margin-top:2px;">' + l.desc + '</div></div></div>';
  }).join("");
  document.getElementById("modal-logo").classList.add("open");
};

window.selectLogoOption = function(id) {
  applyLogo(id);
  window.openLogoModal();
  showToast("Logo " + id + " uygulandı!");
};

window.closeLogoModal = function() { document.getElementById("modal-logo").classList.remove("open"); };

function cleanName(raw) {
  var s = slug(raw);
  if (s.indexOf("besiktas") !== -1) return "Beşiktaş";
  if (s.indexOf("fenerbah") !== -1) return "Fenerbahçe";
  if (s.indexOf("galatasaray") !== -1) return "Galatasaray";
  if (s.indexOf("gaziantep") !== -1 || s.indexOf("gazisehir") !== -1) return "Gaziantep FK";
  if (s.indexOf("basaksehir") !== -1) return "Başakşehir";
  if (s.indexOf("kasimpasa") !== -1) return "Kasımpaşa";
  if (s.indexOf("goztepe") !== -1) return "Göztepe";
  if (s.indexOf("eyup") !== -1) return "Eyüpspor";
  if (s.indexOf("rize") !== -1) return "Çaykur Rizespor";
  if (s.indexOf("karagumruk") !== -1) return "Karagümrük";
  if (s.indexOf("genclerbirligi") !== -1) return "Gençlerbirliği";
  return raw || "";
}

function getScoreVal(c) {
  if (!c || c.score == null) return "0";
  if (typeof c.score === "object") return String(c.score.displayValue != null ? c.score.displayValue : (c.score.value || 0));
  return String(c.score);
}

function pad2(n) { return n < 10 ? "0" + n : "" + n; }
function fmtApiDate(d) { return d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()); }

window.syncLiveSuperLig = async function(manual) {
  var st = document.getElementById("ui-sync-status");
  if (st) st.innerText = "Canlı Süper Lig verileri çekiliyor...";
  try {
    try {
      var stRes = await fetch("https://site.api.espn.com/apis/v2/sports/soccer/tur.1/standings");
      var stData = await stRes.json();
      var entries = (stData && stData.children && stData.children[0] && stData.children[0].standings && stData.children[0].standings.entries) || [];
      var gps = [];
      entries.forEach(function(e) {
        var gp = (e.stats || []).find(function(x) { return x.name === "gamesPlayed"; });
        if (gp && Number(gp.value) > 0) gps.push(Number(gp.value));
      });
      if (gps.length > 0) {
        gps.sort(function(a, b) { return a - b; });
        completedWeek = gps[Math.floor(gps.length / 2)];
        upcomingWeek = Math.min(34, completedWeek + 1);
      }
    } catch (e1) {}

    var now = new Date();
    var pDate = new Date(now.getTime() - 24 * 86400000);
    var fDate = new Date(now.getTime() + 24 * 86400000);
    var url = "https://site.api.espn.com/apis/site/v2/sports/soccer/tur.1/scoreboard?limit=200&dates=" + fmtApiDate(pDate) + "-" + fmtApiDate(fDate);
    var res = await fetch(url);
    var data = await res.json();
    var events = (data && data.events) || [];
    events.sort(function(a, b) { return new Date(a.date).getTime() - new Date(b.date).getTime(); });

    [{ k: "BJK", q: "besiktas" }, { k: "GS", q: "galatasaray" }, { k: "FB", q: "fenerbah" }].forEach(function(cl) {
      var tEvs = events.filter(function(ev) {
        var comps = (ev.competitions && ev.competitions[0] && ev.competitions[0].competitors) || [];
        return comps.some(function(c) {
          var nm = slug(c.team && (c.team.displayName || c.team.name || ""));
          return nm.indexOf(cl.q) !== -1;
        });
      });

      var done = tEvs.filter(function(ev) {
        var t = ev.competitions[0].status.type;
        return t.completed === true || t.state === "post";
      });
      var next = tEvs.filter(function(ev) {
        var t = ev.competitions[0].status.type;
        return t.completed === false && t.state !== "post";
      });

      if (done.length > 0) {
        var last = done[done.length - 1];
        var c = last.competitions[0];
        var h = c.competitors.find(function(x) { return x.homeAway === "home"; });
        var a = c.competitors.find(function(x) { return x.homeAway === "away"; });
        var ds = new Date(last.date).toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "short" });
        clubFixtures[cl.k].lastMatch = 
