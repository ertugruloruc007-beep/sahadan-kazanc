(function() {
var GOAL_BONUS = 500, MIN_BONUS_INV = 10000, CAP = 10;
var completedWeek = 15, upcomingWeek = 16;
var cash = 25000, realizedPnl = 0, totalGoalBonuses = 500;
var currentFilter = "ALL", activeId = null, bankMode = "DEPOSIT", toastTimer = null;
var selectedLogoId = Number(localStorage.getItem("sk_logo_v6") || 1);

function byId(i) { return document.getElementById(i); }
function setTxt(i, v) { var e = byId(i); if (e) e.innerText = v; }
function setHtm(i, v) { var e = byId(i); if (e) e.innerHTML = v; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function fmt(n) { return "₺" + Number(n).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

function getLogoSvg(id) {
  if (id === 1) return '<svg viewBox="0 0 120 120" width="100%" height="100%"><defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#10b981"/><stop offset="100%" stop-color="#022c22"/></linearGradient><linearGradient id="au" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/></linearGradient></defs><rect width="120" height="120" rx="28" fill="#041f1a"/><path d="M60 8 L103 24 V58 C103 86 84 103 60 113 C36 103 17 86 17 58 V24 Z" fill="url(#g1)" stroke="url(#au)" stroke-width="5.5"/><path d="M60 17 L94 30 V57 C94 79 78 93 60 102 C42 93 26 79 26 57 V30 Z" fill="#03221c" stroke="#34d399" stroke-width="1.5"/><polygon points="60,20 63,28 72,28 65,33 68,42 60,37 52,42 55,33 48,28 57,28" fill="url(#au)"/><polyline points="30,76 49,57 60,65 85,35" fill="none" stroke="#00e676" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/><polygon points="89,30 92,48 75,36" fill="url(#au)"/></svg>';
  if (id === 2) return '<svg viewBox="0 0 120 120" width="100%" height="100%"><defs><linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="100%" stop-color="#b45309"/></linearGradient></defs><rect width="120" height="120" rx="28" fill="#09090b" stroke="url(#g2)" stroke-width="5"/><polygon points="36,30 48,18 60,30 72,18 84,30 80,42 40,42" fill="url(#g2)"/><text x="60" y="78" text-anchor="middle" fill="#fff" font-size="36" font-weight="900" font-family="Arial">SK</text><polyline points="26,96 50,84 66,90 94,70" fill="none" stroke="#00e676" stroke-width="7" stroke-linecap="round"/></svg>';
  if (id === 3) return '<svg viewBox="0 0 120 120" width="100%" height="100%"><defs><linearGradient id="g3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#1e1b4b"/></linearGradient></defs><rect width="120" height="120" rx="28" fill="url(#g3)"/><circle cx="60" cy="60" r="44" fill="#090d16" stroke="#38bdf8" stroke-width="3.5"/><rect x="33" y="64" width="11" height="22" rx="3" fill="#38bdf8"/><rect x="51" y="48" width="11" height="38" rx="3" fill="#00e676"/><rect x="69" y="30" width="11" height="56" rx="3" fill="#fbbf24"/><path d="M24 54 Q56 16 94 26" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="92" cy="27" r="9" fill="#fbbf24"/></svg>';
  if (id === 4) return '<svg viewBox="0 0 120 120" width="100%" height="100%"><defs><linearGradient id="g4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f43f5e"/><stop offset="100%" stop-color="#4c0519"/></linearGradient></defs><rect width="120" height="120" rx="28" fill="url(#g4)"/><polygon points="60,9 105,34 105,86 60,111 15,86 15,34" fill="#18040b" stroke="#fbbf24" stroke-width="5"/><circle cx="60" cy="52" r="21" fill="none" stroke="#fbbf24" stroke-width="4"/><polygon points="60,40 69,47 65,58 55,58 51,47" fill="#fbbf24"/><polyline points="30,90 54,72 66,79 90,56" fill="none" stroke="#00e676" stroke-width="7.5" stroke-linecap="round"/></svg>';
  return '<svg viewBox="0 0 120 120" width="100%" height="100%"><defs><linearGradient id="g5" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#00e676"/><stop offset="100%" stop-color="#0284c7"/></linearGradient></defs><rect width="120" height="120" rx="28" fill="#060b14"/><rect x="10" y="10" width="100" height="100" rx="22" fill="none" stroke="url(#g5)" stroke-width="4.5"/><path d="M32 78 L52 54 L66 66 L88 34" fill="none" stroke="url(#g5)" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><polygon points="92,28 95,48 76,34" fill="#fbbf24"/></svg>';
}

var LOGO_INFO = [
  { id: 1, title: "1. Altın Şampiyon Kalkanı (VIP)", desc: "Çift altın çerçeveli 3B zümrüt kalkan ve yükseliş oku" },
  { id: 2, title: "2. Kraliyet Tacı ve SK Arması", desc: "Siyah altın lüks taçlı yatırım arması" },
  { id: 3, title: "3. Stadyum Yörüngesi ve Mum Grafik", desc: "Neon mavi finans çubukları ve altın yıldız top" },
  { id: 4, title: "4. Yakut Elmas Futbol Borsası", desc: "Altıgen yakut çerçeve, altın top ve yeşil yükseliş" },
  { id: 5, title: "5. Modern FinTech Yükseliş İkonu", desc: "Midas tarzı keskin neon yeşil-mavi borsa ikonu" }
];

var players = [
  { id: 1, name: "Orkun Kökçü", team: "BJK", pos: "Orta Saha", mult: 0.85, change: 3.8, rating: 7.7, apps: 15, starts: 15, goals: 4, assists: 5, saves: 0, cs: 0, hist: [100, 101.5, 101, 102.8, 103.8] },
  { id: 2, name: "Dusan Vlahoviç", team: "BJK", pos: "Forvet", mult: 0.55, change: 3.0, rating: 8.1, apps: 15, starts: 14, goals: 10, assists: 2, saves: 0, cs: 0, hist: [100, 101.2, 102, 102.2, 103.0] },
  { id: 3, name: "Aleksander Nübel", team: "BJK", pos: "Kaleci", mult: 0.85, change: -1.8, rating: 6.9, apps: 15, starts: 15, goals: 0, assists: 0, saves: 48, cs: 5, hist: [101, 100.5, 100, 99.4, 98.2] },
  { id: 4, name: "İlhan Fakılı", team: "BJK", pos: "Forvet", mult: 1.35, change: 5.2, rating: 7.4, apps: 10, starts: 3, goals: 2, assists: 2, saves: 0, cs: 0, hist: [96, 98, 100, 102.5, 105.2] },
  { id: 5, name: "Leandro Trossard", team: "BJK", pos: "Orta Saha", mult: 0.85, change: -2.4, rating: 6.8, apps: 14, starts: 11, goals: 3, assists: 3, saves: 0, cs: 0, hist: [102, 101, 100.2, 99.5, 97.6] },
  { id: 6, name: "Romelu Lukaku", team: "FB", pos: "Forvet", mult: 0.55, change: 2.9, rating: 7.9, apps: 15, starts: 14, goals: 9, assists: 3, saves: 0, cs: 0, hist: [99, 100.2, 101, 101.8, 102.9] },
  { id: 7, name: "Kerem Aktürkoğlu", team: "FB", pos: "Forvet", mult: 0.85, change: 4.1, rating: 8.2, apps: 15, starts: 15, goals: 8, assists: 6, saves: 0, cs: 0, hist: [98, 100, 101.5, 102.6, 104.1] },
  { id: 8, name: "Ngolo Kante", team: "FB", pos: "Orta Saha", mult: 0.85, change: 1.9, rating: 7.3, apps: 14, starts: 14, goals: 1, assists: 2, saves: 0, cs: 0, hist: [99.5, 100, 100.4, 101.1, 101.9] },
  { id: 9, name: "İsmail Yüksek", team: "FB", pos: "Orta Saha", mult: 1.35, change: -3.5, rating: 6.6, apps: 12, starts: 8, goals: 0, assists: 1, saves: 0, cs: 0, hist: [102, 100.8, 99.5, 98.2, 96.5] },
  { id: 10, name: "Ederson", team: "FB", pos: "Kaleci", mult: 0.55, change: 2.4, rating: 7.6, apps: 15, starts: 15, goals: 0, assists: 1, saves: 42, cs: 7, hist: [99, 100, 100.8, 101.5, 102.4] },
  { id: 11, name: "Victor Osimhen", team: "GS", pos: "Forvet", mult: 0.55, change: 3.0, rating: 8.6, apps: 15, starts: 14, goals: 12, assists: 4, saves: 0, cs: 0, hist: [99, 100.4, 101.2, 102, 103.0] },
  { id: 12, name: "Leroy Sane", team: "GS", pos: "Forvet", mult: 0.55, change: 2.2, rating: 7.5, apps: 14, starts: 12, goals: 5, assists: 5, saves: 0, cs: 0, hist: [99, 99.8, 100.5, 101.3, 102.2] },
  { id: 13, name: "Gabriel Sara", team: "GS", pos: "Orta Saha", mult: 0.85, change: 4.0, rating: 8.0, apps: 15, starts: 15, goals: 3, assists: 7, saves: 0, cs: 0, hist: [98, 99.6, 101.2, 102.5, 104.0] },
  { id: 14, name: "Uğurcan Çakır", team: "GS", pos: "Kaleci", mult: 0.85, change: -4.2, rating: 6.5, apps: 15, starts: 15, goals: 0, assists: 0, saves: 52, cs: 4, hist: [102, 100.5, 99, 97.4, 95.8] },
  { id: 15, name: "Yunus Akgün", team: "GS", pos: "Orta Saha", mult: 1.35, change: 5.1, rating: 8.1, apps: 15, starts: 14, goals: 6, assists: 6, saves: 0, cs: 0, hist: [97, 99, 101.2, 103, 105.1] }
];

var portfolio = [
  { id: 11, invested: 10000, currentVal: 10300, bonusEarned: 500 },
  { id: 1, invested: 2500, currentVal: 2595, bonusEarned: 0 },
  { id: 4, invested: 1000, currentVal: 1052, bonusEarned: 0 }
];

var ledger = [
  { title: "Osimhen Gol Ödülü (1 Gol)", amt: "+₺500,00", color: "#fbbf24" },
  { title: "FAST Bakiye Yükleme", amt: "+₺38.500,00", color: "#00e676" }
];

var week15Matches = [
  { home: "Beşiktaş", away: "Gaziantep FK", score: "2 - 2", date: "15. Hafta • Maç Sonucu", big: true },
  { home: "Galatasaray", away: "Samsunspor", score: "3 - 2", date: "15. Hafta • Maç Sonucu", big: true },
  { home: "Başakşehir", away: "Fenerbahçe", score: "1 - 1", date: "15. Hafta • Maç Sonucu", big: true },
  { home: "Göztepe", away: "Trabzonspor", score: "1 - 2", date: "15. Hafta • Maç Sonucu", big: false },
  { home: "Eyüpspor", away: "Kayserispor", score: "1 - 1", date: "15. Hafta • Maç Sonucu", big: false },
  { home: "Konyaspor", away: "Çaykur Rizespor", score: "1 - 1", date: "15. Hafta • Maç Sonucu", big: false },
  { home: "Alanyaspor", away: "Antalyaspor", score: "0 - 0", date: "15. Hafta • Maç Sonucu", big: false },
  { home: "Kasımpaşa", away: "Kocaelispor", score: "2 - 1", date: "15. Hafta • Maç Sonucu", big: false }
];

var week16Matches = [
  { home: "Trabzonspor", away: "Beşiktaş", time: "Pazar • 20:00", date: "16. Hafta", big: true },
  { home: "Antalyaspor", away: "Galatasaray", time: "Cumartesi • 20:00", date: "16. Hafta", big: true },
  { home: "Fenerbahçe", away: "Konyaspor", time: "Pazar • 17:00", date: "16. Hafta", big: true },
  { home: "Gaziantep FK", away: "Göztepe", time: "Pazar • 14:30", date: "16. Hafta", big: false },
  { home: "Samsunspor", away: "Başakşehir", time: "Cumartesi • 17:00", date: "16. Hafta", big: false },
  { home: "Çaykur Rizespor", away: "Eyüpspor", time: "Cumartesi • 14:30", date: "16. Hafta", big: false },
  { home: "Kayserispor", away: "Alanyaspor", time: "Pazartesi • 20:00", date: "16. Hafta", big: false },
  { home: "Kasımpaşa", away: "Gençlerbirliği", time: "Cuma • 20:00", date: "16. Hafta", big: false }
];

var headlines = [
  "Avrupa devlerinin gözlemcileri Victor Osimhen ve Yunus Akgün için İstanbul'daki maçı tribünden takip etti.",
  "Real Madrid ve Manchester City yaz transfer döneminde orta saha takviyesi için dev bütçe ayırdı.",
  "Beşiktaş'ta genç hücumcu İlhan Fakılı antrenmanlardaki skorer performansıyla teknik heyetin gözüne girdi.",
  "Premier Lig'de Arsenal ve Liverpool devre arası golcü transferi için resmi temaslara başladı.",
  "Fenerbahçe'de Kerem Aktürkoğlu hücum hattındaki gol ve asist katkısıyla takımın en üretken ismi oldu.",
  "Şampiyonlar Ligi'nde dev kulüpler yeni sezon kadro planlaması için genç yıldızları yakın takibe aldı.",
  "Beşiktaş'ta Orkun Kökçü ve Dusan Vlahoviç ikilisinin hücum organizasyonlarındaki uyumu dikkat çekiyor.",
  "İtalya Serie A'da Inter ve Juventus Güney Amerikalı genç kanat oyuncuları için transfer yarışına girdi.",
  "Galatasaray'da Gabriel Sara duran toplardaki isabet oranı ve asistleriyle Avrupa listelerinde zirveye çıktı.",
  "Barcelona altyapıdan yetişen genç yıldızlarıyla uzun vadeli yeni sözleşmeler imzalamaya hazırlanıyor.",
  "Fenerbahçe kalesinde Ederson kritik kurtarışlarıyla bu sezon ligin en güven veren isimleri arasında yer aldı.",
  "Bayern Münih ve Paris Saint-Germain sezon sonunda serbest kalacak yıldız oyuncular için harekete geçti."
];

function showToast(m) {
  var e = byId("toast"); if (!e) return;
  e.innerHTML = m; e.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(function() { e.classList.remove("show"); }, 3400);
}

function applyLogo(id) {
  selectedLogoId = id;
  try { localStorage.setItem("sk_logo_v6", String(id)); } catch (e) {}
  var svg = getLogoSvg(id); setHtm("header-logo-box", svg);
  try {
    var img = new Image(), blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" }), u = URL.createObjectURL(blob);
    img.onload = function() { var c = document.createElement("canvas"); c.width = 180; c.height = 180; c.getContext("2d").drawImage(img, 0, 0, 180, 180); var l = byId("app-icon"); if (l) l.href = c.toDataURL("image/png"); URL.revokeObjectURL(u); };
    img.src = u;
  } catch (e) {}
}

window.openLogoModal = function() {
  setHtm("logo-options-grid", LOGO_INFO.map(function(l) {
    return '<div class="logo-card ' + (l.id === selectedLogoId ? "selected" : "") + '" onclick="selectLogoOption(' + l.id + ')"><div class="logo-preview">' + getLogoSvg(l.id) + '</div><div><div style="font-size:12px;font-weight:900;color:#fff">' + l.title + '</div><div style="font-size:10px;color:#94a3b8;margin-top:2px">' + l.desc + '</div></div></div>';
  }).join(""));
  byId("modal-logo").classList.add("open");
};
window.selectLogoOption = function(id) { applyLogo(id); window.openLogoModal(); showToast("Logo " + id + " uygulandı!"); };
window.closeLogoModal = function() { byId("modal-logo").classList.remove("open"); };

function renderTicker() {
  var grp = '<div class="tv-group">' + headlines.map(function(h) { return '<span>• ' + h + '</span>'; }).join("") + '</div>';
  var el = byId("ui-ticker");
  if (el) {
    el.innerHTML = grp + grp;
    el.style.animationDuration = Math.max(28, Math.round(headlines.join(" ").length * 0.04)) + "s";
  }
}

function cleanTxt(t) {
  return String(t || "").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/^\[[^\]]+\]\s*/g, "").replace(/\s*[-|]\s*(Fotomaç|Sabah|TRT Spor|CNN Türk|NTV Spor|Fanatik|Hürriyet).*$/i, "").trim();
}

async function syncNews() {
  var urls = ["https://www.trtspor.com.tr/futbol_articles.rss", "https://www.fotomac.com.tr/rss/dunya-futbolu.xml", "https://www.fotomac.com.tr/rss/super-lig.xml", "https://www.cnnturk.com/feed/rss/spor/futbol"];
  var buckets = [];
  for (var i = 0; i < urls.length; i++) {
    try {
      var r = await fetch("https://api.rss2json.com/v1/api.json?rss_url=" + encodeURIComponent(urls[i])), d = await r.json();
      if (d && d.items) buckets.push(d.items.slice(0, 6).map(function(x) { return cleanTxt(x.title); }).filter(function(s) { return s.length > 20; }));
    } catch (e) {}
  }
  var mix = [];
  for (var k = 0; k < 6; k++) { for (var b = 0; b < buckets.length; b++) { if (buckets[b] && buckets[b][k]) mix.push(buckets[b][k]); } }
  if (mix.length >= 6) { headlines = mix.slice(0, 20); renderTicker(); }
}

window.syncLiveSuperLig = async function(manual) {
  try {
    var now = new Date(), pad = function(n) { return n < 10 ? "0" + n : "" + n; }, fd = function(d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); };
    var p = new Date(now.getTime() - 7 * 86400000), f = new Date(now.getTime() + 8 * 86400000);
    var r = await fetch("https://site.api.espn.com/apis/site/v2/sports/soccer/tur.1/scoreboard?dates=" + fd(p) + "-" + fd(f));
    var d = await r.json(), evs = (d && d.events) || [], done = [], next = [];
    evs.forEach(function(ev) {
      var c = ev.competitions && ev.competitions[0]; if (!c || !c.competitors) return;
      var h = c.competitors.find(function(x) { return x.homeAway === "home"; }), a = c.competitors.find(function(x) { return x.homeAway === "away"; });
      if (!h || !a) return;
      var hn = h.team.shortDisplayName || h.team.name, an = a.team.shortDisplayName || a.team.name;
      var hs = typeof h.score === "object" ? h.score.displayValue : h.score, as = typeof a.score === "object" ? a.score.displayValue : a.score;
      var dt = new Date(ev.date), st = c.status && c.status.type, big = /Besiktas|Beşiktaş|Galatasaray|Fenerbah/i.test(hn + an);
      if (st && (st.completed || st.state === "post")) done.push({ home: hn, away: an, score: hs + " - " + as, date: dt.toLocaleDateString("tr-TR", { day: "numeric", month: "long" }) + " • Sonuç", big: big });
      else next.push({ home: hn, away: an, time: dt.toLocaleDateString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }), date: "Gelecek Maç", big: big });
    });
    if (done.length >= 4) week15Matches = done.slice(0, 9);
    if (next.length >= 4) week16Matches = next.slice(0, 9);
    renderAll();
    if (manual) showToast("Maç tablosu güncellendi!");
  } catch (e) { if (manual) showToast("Maç tablosu güncel!"); }
};

function spark(arr, up, w, h) {
  w = w || 54; h = h || 26;
  var mn = Math.min.apply(null, arr), mx = Math.max.apply(null, arr), rg = mx === mn ? 1 : mx - mn;
  var pts = arr.map(function(v, i) { return ((i / (arr.length - 1)) * w).toFixed(1) + "," + (h - ((v - mn) / rg) * (h - 6) - 3).toFixed(1); }).join(" ");
  return '<svg width="100%" height="100%" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none"><polyline fill="none" stroke="' + (up ? "#00e676" : "#fb7185") + '" stroke-width="2.2" stroke-linecap="round" points="' + pts + '"/></svg>';
}

window.switchTab = function(t) {
  ["market", "fixtures", "dividends", "portfolio"].forEach(function(x) { byId("page-" + x).classList.remove("active"); byId("nav-" + x).classList.remove("active"); });
  byId("page-" + t).classList.add("active"); byId("nav-" + t).classList.add("active"); window.scrollTo(0, 0);
};

function renderAll() {
  renderTicker();
  var tInv = 0, tCur = 0; portfolio.forEach(function(i) { tInv += i.invested; tCur += i.currentVal; });
  var wealth = cash + tCur, oPnl = tCur - tInv, net = oPnl + realizedPnl + totalGoalBonuses, pct = tInv > 0 ? (oPnl / tInv) * 100 : 0, up = net >= 0;

  setTxt("strip-cash", fmt(cash)); setTxt("strip-wealth", fmt(wealth));
  setTxt("ui-wealth", fmt(wealth)); setTxt("ui-stock-val", fmt(tCur)); setTxt("ui-cash", fmt(cash)); setTxt("ui-div-total", fmt(totalGoalBonuses)); setTxt("nav-hold-badge", String(portfolio.length));

  var pe = byId("ui-pnl");
  if (pe) { pe.innerText = (up ? "+" : "") + fmt(net) + " (" + (pct >= 0 ? "+%" : "%") + pct.toFixed(1) + ")"; pe.style.background = up ? "rgba(0,230,118,.15)" : "rgba(244,63,94,.15)"; pe.style.color = up ? "#00e676" : "#fb7185"; }

  var srt = players.slice().sort(function(a, b) { return b.change - a.change; });
  setHtm("ui-gainers", srt.slice(0, 3).map(function(p) { return '<div class="mover-row" onclick="openTradeModal(' + p.id + ')"><span>' + p.name + '</span><b class="c-up">+%' + p.change.toFixed(1) + '</b></div>'; }).join(""));
  setHtm("ui-losers", srt.slice().reverse().slice(0, 3).map(function(p) { return '<div class="mover-row" onclick="openTradeModal(' + p.id + ')"><span>' + p.name + '</span><b class="c-down">%' + p.change.toFixed(1) + '</b></div>'; }).join(""));

  var ls = players.slice();
  if (currentFilter === "TOP_FORM") ls.sort(function(a, b) { return b.change - a.change; });
  else if (currentFilter !== "ALL") ls = ls.filter(function(p) { return p.team === currentFilter; });

  setHtm("ui-market", ls.map(function(p) {
    var u = p.change >= 0, h = portfolio.find(function(x) { return x.id === p.id; });
    var st = p.pos === "Kaleci" ? "Sezon: " + p.apps + " Maç • " + p.saves + " Kurtarış" : "Sezon: " + p.apps + " Maç • " + p.goals + " Gol • " + p.assists + " Asist";
    return '<div class="p-card" onclick="openTradeModal(' + p.id + ')"><div class="p-info"><div class="p-badges"><span class="t-badge ' + p.team.toLowerCase() + '">' + p.team + '</span><span class="pos-badge">' + p.pos + '</span>' + (h ? '<span class="inv-badge">Yatırımım Var</span>' : '') + '</div><div class="p-name">' + p.name + '</div><div class="p-sub">' + st + '</div></div><div class="p-chart">' + spark(p.hist, u) + '</div><div class="p-price-col"><div class="p-price ' + (u ? "c-up" : "c-down") + '">' + (u ? "+%" : "%") + p.change.toFixed(1) + '</div><div class="p-chg">Reyting: ' + p.rating.toFixed(1) + '</div></div></div>';
  }).join(""));

  setHtm("ui-week15-list", week15Matches.map(function(m) { return '<div class="m-item ' + (m.big ? "big-club" : "") + '"><div><div class="m-teams">' + m.home + ' - ' + m.away + '</div><div class="m-date">' + m.date + '</div></div><div class="m-score-pill">' + m.score + '</div></div>'; }).join(""));
  setHtm("ui-week16-list", week16Matches.map(function(m) { return '<div class="m-item ' + (m.big ? "big-club" : "") + '"><div><div class="m-teams">' + m.home + ' - ' + m.away + '</div><div class="m-date">' + m.date + '</div></div><div class="m-time-pill">' + m.time + '</div></div>'; }).join(""));

  var f = players.filter(function(p) { return p.pos === "Forvet"; }).sort(function(a, b) { return b.rating - a.rating; })[0];
  var md = players.filter(function(p) { return p.pos === "Orta Saha"; }).sort(function(a, b) { return b.rating - a.rating; })[0];
  var gk = players.filter(function(p) { return p.pos === "Kaleci"; }).sort(function(a, b) { return b.rating - a.rating; })[0];
  var fm = srt[0];
  var wins = [{ cat: "Haftanın Forveti", p: f, b: 400 }, { cat: "Haftanın Orta Sahası", p: md, b: 350 }, { cat: "Haftanın Kalecisi", p: gk, b: 300 }, { cat: "Form Yıldızı", p: fm, b: 300 }];

  setHtm("ui-div-winners", wins.map(function(w) {
    var own = portfolio.find(function(x) { return x.id === w.p.id && x.invested >= MIN_BONUS_INV; });
    return '<div class="div-item" onclick="openTradeModal(' + w.p.id + ')">' + (own ? '<span class="div-won-tag">AKTİF</span>' : '') + '<div style="font-size:10px;font-weight:800;color:#fbbf24">' + w.cat + '</div><div style="font-size:13px;font-weight:900;color:#fff;margin-top:3px">' + w.p.name + '</div><div style="font-size:11px;font-weight:800;color:#00e676;margin-top:3px">+' + fmt(w.b) + '</div></div>';
  }).join(""));

  setTxt("ui-hold-count", portfolio.length + " Oyuncu");
  setHtm("ui-holdings", portfolio.length === 0 ? '<div style="text-align:center;padding:14px;font-size:11px;color:#64748b">Aktif oyuncu yatırımınız yok.</div>' : portfolio.map(function(it) {
    var p = players.find(function(x) { return x.id === it.id; }), df = it.currentVal - it.invested, pc = it.invested > 0 ? (df / it.invested) * 100 : 0, u = df >= 0;
    return '<div class="hold-card" onclick="openTradeModal(' + p.id + ')"><div><div style="font-size:13px;font-weight:800;color:#fff">' + p.name + '</div><div style="font-size:10px;color:#94a3b8;margin-top:2px">Yatırılan: ' + fmt(it.invested) + ' • Gol Ödülü: <b style="color:#fbbf24">+' + fmt(it.bonusEarned) + '</b></div></div><div style="text-align:right"><div style="font-size:13px;font-weight:900;color:#fff">' + fmt(it.currentVal) + '</div><div style="font-size:11px;font-weight:800" class="' + (u ? "c-up" : "c-down") + '">' + (u ? "+" : "") + fmt(df) + ' (' + (u ? "+%" : "%") + pc.toFixed(1) + ')</div></div></div>';
  }).join(""));

  setHtm("ui-ledger", ledger.slice(0, 8).map(function(tx) { return '<div class="tx-row"><span style="color:#cbd5e1">' + tx.title + '</span><b style="color:' + tx.color + '">' + tx.amt + '</b></div>'; }).join(""));
}

window.simulateWeek = function() {
  var won = 0, tWin = { BJK: Math.random() > 0.42, GS: Math.random() > 0.35, FB: Math.random() > 0.38 };
  players.forEach(function(p) {
    var g = 0, a = 0, sv = 0, cs = 0; p.apps += 1; if (Math.random() > 0.15) p.starts += 1;
    if (p.pos === "Forvet") { g = Math.random() > (p.mult < 0.7 ? 0.45 : 0.65) ? (Math.random() > 0.85 ? 2 : 1) : 0; a = Math.random() > 0.76 ? 1 : 0; }
    else if (p.pos === "Orta Saha") { g = Math.random() > 0.78 ? 1 : 0; a = Math.random() > 0.55 ? 1 : 0; }
    else { sv = Math.floor(Math.random() * 5) + 2; cs = tWin[p.team] && Math.random() > 0.45 ? 1 : 0; }
    p.goals += g; p.assists += a; p.saves += sv; p.cs += cs;

    var raw = (Math.random() * 2.0 - 1.0) + (tWin[p.team] ? 1.8 : -1.8) + (g * 3.5) + (a * 2.1) + (cs * 3.0);
    if (g === 0 && a === 0 && cs === 0 && !tWin[p.team]) raw -= 1.5;
    var pct = Number(clamp(raw * p.mult, -CAP, CAP).toFixed(1));
    p.change = pct; p.rating = clamp(6.9 + (pct / 6), 5.8, 9.6);
    p.hist.push(Number((p.hist[p.hist.length - 1] * (1 + pct / 100)).toFixed(1)));
    if (p.hist.length > 7) p.hist.shift();

    var held = portfolio.find(function(x) { return x.id === p.id; });
    if (held) {
      held.currentVal = Math.max(10, held.currentVal * (1 + pct / 100));
      if (g > 0 && held.invested >= MIN_BONUS_INV) {
        var pay = g * GOAL_BONUS; cash += pay; totalGoalBonuses += pay; held.bonusEarned += pay; won += pay;
        ledger.unshift({ title: "Gol Ödülü: " + p.name + " (" + g + " Gol)", amt: "+" + fmt(pay), color: "#fbbf24" });
      }
    }
  });
  renderAll();
  showToast(won > 0 ? "Maçlar tamamlandı! Yüzdeler güncellendi ve +" + fmt(won) + " gol ödülü kazandınız!" : "Maç performanslarına göre oyuncu değerleri güncellendi!");
};

window.openTradeModal = function(id) {
  activeId = id;
  var p = players.find(function(x) { return x.id === id; }), held = portfolio.find(function(x) { return x.id === id; }), u = p.change >= 0;
  var mt = byId("m-team"); mt.className = "t-badge " + p.team.toLowerCase(); mt.innerText = p.team;
  setTxt("m-pos", p.pos); setTxt("m-name", p.name);
  var pe = byId("m-perf-pct"); pe.innerText = (u ? "+%" : "%") + p.change.toFixed(1); pe.className = u ? "c-up" : "c-down";
  if (p.pos === "Kaleci") setHtm("m-season-grid", '<div class="s-box"><div class="s-val">' + p.apps + '</div><div class="s-lbl">Maç</div></div><div class="s-box"><div class="s-val">' + p.starts + '</div><div class="s-lbl">İlk 11</div></div><div class="s-box"><div class="s-val" style="color:#00e676">' + p.saves + '</div><div class="s-lbl">Kurtarış</div></div><div class="s-box"><div class="s-val" style="color:#fbbf24">' + p.cs + '</div><div class="s-lbl">Golsüz</div></div>');
  else setHtm("m-season-grid", '<div class="s-box"><div class="s-val">' + p.apps + '</div><div class="s-lbl">Maç</div></div><div class="s-box"><div class="s-val">' + p.starts + '</div><div class="s-lbl">İlk 11</div></div><div class="s-box"><div class="s-val" style="color:#00e676">' + p.goals + '</div><div class="s-lbl">Gol</div></div><div class="s-box"><div class="s-val" style="color:#38bdf8">' + p.assists + '</div><div class="s-lbl">Asist</div></div>');
  setTxt("m-scores", "Sezon Reytingi: " + p.rating.toFixed(1));
  setHtm("m-chart", spark(p.hist, u, 320, 42));
  setTxt("m-owned", "Yatırımım: " + (held ? fmt(held.currentVal) : "₺0,00"));
  setTxt("m-cash-avail", "Nakit: " + fmt(cash));
  byId("m-amount").value = 1000;
  byId("modal-trade").classList.add("open");
};

window.closeTradeModal = function() { byId("modal-trade").classList.remove("open"); };
window.setInvAmt = function(v) { byId("m-amount").value = v; };
window.stepInv = function(d) { var e = byId("m-amount"); e.value = Math.max(100, (Number(e.value) || 1000) + d); };

window.execInvest = function(t) {
  var p = players.find(function(x) { return x.id === activeId; }), amt = Math.max(1, Number(byId("m-amount").value) || 0), held = portfolio.find(function(x) { return x.id === p.id; });
  if (t === "INVEST") {
    if (amt < 100) return showToast("Minimum yatırım 100 TL olmalıdır.");
    if (cash < amt) return showToast("Nakit yetersiz!");
    cash -= amt;
    if (held) { held.invested += amt; held.currentVal += amt; } else portfolio.push({ id: p.id, invested: amt, currentVal: amt, bonusEarned: 0 });
    ledger.unshift({ title: "Yatırım: " + p.name, amt: "-" + fmt(amt), color: "#cbd5e1" });
    showToast(p.name + " için " + fmt(amt) + " yatırım yapıldı!");
  } else {
    if (!held || held.currentVal <= 0) return showToast("Bu oyuncuda yatırımınız yok!");
    var pull = Math.min(amt, held.currentVal), cp = held.invested * (pull / held.currentVal);
    realizedPnl += (pull - cp); cash += pull; held.currentVal -= pull; held.invested -= cp;
    if (held.currentVal < 1) portfolio = portfolio.filter(function(x) { return x.id !== p.id; });
    ledger.unshift({ title: "Yatırım Çekimi: " + p.name, amt: "+" + fmt(pull), color: "#00e676" });
    showToast(fmt(pull) + " nakit bakiyeye çekildi!");
  }
  window.closeTradeModal(); renderAll();
};

window.openBankModal = function(m) {
  bankMode = m; setTxt("b-avail", fmt(cash));
  setTxt("b-title", m === "DEPOSIT" ? "+ Hesaba Para Yatır (FAST)" : "- Banka Hesabına Para Çek");
  var b = byId("b-submit-btn"); b.innerText = m === "DEPOSIT" ? "HESABA PARA YATIR" : "IBAN'A PARA ÇEK";
  b.style.background = m === "DEPOSIT" ? "#00e676" : "#f43f5e"; b.style.color = m === "DEPOSIT" ? "#032212" : "#fff";
  byId("modal-bank").classList.add("open");
};
window.closeBankModal = function() { byId("modal-bank").classList.remove("open"); };
window.setBankAmt = function(v) { byId("b-amount").value = v; };

window.execBankTransfer = function() {
  var amt = Number(byId("b-amount").value) || 0; if (amt <= 0) return showToast("Geçerli tutar girin.");
  if (bankMode === "DEPOSIT") { cash += amt; ledger.unshift({ title: "FAST Para Yatırma", amt: "+" + fmt(amt), color: "#00e676" }); showToast(fmt(amt) + " yatırıldı!"); }
  else { if (amt > cash) return showToast("Çekilebilir nakit yetersiz!"); cash -= amt; ledger.unshift({ title: "IBAN Para Çekme", amt: "-" + fmt(amt), color: "#fb7185" }); showToast(fmt(amt) + " çekildi!"); }
  window.closeBankModal(); renderAll();
};

window.filterTeam = function(t, btn) {
  currentFilter = t; var bs = document.querySelectorAll(".f-btn");
  for (var i = 0; i < bs.length; i++) bs[i].classList.remove("active");
  if (btn) btn.classList.add("active"); renderAll();
};

applyLogo(selectedLogoId);
renderAll();
syncLiveSuperLig(false);
syncNews();
})();
// SON
