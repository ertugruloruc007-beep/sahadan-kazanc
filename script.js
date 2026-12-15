(function() {
if (window.__SK_LOADED) return;
window.__SK_LOADED = true;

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
var selectedLogoId = 1;

try {
  selectedLogoId = Number(localStorage.getItem("sk_logo_id") || 1);
} catch (e) {}

function byId(id) { return document.getElementById(id); }
function setTxt(id, v) { var e = byId(id); if (e) e.innerText = v; }
function setHtm(id, v) { var e = byId(id); if (e) e.innerHTML = v; }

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
  GS: { clubName: "Galatasaray", badge: "gs", lastMatch: "15. Hafta Maçı", lastDate: "15. Hafta Sonucu", nextMatch: "16. Hafta Maçı", nextDate: "16. Hafta Programı" },
  FB: { clubName: "Fenerbahçe", badge: "fb", lastMatch: "15. Hafta Maçı", lastDate: "15. Hafta Sonucu", nextMatch: "16. Hafta Maçı", nextDate: "16. Hafta Programı" }
};

var headlines = [
  "[Transfer Gündemi] Avrupa kulüplerinin gözlemcileri Victor Osimhen ve Yunus Akgün için İstanbul'da maç takip etti.",
  "[Beşiktaş Haberleri] Orkun Kökçü ve Dusan Vlahoviç'in uyumu teknik heyetten tam not aldı.",
  "[Fenerbahçe Gündemi] Kerem Aktürkoğlu bu sezon ürettiği skor katkısıyla hücum hattını sırtlıyor.",
  "[Transfer Dedikodusu] Genç yetenek İlhan Fakılı için Süper Lig ekiplerinden kiralama teklifleri geliyor."
];

function fmt(n) {
  return "₺" + Number(n).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function slug(s) {
  return String(s || "").toLowerCase()
    .replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g")
    .replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function showToast(msg) {
  var el = byId("toast");
  if (!el) return;
  el.innerHTML = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function() { el.classList.remove("show"); }, 3500);
}

function applyLogo(id) {
  selectedLogoId = id;
  try { localStorage.setItem("sk_logo_id", String(id)); } catch (e) {}
  var svg = getLogoSvg(id);
  setHtm("header-logo-box", svg);
  try {
    var img = new Image();
    var blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    img.onload = function() {
      var c = document.createElement("canvas");
      c.width = 180; c.height = 180;
      c.getContext("2d").drawImage(img, 0, 0, 180, 180);
      var link = byId("app-icon");
      if (link) link.href = c.toDataURL("image/png");
      URL.revokeObjectURL(url);
    };
    img.src = url;
  } catch (e) {}
}

window.openLogoModal = function() {
  setHtm("logo-options-grid", LOGO_INFO.map(function(l) {
    var cls = l.id === selectedLogoId ? "logo-card selected" : "logo-card";
    return '<div class="' + cls + '" onclick="selectLogoOption(' + l.id + ')"><div class="logo-preview">' + getLogoSvg(l.id) + '</div><div><div style="font-size:12px; font-weight:900; color:#fff;">' + l.title + '</div><div style="font-size:10px; color:#94a3b8; margin-top:2px;">' + l.desc + '</div></div></div>';
  }).join(""));
  var m = byId("modal-logo");
  if (m) m.classList.add("open");
};

window.selectLogoOption = function(id) {
  applyLogo(id);
  window.openLogoModal();
  showToast("Logo " + id + " seçildi!");
};

window.closeLogoModal = function() { var m = byId("modal-logo"); if (m) m.classList.remove("open"); };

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
  if (s.indexOf("gencler") !== -1) return "Gençlerbirliği";
  return raw || "";
}

function pad2(n) { return n < 10 ? "0" + n : "" + n; }
function fmtDate(d) { return d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()); }
function scoreStr(c) {
  if (!c || c.score == null) return "0";
  if (typeof c.score === "object") return String(c.score.displayValue != null ? c.score.displayValue : (c.score.value || 0));
  return String(c.score);
}

window.syncLiveSuperLig = async function(manual) {
  setTxt("ui-sync-status", "Canlı Süper Lig verileri çekiliyor...");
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
    var p1 = new Date(now.getTime() - 14 * 86400000);
    var f1 = new Date(now.getTime() + 14 * 86400000);
    var r1 = await fetch("https://site.api.espn.com/apis/site/v2/sports/soccer/tur.1/scoreboard?limit=150&dates=" + fmtDate(p1) + "-" + fmtDate(f1));
    var d1 = await r1.json();
    var events = (d1 && d1.events) || [];
    events.sort(function(a, b) { return new Date(a.date).getTime() - new Date(b.date).getTime(); });

    [{ k: "BJK", q: "besiktas" }, { k: "GS", q: "galatasaray" }, { k: "FB", q: "fenerbah" }].forEach(function(cl) {
      var tEvs = events.filter(function(ev) {
        var comps = (ev.competitions && ev.competitions[0] && ev.competitions[0].competitors) || [];
        return comps.some(function(c) { return slug(c.team && (c.team.displayName || c.team.name)).indexOf(cl.q) !== -1; });
      });
      var done = tEvs.filter(function(ev) { var t = ev.competitions[0].status.type; return t.completed === true || t.state === "post"; });
      var next = tEvs.filter(function(ev) { var t = ev.competitions[0].status.type; return t.completed === false && t.state !== "post"; });

      if (done.length > 0) {
        var last = done[done.length - 1];
        var c = last.competitions[0];
        var h = c.competitors.find(function(x) { return x.homeAway === "home"; });
        var a = c.competitors.find(function(x) { return x.homeAway === "away"; });
        var ds = new Date(last.date).toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "short" });
        clubFixtures[cl.k].lastMatch = cleanName(h.team.shortDisplayName || h.team.name) + " " + scoreStr(h) + " - " + scoreStr(a) + " " + cleanName(a.team.shortDisplayName || a.team.name);
        clubFixtures[cl.k].lastDate = ds + " • Maç Sonucu";
      }
      if (next.length > 0) {
        var nx = next[0];
        var c2 = nx.competitions[0];
        var h2 = c2.competitors.find(function(x) { return x.homeAway === "home"; });
        var a2 = c2.competitors.find(function(x) { return x.homeAway === "away"; });
        var nd = new Date(nx.date);
        var ds2 = nd.toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "short" }) + " " + nd.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
        clubFixtures[cl.k].nextMatch = cleanName(h2.team.shortDisplayName || h2.team.name) + " - " + cleanName(a2.team.shortDisplayName || a2.team.name);
        clubFixtures[cl.k].nextDate = ds2;
      }
    });

    setTxt("ui-sync-status", "Canlı Süper Lig Verisi Aktif (" + completedWeek + ". Hafta Bitti, " + upcomingWeek + ". Hafta)");
    renderAll();
    if (manual) showToast("Maç sonuçları ve fikstür güncellendi!");
  } catch (err) {
    setTxt("ui-sync-status", "Süper Lig Takvimi Aktif");
    renderAll();
  }
};

async function syncDailySportsNews() {
  var feeds = [
    { s: "TRT Spor", u: "https://www.trtspor.com.tr/futbol_articles.rss" },
    { s: "Fotomaç", u: "https://www.fotomac.com.tr/rss/super-lig.xml" },
    { s: "Sabah Spor", u: "https://www.sabah.com.tr/rss/spor.xml" }
  ];
  var items = [];
  for (var i = 0; i < feeds.length; i++) {
    try {
      var r = await fetch("https://api.rss2json.com/v1/api.json?rss_url=" + encodeURIComponent(feeds[i].u));
      var d = await r.json();
      if (d && d.status === "ok" && d.items) {
        d.items.slice(0, 4).forEach(function(it) {
          var t = String(it.title || "").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").trim();
          if (t.length > 15) items.push("[" + feeds[i].s + "] " + t);
        });
      }
    } catch (e) {}
  }
  if (items.length >= 3) {
    headlines = items.slice(0, 12);
    renderTicker();
  }
}

function renderTicker() {
  var grp = '<div class="tv-group">' + headlines.map(function(h) { return '<span>• ' + h + '</span>'; }).join("") + '</div>';
  setHtm("ui-ticker", grp + grp);
}

function makeSparkline(arr, isUp, w, h) {
  w = w || 54; h = h || 26;
  var min = Math.min.apply(null, arr), max = Math.max.apply(null, arr);
  var rng = max === min ? 1 : max - min;
  var pts = arr.map(function(v, i) {
    return ((i / (arr.length - 1)) * w).toFixed(1) + "," + (h - ((v - min) / rng) * (h - 6) - 3).toFixed(1);
  }).join(" ");
  return '<svg width="100%" height="100%" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none"><polyline fill="none" stroke="' + (isUp ? "#00e676" : "#fb7185") + '" stroke-width="2.2" stroke-linecap="round" points="' + pts + '"/></svg>';
}

function getBestOfWeek() {
  var f = players.filter(function(p) { return p.pos === "Forvet"; }).sort(function(a, b) { return b.rating - a.rating; })[0];
  var m = players.filter(function(p) { return p.pos === "Orta Saha"; }).sort(function(a, b) { return b.rating - a.rating; })[0];
  var g = players.filter(function(p) { return p.pos === "Kaleci"; }).sort(function(a, b) { return b.rating - a.rating; })[0];
  var fm = players.slice().sort(function(a, b) { return b.change - a.change; })[0];
  return [
    { cat: "Haftanın Forveti", p: f, bonus: 400 },
    { cat: "Haftanın Orta Sahası", p: m, bonus: 350 },
    { cat: "Haftanın Kalecisi", p: g, bonus: 300 },
    { cat: "Form Yıldızı", p: fm, bonus: 300 }
  ];
}

window.switchTab = function(t) {
  ["market", "fixtures", "dividends", "portfolio"].forEach(function(x) {
    var pg = byId("page-" + x), nv = byId("nav-" + x);
    if (pg) pg.classList.remove("active");
    if (nv) nv.classList.remove("active");
  });
  var ap = byId("page-" + t), an = byId("nav-" + t);
  if (ap) ap.classList.add("active");
  if (an) an.classList.add("active");
  window.scrollTo(0, 0);
};

function renderAll() {
  setTxt("ui-week-hdr", completedWeek + ". HAFTA BİTTİ • " + upcomingWeek + ". HAFTA");
  setTxt("ui-league-week", completedWeek + ". Hafta Sonuçları ve " + upcomingWeek + ". Hafta");
  renderTicker();

  var totInv = 0, totCur = 0;
  portfolio.forEach(function(it) { totInv += it.invested; totCur += it.currentVal; });

  var wealth = cash + totCur;
  var openPnl = totCur - totInv;
  var netProfit = openPnl + realizedPnl + totalGoalBonuses;
  var totPct = totInv > 0 ? (openPnl / totInv) * 100 : 0;
  var isUp = netProfit >= 0;

  setTxt("strip-cash", fmt(cash));
  setTxt("strip-wealth", fmt(wealth));
  setTxt("ui-wealth", fmt(wealth));
  setTxt("ui-stock-val", fmt(totCur));
  setTxt("ui-cash", fmt(cash));
  setTxt("ui-div-total", fmt(totalGoalBonuses));
  setTxt("nav-hold-badge", String(portfolio.length));

  var pnlEl = byId("ui-pnl");
  if (pnlEl) {
    pnlEl.innerText = (isUp ? "+" : "") + fmt(netProfit) + " (" + (totPct >= 0 ? "+%" : "%") + totPct.toFixed(1) + ")";
    pnlEl.style.background = isUp ? "rgba(0,230,118,0.15)" : "rgba(244,63,94,0.15)";
    pnlEl.style.color = isUp ? "#00e676" : "#fb7185";
  }

  var sorted = players.slice().sort(function(a, b) { return b.change - a.change; });
  setHtm("ui-gainers", sorted.slice(0, 3).map(function(p) {
    return '<div class="mover-row" onclick="openTradeModal(' + p.id + ')"><span>' + p.name + '</span><b class="c-up">+%' + p.change.toFixed(1) + '</b></div>';
  }).join(""));
  setHtm("ui-losers", sorted.slice().reverse().slice(0, 3).map(function(p) {
    return '<div class="mover-row" onclick="openTradeModal(' + p.id + ')"><span>' + p.name + '</span><b class="c-down">%' + p.change.toFixed(1) + '</b></div>';
  }).join(""));

  var list = players.slice();
  if (currentFilter === "TOP_FORM") list.sort(function(a, b) { return b.change - a.change; });
  else if (currentFilter !== "ALL") list = list.filter(function(p) { return p.team === currentFilter; });

  setHtm("ui-market", list.map(function(p) {
    var up = p.change >= 0;
    var held = portfolio.find(function(x) { return x.id === p.id; });
    var st = p.pos === "Kaleci" ? "Sezon: " + p.apps + " Maç • " + p.saves + " Kurtarış" : "Sezon: " + p.apps + " Maç • " + p.goals + " Gol • " + p.assists + " Asist";
    return '<div class="p-card" onclick="openTradeModal(' + p.id + ')"><div class="p-info"><div class="p-badges"><span class="t-badge ' + p.team.toLowerCase() + '">' + p.team + '</span><span class="pos-badge">' + p.pos + '</span>' + (held ? '<span class="inv-badge">Yatırımım Var</span>' : '') + '</div><div class="p-name">' + p.name + '</div><div class="p-sub">' + st + '</div></div><div class="p-chart">' + makeSparkline(p.hist, up) + '</div><div class="p-price-col"><div class="p-price ' + (up ? "c-up" : "c-down") + '">' + (up ? "+%" : "%") + p.change.toFixed(1) + '</div><div class="p-chg">Reyting: ' + p.rating.toFixed(1) + '</div></div></div>';
  }).join(""));

  setHtm("ui-fixtures-list", ["BJK", "GS", "FB"].map(function(k) {
    var f = clubFixtures[k];
    return '<div class="fixture-card"><div style="display:flex; justify-content:space-between; align-items:center;"><b style="font-size:14px; color:#fff;">' + f.clubName + '</b><span class="t-badge ' + f.badge + '">Süper Lig</span></div><div class="fix-row"><div class="fix-box"><div style="font-size:9px; color:#94a3b8; font-weight:800;">SON OYNANAN MAÇ</div><div style="font-size:12px; font-weight:800; color:#fff; margin-top:3px;">' + f.lastMatch + '</div><div style="font-size:10px; color:#94a3b8; margin-top:2px;">' + f.lastDate + '</div></div><div class="fix-box" style="border-color:rgba(0,230,118,0.3);"><div style="font-size:9px; color:#00e676; font-weight:800;">SIRADAKİ MAÇ</div><div style="font-size:12px; font-weight:800; color:#fff; margin-top:3px;">' + f.nextMatch + '</div><div style="font-size:10px; color:#94a3b8; margin-top:2px;">' + f.nextDate + '</div></div></div></div>';
  }).join(""));

  setHtm("ui-div-winners", getBestOfWeek().map(function(w) {
    var own = portfolio.find(function(x) { return x.id === w.p.id && x.invested >= MIN_INV_BONUS; });
    return '<div class="div-item" onclick="openTradeModal(' + w.p.id + ')">' + (own ? '<span class="div-won-tag">AKTİF</span>' : '') + '<div style="font-size:10px; font-weight:800; color:#fbbf24;">' + w.cat + '</div><div style="font-size:13px; font-weight:900; color:#fff; margin-top:3px;">' + w.p.name + '</div><div style="font-size:11px; font-weight:800; color:#00e676; margin-top:3px;">+' + fmt(w.bonus) + '</div></div>';
  }).join(""));

  setTxt("ui-hold-count", portfolio.length + " Oyuncu");
  setHtm("ui-holdings", portfolio.length === 0 ? '<div style="text-align:center; padding:14px; font-size:11px; color:#64748b;">Aktif oyuncu yatırımınız yok.</div>' : portfolio.map(function(it) {
    var p = players.find(function(x) { return x.id === it.id; });
    var diff = it.currentVal - it.invested;
    var pct = it.invested > 0 ? (diff / it.invested) * 100 : 0;
    var up = diff >= 0;
    return '<div class="hold-card" onclick="openTradeModal(' + p.id + ')"><div><div style="font-size:13px; font-weight:800; color:#fff;">' + p.name + '</div><div style="font-size:10px; color:#94a3b8; margin-top:2px;">Yatırılan: ' + fmt(it.invested) + ' • Gol Ödülü: <b style="color:#fbbf24;">+' + fmt(it.bonusEarned) + '</b></div></div><div style="text-align:right;"><div style="font-size:13px; font-weight:900; color:#fff;">' + fmt(it.currentVal) + '</div><div style="font-size:11px; font-weight:800;" class="' + (up ? "c-up" : "c-down") + '">' + (up ? "+" : "") + fmt(diff) + ' (' + (up ? "+%" : "%") + pct.toFixed(1) + ')</div></div></div>';
  }).join(""));

  setHtm("ui-ledger", ledger.slice(0, 8).map(function(tx) {
    return '<div class="tx-row"><span style="color:#cbd5e1;">' + tx.title + '</span><b style="color:' + tx.color + ';">' + tx.amt + '</b></div>';
  }).join(""));
}

window.simulateWeek = function() {
  var won = 0;
  players.forEach(function(p) {
    var g = 0, a = 0, sv = 0, cs = 0;
    p.apps += 1;
    if (Math.random() > 0.15) p.starts += 1;
    if (p.pos === "Forvet") { g = Math.random() > 0.58 ? (Math.random() > 0.82 ? 2 : 1) : 0; a = Math.random() > 0.75 ? 1 : 0; }
    else if (p.pos === "Orta Saha") { g = Math.random() > 0.78 ? 1 : 0; a = Math.random() > 0.55 ? 1 : 0; }
    else { sv = Math.floor(Math.random() * 5) + 2; cs = Math.random() > 0.55 ? 1 : 0; }

    p.goals += g; p.assists += a; p.saves += sv; p.cs += cs;
    var pct = Math.max(-12, Math.min(18, (Math.random() * 12 - 5.5) + (g * 6.5) + (a * 4) + (cs * 4.5)));
    p.change = pct;
    p.rating = Math.min(9.8, Math.max(5.8, 6.8 + (pct / 10)));
    p.hist.push(Number((p.hist[p.hist.length - 1] * (1 + pct / 100)).toFixed(1)));
    if (p.hist.length > 7) p.hist.shift();

    var held = portfolio.find(function(x) { return x.id === p.id; });
    if (held) {
      held.currentVal = Math.max(10, held.currentVal * (1 + pct / 100));
      if (g > 0 && held.invested >= MIN_INV_BONUS) {
        var pay = g * GOAL_FLAT_BONUS;
        cash += pay; totalGoalBonuses += pay; held.bonusEarned += pay; won += pay;
        ledger.unshift({ title: "Gol Ödülü: " + p.name + " (" + g + " Gol)", amt: "+" + fmt(pay), color: "#fbbf24" });
      }
    }
  });
  renderAll();
  showToast(won > 0 ? "Maçlar oynandı! Yüzdelik kar/zarar işlendi ve gollerden +" + fmt(won) + " kazandınız!" : "Performans yüzdeleri ve sezon verileri güncellendi!");
};

window.openTradeModal = function(id) {
  activeId = id;
  var p = players.find(function(x) { return x.id === id; });
  var held = portfolio.find(function(x) { return x.id === id; });
  var up = p.change >= 0;

  var mTeam = byId("m-team");
  if (mTeam) { mTeam.className = "t-badge " + p.team.toLowerCase(); mTeam.innerText = p.team; }
  setTxt("m-pos", p.pos);
  setTxt("m-name", p.name);

  var pctEl = byId("m-perf-pct");
  if (pctEl) { pctEl.innerText = (up ? "+%" : "%") + p.change.toFixed(1); pctEl.className = up ? "c-up" : "c-down"; }

  if (p.pos === "Kaleci") {
    setHtm("m-season-grid", '<div class="s-box"><div class="s-val">' + p.apps + '</div><div class="s-lbl">Maç</div></div><div class="s-box"><div class="s-val">' + p.starts + '</div><div class="s-lbl">İlk 11</div></div><div class="s-box"><div class="s-val" style="color:#00e676;">' + p.saves + '</div><div class="s-lbl">Kurtarış</div></div><div class="s-box"><div class="s-val" style="color:#fbbf24;">' + p.cs + '</div><div class="s-lbl">Golsüz</div></div>');
  } else {
    setHtm("m-season-grid", '<div class="s-box"><div class="s-val">' + p.apps + '</div><div class="s-lbl">Maç</div></div><div class="s-box"><div class="s-val">' + p.starts + '</div><div class="s-lbl">İlk 11</div></div><div class="s-box"><div class="s-val" style="color:#00e676;">' + p.goals + '</div><div class="s-lbl">Gol</div></div><div class="s-box"><div class="s-val" style="color:#38bdf8;">' + p.assists + '</div><div class="s-lbl">Asist</div></div>');
  }

  setTxt("m-scores", "Sezon Reytingi: " + p.rating.toFixed(1));
  setHtm("m-chart", makeSparkline(p.hist, up, 320, 42));
  setTxt("m-owned", "Yatırımım: " + (held ? fmt(held.currentVal) : "₺0,00"));
  setTxt("m-cash-avail", "Nakit: " + fmt(cash));
  var inp = byId("m-amount"); if (inp) inp.value = 1000;
  var md = byId("modal-trade"); if (md) md.classList.add("open");
};

window.closeTradeModal = function() { var m = byId("modal-trade"); if (m) m.classList.remove("open"); };
window.setInvAmt = function(v) { var e = byId("m-amount"); if (e) e.value = v; };
window.setMaxInv = function() { var e = byId("m-amount"); if (e) e.value = Math.max(100, Math.floor(cash)); };
window.stepInv = function(d) { var e = byId("m-amount"); if (e) e.value = Math.max(100, (Number(e.value) || 1000) + d); };

window.execInvest = function(type) {
  var p = players.find(function(x) { return x.id === activeId; });
  var inp = byId("m-amount");
  var amt = Math.max(1, Number(inp ? inp.value : 0) || 0);
  var held = portfolio.find(function(x) { return x.id === p.id; });

  if (type === "INVEST") {
    if (amt < 100) return showToast("Minimum yatırım 100 TL olmalıdır.");
    if (cash < amt) return showToast("Nakit yetersiz!");
    cash -= amt;
    if (held) { held.invested += amt; held.currentVal += amt; }
    else portfolio.push({ id: p.id, invested: amt, currentVal: amt, bonusEarned: 0 });
    ledger.unshift({ title: "Yatırım: " + p.name, amt: "-" + fmt(amt), color: "#cbd5e1" });
    showToast(p.name + " için " + fmt(amt) + " yatırım yapıldı!");
  } else {
    if (!held || held.currentVal <= 0) return showToast("Bu oyuncuda yatırımınız yok!");
    var pull = Math.min(amt, held.currentVal);
    var costPart = held.invested * (pull / held.currentVal);
    realizedPnl += (pull - costPart);
    cash += pull;
    held.currentVal -= pull;
    held.invested -= costPart;
    if (held.currentVal < 1) portfolio = portfolio.filter(function(x) { return x.id !== p.id; });
    ledger.unshift({ title: "Yatırım Çekimi: " + p.name, amt: "+" + fmt(pull), color: "#00e676" });
    showToast(fmt(pull) + " nakit bakiyeye aktarıldı!");
  }
  window.closeTradeModal();
  renderAll();
};

window.openBankModal = function(m) {
  bankMode = m;
  setTxt("b-avail", fmt(cash));
  setTxt("b-title", m === "DEPOSIT" ? "+ Hesaba Para Yatır (FAST)" : "- Banka Hesabına Para Çek");
  var btn = byId("b-submit-btn");
  if (btn) {
    btn.innerText = m === "DEPOSIT" ? "HESABA PARA YATIR" : "IBAN'A PARA ÇEK";
    btn.style.background = m === "DEPOSIT" ? "#00e676" : "#f43f5e";
    btn.style.color = m === "DEPOSIT" ? "#032212" : "#fff";
  }
  var md = byId("modal-bank"); if (md) md.classList.add("open");
};

window.closeBankModal = function() { var m = byId("modal-bank"); if (m) m.classList.remove("open"); };
window.setBankAmt = function(v) { var e = byId("b-amount"); if (e) e.value = v; };

window.execBankTransfer = function() {
  var e = byId("b-amount");
  var amt = Number(e ? e.value : 0) || 0;
  if (amt <= 0) return showToast("Geçerli tutar girin.");
  if (bankMode === "DEPOSIT") {
    cash += amt;
    ledger.unshift({ title: "FAST Para Yatırma", amt: "+" + fmt(amt), color: "#00e676" });
    showToast(fmt(amt) + " yatırıldı!");
  } else {
    if (amt > cash) return showToast("Çekilebilir nakit yetersiz!");
    cash -= amt;
    ledger.unshift({ title: "IBAN Para Çekme", amt: "-" + fmt(amt), color: "#fb7185" });
    showToast(fmt(amt) + " çekildi!");
  }
  window.closeBankModal();
  renderAll();
};

window.filterTeam = function(t, btn) {
  currentFilter = t;
  var btns = document.querySelectorAll(".f-btn");
  for (var i = 0; i < btns.length; i++) btns[i].classList.remove("active");
  if (btn) btn.classList.add("active");
  renderAll();
};

applyLogo(selectedLogoId);
renderAll();
window.syncLiveSuperLig(false);
syncDailySportsNews();
})();
