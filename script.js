(function() {
if (window.__SK_V3) return;
window.__SK_V3 = true;

var GOAL_FLAT_BONUS = 500.00;
var MIN_INV_BONUS = 10000.00;
var DAILY_CAP = 10.0;
var completedWeek = 15;
var upcomingWeek = 16;
var cash = 25000.00;
var realizedPnl = 0.00;
var totalGoalBonuses = 500.00;
var currentFilter = "ALL";
var activeId = null;
var bankMode = "DEPOSIT";
var toastTimer = null;
var selectedLogoId = 1;

try {
  selectedLogoId = Number(localStorage.getItem("sk_logo_v3") || 1);
} catch (e) {}

function byId(id) { return document.getElementById(id); }
function setTxt(id, v) { var e = byId(id); if (e) e.innerText = v; }
function setHtm(id, v) { var e = byId(id); if (e) e.innerHTML = v; }
function clamp(v, mn, mx) { return Math.max(mn, Math.min(mx, v)); }

function getLogoSvg(id) {
  if (id === 1) {
    return '<svg viewBox="0 0 120 120" width="100%" height="100%">' +
      '<defs><linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#065f46"/><stop offset="50%" stop-color="#022c22"/><stop offset="100%" stop-color="#090d16"/></linearGradient>' +
      '<linearGradient id="gd1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="100%" stop-color="#d97706"/></linearGradient></defs>' +
      '<rect width="120" height="120" rx="26" fill="url(#lg1)"/>' +
      '<path d="M60 12 L98 26 V58 C98 83 81 99 60 108 C39 99 22 83 22 58 V26 Z" fill="#042f2e" stroke="url(#gd1)" stroke-width="4.5"/>' +
      '<path d="M60 19 L91 31 V57 C91 78 77 91 60 99 C43 91 29 78 29 57 V31 Z" fill="none" stroke="#10b981" stroke-width="1.5" opacity="0.5"/>' +
      '<circle cx="60" cy="58" r="18" fill="none" stroke="#10b981" stroke-width="1.5" opacity="0.35"/>' +
      '<polygon points="60,22 63,29 70,29 64,33 66,40 60,36 54,40 56,33 50,29 57,29" fill="url(#gd1)"/>' +
      '<polyline points="33,74 50,56 61,64 84,37" fill="none" stroke="#00e676" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<polygon points="87,33 90,49 74,38" fill="url(#gd1)"/></svg>';
  }
  if (id === 2) {
    return '<svg viewBox="0 0 120 120" width="100%" height="100%">' +
      '<defs><linearGradient id="lg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#09090b"/></linearGradient>' +
      '<linearGradient id="gd2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#ca8a04"/></linearGradient></defs>' +
      '<rect width="120" height="120" rx="26" fill="url(#lg2)" stroke="url(#gd2)" stroke-width="3.5"/>' +
      '<path d="M24 44 C22 26 38 22 46 36 C36 34 32 42 36 52 Z" fill="url(#gd2)"/>' +
      '<path d="M96 44 C98 26 82 22 74 36 C84 34 88 42 84 52 Z" fill="url(#gd2)"/>' +
      '<circle cx="60" cy="56" r="22" fill="#0f172a" stroke="url(#gd2)" stroke-width="3.5"/>' +
      '<polygon points="60,44 69,51 65,62 55,62 51,51" fill="url(#gd2)"/>' +
      '<polyline points="30,92 50,78 65,84 90,64" fill="none" stroke="#00e676" stroke-width="6" stroke-linecap="round"/></svg>';
  }
  if (id === 3) {
    return '<svg viewBox="0 0 120 120" width="100%" height="100%">' +
      '<defs><linearGradient id="lg3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0284c7"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs>' +
      '<rect width="120" height="120" rx="26" fill="url(#lg3)"/>' +
      '<circle cx="60" cy="60" r="44" fill="#082f49" stroke="#38bdf8" stroke-width="3"/>' +
      '<rect x="34" y="64" width="10" height="22" rx="3" fill="#38bdf8"/>' +
      '<rect x="50" y="50" width="10" height="36" rx="3" fill="#00e676"/>' +
      '<rect x="66" y="34" width="10" height="52" rx="3" fill="#fbbf24"/>' +
      '<path d="M28 52 Q58 20 92 28" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="90" cy="29" r="8" fill="#fbbf24"/></svg>';
  }
  if (id === 4) {
    return '<svg viewBox="0 0 120 120" width="100%" height="100%">' +
      '<defs><linearGradient id="lg4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#be123c"/><stop offset="100%" stop-color="#4c0519"/></linearGradient></defs>' +
      '<rect width="120" height="120" rx="26" fill="url(#lg4)"/>' +
      '<polygon points="60,10 104,35 104,85 60,110 16,85 16,35" fill="#881337" stroke="#fbbf24" stroke-width="4"/>' +
      '<polygon points="60,19 63,26 71,26 65,31 67,38 60,34 53,38 55,31 49,26 57,26" fill="#fbbf24"/>' +
      '<text x="60" y="76" text-anchor="middle" fill="#ffffff" font-size="38" font-weight="900" font-family="Arial">SK</text>' +
      '<polyline points="34,86 86,86" stroke="#00e676" stroke-width="5" stroke-linecap="round"/></svg>';
  }
  return '<svg viewBox="0 0 120 120" width="100%" height="100%">' +
    '<defs><linearGradient id="gd5" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="100%" stop-color="#b45309"/></linearGradient></defs>' +
    '<rect width="120" height="120" rx="26" fill="#09090b" stroke="url(#gd5)" stroke-width="4"/>' +
    '<path d="M36 28 H84 V50 C84 66 73 76 60 76 C47 76 36 66 36 50 Z" fill="url(#gd5)"/>' +
    '<rect x="53" y="76" width="14" height="14" fill="#d97706"/>' +
    '<rect x="38" y="90" width="44" height="9" rx="4" fill="url(#gd5)"/>' +
    '<polyline points="45,54 56,42 63,49 75,35" fill="none" stroke="#09090b" stroke-width="5" stroke-linecap="round"/></svg>';
}

var LOGO_INFO = [
  { id: 1, title: "1. Kraliyet Şampiyon Kalkanı (Pro)", desc: "Çift altın çerçeveli 3B zümrüt kalkan, yıldız ve yükseliş oku" },
  { id: 2, title: "2. Altın Boğa ve Futbol Arması", desc: "Borsa boğası boynuzları arasında altın futbol topu ve grafik" },
  { id: 3, title: "3. Elit Stadyum ve Yükselen Yıldız", desc: "Gece mavisi UEFA tarzı çember, mum grafikleri ve altın top" },
  { id: 4, title: "4. Yakut Elmas SK Arması", desc: "Altıgen yakut kalkan, şampiyonluk yıldızı ve SK monogramı" },
  { id: 5, title: "5. Prestij Altın Kupa", desc: "Siyah mermer zemin üzerinde yükseliş grafikli altın kupa" }
];

/* KATSAYI SİSTEMİ:
   tier: "Yıldız" (mult: 0.60 -> 1 gol + galibiyet = ~%3 yükseliş)
   tier: "As Kadro" (mult: 0.85 -> 1 gol + galibiyet = ~%4 yükseliş)
   tier: "Fırsat" (mult: 1.35 -> 1 gol + galibiyet = ~%5+ yükseliş)
   Günlük değişim BIST kuralı gereği -%10 ile +%10 arasındadır. */
var players = [
  { id: 1, name: "Orkun Kökçü", team: "BJK", pos: "Orta Saha", tier: "As Kadro", mult: 0.85, change: 3.8, rating: 7.7, apps: 15, starts: 15, goals: 4, assists: 5, saves: 0, cs: 0, hist: [100, 101.5, 101, 102.8, 103.8] },
  { id: 2, name: "Dusan Vlahoviç", team: "BJK", pos: "Forvet", tier: "Yıldız", mult: 0.60, change: 3.1, rating: 8.1, apps: 15, starts: 14, goals: 10, assists: 2, saves: 0, cs: 0, hist: [100, 101.2, 102.4, 102.0, 103.1] },
  { id: 3, name: "Aleksander Nübel", team: "BJK", pos: "Kaleci", tier: "As Kadro", mult: 0.85, change: -1.8, rating: 6.9, apps: 15, starts: 15, goals: 0, assists: 0, saves: 48, cs: 5, hist: [101, 100.5, 100, 99.4, 98.2] },
  { id: 4, name: "İlhan Fakılı", team: "BJK", pos: "Forvet", tier: "Fırsat", mult: 1.35, change: 5.4, rating: 7.4, apps: 10, starts: 3, goals: 2, assists: 2, saves: 0, cs: 0, hist: [96, 98, 100, 102.5, 105.4] },
  { id: 5, name: "Leandro Trossard", team: "BJK", pos: "Orta Saha", tier: "As Kadro", mult: 0.85, change: -2.4, rating: 6.8, apps: 14, starts: 11, goals: 3, assists: 3, saves: 0, cs: 0, hist: [102, 101, 100.2, 99.5, 97.6] },

  { id: 6, name: "Romelu Lukaku", team: "FB", pos: "Forvet", tier: "Yıldız", mult: 0.60, change: 2.9, rating: 7.9, apps: 15, starts: 14, goals: 9, assists: 3, saves: 0, cs: 0, hist: [99, 100.2, 101.1, 101.8, 102.9] },
  { id: 7, name: "Kerem Aktürkoğlu", team: "FB", pos: "Forvet", tier: "As Kadro", mult: 0.85, change: 4.2, rating: 8.2, apps: 15, starts: 15, goals: 8, assists: 6, saves: 0, cs: 0, hist: [98, 100, 101.5, 102.6, 104.2] },
  { id: 8, name: "Ngolo Kante", team: "FB", pos: "Orta Saha", tier: "As Kadro", mult: 0.85, change: 1.9, rating: 7.3, apps: 14, starts: 14, goals: 1, assists: 2, saves: 0, cs: 0, hist: [99.5, 100, 100.4, 101.1, 101.9] },
  { id: 9, name: "İsmail Yüksek", team: "FB", pos: "Orta Saha", tier: "Fırsat", mult: 1.35, change: -3.6, rating: 6.6, apps: 12, starts: 8, goals: 0, assists: 1, 
