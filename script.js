(function() {
var GOAL_BONUS = 500, MIN_BONUS_INV = 10000, CAP = 10;
var completedWeek = 15, upcomingWeek = 16;
var cash = 25000, realizedPnl = 0, totalGoalBonuses = 500;
var currentFilter = "ALL", activeId = null, bankMode = "DEPOSIT", toastTimer = null;

function byId(i) { return document.getElementById(i); }
function setTxt(i, v) { var e = byId(i); if (e) e.innerText = v; }
function setHtm(i, v) { var e = byId(i); if (e) e.innerHTML = v; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function fmt(n) { return "₺" + Number(n).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

var KASAGOL_LOGO = '<svg viewBox="0 0 120 120" width="100%" height="100%">' +
  '<defs>' +
  '<linearGradient id="bgk" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0d1b2a"/><stop offset="100%" stop-color="#060c14"/></linearGradient>' +
  '<linearGradient id="barG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#00ff9d"/><stop offset="65%" stop-color="#059669"/><stop offset="100%" stop-color="#059669" stop-opacity="0.05"/></linearGradient>' +
  '</defs>' +
  '<rect width="120" height="120" rx="26" fill="url(#bgk)" stroke="#1e3a4c" stroke-width="2.5"/>' +
  '<rect x="30" y="55" width="10" height="15" rx="2" fill="url(#barG)"/>' +
  '<rect x="45" y="48" width="10" height="22" rx="2" fill="url(#barG)"/>' +
  '<rect x="60" y="40" width="10" height="30" rx="2" fill="url(#barG)"/>' +
  '<rect x="75" y="31" width="11" height="39" rx="2" fill="url(#barG)"/>' +
  '<polyline points="28,50 40,50 40,42 54,42 59,45 72,32" fill="none" stroke="#34f5a6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
  '<circle cx="81" cy="21" r="14" fill="#00ff9d" opacity="0.2"/>' +
  '<circle cx="81" cy="21" r="10" fill="#071c21" stroke="#34f5a6" stroke-width="2.5"/>' +
  '<polygon points="81,16 85,19 83.5,24 78.5,24 77,19" fill="#34f5a6"/>' +
  '<polygon points="26,70 94,70 108,98 12,98" fill="#072227" stroke="#22f59e" stroke-width="2.4" stroke-linejoin="round"/>' +
  '<line x1="60" y1="70" x2="60" y2="98" stroke="#22f59e" stroke-width="1.8"/>' +
  '<ellipse cx="60" cy="84" rx="9.5" ry="5.5" fill="none" stroke="#22f59e" stroke-width="1.8"/>' +
  '<polyline points="22,77 35,77 31,91 15,91" fill="none" stroke="#22f59e" stroke-width="1.7"/>' +
  '<polyline points="98,77 85,77 89,91 105,91" fill="none" stroke="#22f59e" stroke-width="1.7"/>' +
  '</svg>';

function applyKasagolLogo() {
  setHtm("header-logo-box", KASAGOL_LOGO);
  try {
    var img = new Image(), blob = new Blob([KASAGOL_LOGO], { type: "image/svg+xml;charset=utf-8" }), u = URL.createObjectURL(blob);
    img.onload = function() {
      var c = document.createElement("canvas"); c.width = 180; c.height = 180;
      c.getContext("2d").drawImage(img, 0, 0, 180, 180);
      var l = byId("app-icon"); if (l) l.href = c.toDataURL("image/png");
      URL.revokeObjectURL(u);
    };
    img.src = u;
  } catch (e) {}
}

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
  { home: "Beşiktaş", away: "Gaziantep FK", score: "2 - 2", date: "8 Aralık Pzt • Maç Sonucu", big: true },
  { home: "Galatasaray", away: "Samsunspor", score: "3 - 2", date: "5 Aralık Cum • Maç Sonucu", big: true },
  { home: "Başakşehir", away: "Fenerbahçe", score: "1 - 1", date: "6 Aralık Cmt • Maç Sonucu", big: true },
  { home: "Göztepe", away: "Trabzonspor", score: "1 - 2", date: "7 Aralık Paz • Maç Sonucu", big: false },
  { home: "Eyüpspor", away: "Kayserispor", score: "1 - 1", date: "6 Aralık Cmt • Maç Sonucu", big: false },
  { home: "Konyaspor", away: "Çaykur Rizespor", score: "1 - 1", date: "6 Aralık Cmt • Maç Sonucu", big: false },
  { home: "Alanyaspor", away: "Antalyaspor", score: "0 - 0", date: "8 Aralık Pzt • Maç Sonucu", big: false },
  { home: "Kasımpaşa", away: "Kocaelispor", score: "2 - 1", date: "7 Aralık Paz • Maç Sonucu", big: false },
  { home: "Gençlerbirliği", away: "Fatih Karagümrük", score: "3 - 0", date: "7 Aralık Paz • Maç Sonucu", big: false }
];

var week16Matches = [
  { home: "Trabzonspor", away: "Beşiktaş", time: "14 Ara Paz • 20:00", date: "16. Hafta", big: true },
  { home: "Antalyaspor", away: "Galatasaray", time: "13 Ara Cmt • 20:00", date: "16. Hafta", big: true },
  { home: "Fenerbahçe", away: "Konyaspor", time: "15 Ara Pzt • 20:00", date: "16. Hafta", big: true },
  { home: "Gaziantep FK", away: "Göztepe", time: "14 Ara Paz • 14:30", date: "16. Hafta", big: false },
  { home: "Samsunspor", away: "Başakşehir", time: "14 Ara Paz • 17:00", date: "16. Hafta", big: false },
  { home: "Çaykur Rizespor", away: "Eyüpspor", time: "13 Ara Cmt • 14:30", date: "16. Hafta", big: false },
  { home: "Kayserispor", away: "Alanyaspor", time: "13 Ara Cmt • 17:00", date: "16. Hafta", big: false },
  { home: "Kasımpaşa", away: "Gençlerbirliği", time: "12 Ara Cum • 20:00", date: "16. Hafta", big: false },
  { home: "Fatih Karagümrük", away: "Kocaelispor", time: "14 Ara Paz • 17:00", date: "16. Hafta", big: false }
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

function slug(s) {
  return String(s || "").toLowerCase().replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function cleanTeam(r) {
  var s = slug(r);
  if (s.indexOf("besiktas") !== -1) return "Beşiktaş";
  if (s.indexOf("fenerbah") !== -1) return "Fenerbahçe";
  if (s.indexOf("galatasaray") !== -1) return "Galatasaray";
  if (s.indexOf("gaziantep") !== -1 || s.indexOf("gazisehir") !== -1) return "Gaziantep FK";
  if (s.indexOf("basaksehir") !== -1) return "Başakşehir";
  if (s.indexOf("kasimpasa") !== -1) return "Kasımpaşa";
  if (s.indexOf("goztepe") !== -1) return "Göztepe";
  if (s.indexOf("eyup") !== -1) return "Eyüpspor";
  if (s.indexOf("rize") !== -1) return "Çaykur Rizespor";
  if (s.indexOf("trabzon") !== -1) return "Trabzonspor";
  if (s.indexOf("samsun") !== -1) return "Samsunspor";
  if (s.indexOf("konya") !== -1) return "Konyaspor";
  if (s.indexOf("antalya") !== -1) return "Antalyaspor";
  if (s.indexOf("alanya") !== -1) return "Alanyaspor";
  if (s.indexOf("kayseri") !== -1) return "Kayserispor";
  if (s.indexOf("gencler") !== -1) return "Gençlerbirliği";
  if (s.indexOf("kocaeli") !== -1) return "Kocaelispor";
  if (s.indexOf("karagumruk") !== -1) return "Fatih Karagümrük";
  if (s.indexOf("sivas") !== -1) return "Sivasspor";
  if (s.indexOf("bodrum") !== -1) return "Bodrum FK";
  if (s.indexOf("adana") !== -1) return "Adana Demirspor";
  if (s.indexOf("hatay") !== -1) return "Hatayspor";
  return r || "";
}

function showToast(m) {
  var e = byId("toast"); if (!e) return;
  e.innerHTML = m; e.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(function() { e.classList.remove("show"); }, 3400);
}

function renderTicker() {
  var grp = '<div class="tv-group">' + headlines.map(function(h) { return '<span>• ' + h + '</span>'; }).join("") + '</div>';
  var el = byId("ui-ticker");
  if (el) {
    el.innerHTML = grp + grp;
    el.style.animationDuration = Math.max(26, Math.round(headlines.join(" ").length * 0.038)) + "s";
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

function sVal(c) {
  if (!c || c.score == null) return "0";
  return typeof c.score === "object" ? String(c.score.displayValue != null ? c.score.displayValue : (c.score.value || 0)) : String(c.score);
}

window.syncLiveSuperLig = async function(manual) {
  setTxt("ui-sync-status", "Canlı Süper Lig verileri çekiliyor...");
  var updated = false;
  try {
    try {
      var sr = await fetch("https://site.api.espn.com/apis/v2/sports/soccer/tur.1/standings");
      var sd = await sr.json();
      var ents = (sd && sd.children && sd.children[0] && sd.children[0].standings && sd.children[0].standings.entries) || [];
      var gps = [];
      ents.forEach(function(e) {
        var g = (e.stats || []).find(function(x) { return x.name === "gamesPlayed"; });
        if (g && Number(g.value) > 0) gps.push(Number(g.value));
      });
      if (gps.length > 0) {
        gps.sort(function(a, b) { return a - b; });
        completedWeek = gps[Math.floor(gps.length / 2)];
        upcomingWeek = Math.min(34, completedWeek + 1);
      }
    } catch (e0) {}

    var now = new Date(), pad = function(n) { return n < 10 ? "0" + n : "" + n; };
    var fd = function(d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); };
    var ranges = [[-11, 0], [0, 11], [-23, -12], [12, 23]];
    var seen = {}, done = [], next = [];

    for (var i = 0; i < ranges.length; i++) {
      if (i === 2 && done.length >= 7) continue;
      if (i === 3 && next.length >= 7) continue;
      try {
        var d1 = new Date(now.getTime() + ranges[i][0] * 86400000);
        var d2 = new Date(now.getTime() + ranges[i][1] * 86400000);
        var r = await fetch("https://site.api.espn.com/apis/site/v2/sports/soccer/tur.1/scoreboard?dates=" + fd(d1) + "-" + fd(d2));
        if (!r.ok) continue;
        var d = await r.json(), evs = (d && d.events) || [];
        evs.forEach(function(ev) {
          if (seen[ev.id]) return;
          seen[ev.id] = 1;
          var c = ev.competitions && ev.competitions[0]; if (!c || !c.competitors) return;
          var h = c.competitors.find(function(x) { return x.homeAway === "home"; });
          var a = c.competitors.find(function(x) { return x.homeAway === "away"; });
          if (!h || !a) return;
          var hn = cleanTeam(h.team.shortDisplayName || h.team.name);
          var an = cleanTeam(a.team.shortDisplayName || a.team.name);
          var big = /besiktas|galatasaray|fenerbah/.test(slug(hn + " " + an));
          var dt = new Date(ev.date), st = c.status && c.status.type;
          if (st && (st.completed === true || st.state === "post")) {
            done.push({ home: hn, away: an, score: sVal(h) + " - " + sVal(a), date: dt.toLocaleDateString("tr-TR", { day: "numeric", month: "short", weekday: "short" }) + " • Maç Sonucu", big: big, ts: dt.getTime() });
          } else {
            var tm = (st && st.state === "in") ? ("CANLI • " + sVal(h) + " - " + sVal(a)) : (dt.toLocaleDateString("tr-TR", { day: "numeric", month: "short", weekday: "short" }) + " • " + dt.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }));
            next.push({ home: hn, away: an, time: tm, date: upcomingWeek + ". Hafta", big: big, ts: dt.getTime() });
          }
        });
      } catch (eRange) {}
    }

    if (done.length >= 4) {
      done.sort(function(a, b) { return b.ts - a.ts; });
      var latestDone = done.slice(0, 9);
      latestDone.sort(function(a, b) { return (b.big - a.big) || (b.ts - a.ts); });
      week15Matches = latestDone;
      updated = true;
    }
    if (next.length >= 4) {
      next.sort(function(a, b) { return a.ts - b.ts; });
      var soonestNext = next.slice(0, 9);
      soonestNext.sort(function(a, b) { return (b.big - a.big) || (a.ts - b.ts); });
      week16Matches = soonestNext;
      updated = true;
    }
  } catch (err) {}

  if (!updated) {
    try {
      var rp = await fetch("https://www.thesportsdb.com/api/v1/json/3/eventspastleague.php?id=4339");
      var dp = await rp.json();
      if (dp && dp.events && dp.events.length >= 4) {
        completedWeek = Number(dp.events[0].intRound) || completedWeek;
        upcomingWeek = Math.min(34, completedWeek + 1);
        week15Matches = dp.events.slice(0, 9).map(function(e) {
          var hn = cleanTeam(e.strHomeTeam), an = cleanTeam(e.strAwayTeam);
          return { home: hn, away: an, score: (e.intHomeScore || 0) + " - " + (e.intAwayScore || 0), date: completedWeek + ". Hafta • Maç Sonucu", big: /besiktas|galatasaray|fenerbah/.test(slug(hn + " " + an)) };
        });
        updated = true;
      }
      var rn = await fetch("https://www.thesportsdb.com/api/v1/json/3/eventsnextleague.php?id=4339");
      var dn = await rn.json();
      if (dn && dn.events && dn.events.length >= 4) {
        week16Matches = dn.events.slice(0, 9).map(function(e) {
          var hn = cleanTeam(e.strHomeTeam), an = cleanTeam(e.strAwayTeam);
          return { home: hn, away: an, time: (e.dateEvent || "") + " • " + String(e.strTime || "19:00").slice(0, 5), date: upcomingWeek + ". Hafta", big: /besiktas|galatasaray|fenerbah/.test(slug(hn + " " + an)) };
        });
        updated = true;
      }
    } catch (e2) {}
  }

  setTxt("ui-sync-status", "Canlı Süper Lig Verisi Aktif (" + completedWeek + ". Hafta Bitti • " + upcomingWeek + ". Hafta)");
  renderAll();
  if (manual) showToast("Süper Lig maç sonuçları ve fikstür güncellendi!");
};

function spark(arr, up, w, h) {
  w = w || 54; h = h || 26;
  var mn = Math.min.apply(null, arr), mx = Math.max.apply(null, arr), rg = mx === mn ? 1 : mx - mn;
  var pts = arr.map(function(v, i) { return ((i / (arr.length - 1)) * w).toFixed(1) + "," + (h - ((v - mn) / rg) * (h - 6) - 3).toFixed(1); }).join(" ");
  return '<svg width="100%" height="100%" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none"><polyline fill="none" stroke="' + (up ? "#00e676" : "#fb7185") + '" stroke-width="2.2" stroke-linecap="round" points="' + pts + '"/></svg>';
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
  setTxt("ui-w15-title", completedWeek + ". HAFTA OYNANAN MAÇLAR");
  setTxt("ui-w16-title", upcomingWeek + ". HAFTA OYNANACAK MAÇLAR");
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
  var wins = [{ cat: "Haftanın Forveti", p: f, b: 400 }, { cat: "Haftanın Orta Sahası", p: md, b: 350 }, { cat: "Haftanın Kalecisi", p: gk, b: 300 }, { cat: "Form Yıldızı", p: srt[0], b: 300 }];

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
  showToast(won > 0 ? "Maçlar tamamlandı! Yüzdeler işlendi ve +" + fmt(won) + " gol ödülü kazandınız!" : "Maç performanslarına göre oyuncu yüzdeleri güncellendi!");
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
  setTxt("b-title", m === "DEPOSIT" ? "+ Kasagol Hesabına Para Yatır" : "- Banka Hesabına Para Çek");
  var b = byId("b-submit-btn"); b.innerText = m === "DEPOSIT" ? "HESABA PARA YATIR" : "IBAN'A PARA ÇEK";
  b.style.background = m === "DEPOSIT" ? "#00e676" : "#f43f5e"; b.style.color = m === "DEPOSIT" ? "#032212" : "#fff";
  byId("modal-bank").classList.add("open");
};
window.closeBankModal = function() { byId("modal-bank").classList.remove("open"); };
window.setBankAmt = function(v) { byId("b-amount").value = v; };

window.execBankTransfer = function() {
  var amt = Number(byId("b-amount").value) || 0; if (amt <= 0) return showToast("Geçerli tutar girin.");
  if (bankMode === "DEPOSIT") { cash += amt; ledger.unshift({ title: "FAST Para Yatırma", amt: "+" + fmt(amt), color: "#00e676" }); showToast(fmt(amt) + " Kasagol hesabınıza yatırıldı!"); }
  else { if (amt > cash) return showToast("Çekilebilir nakit yetersiz!"); cash -= amt; ledger.unshift({ title: "IBAN Para Çekme", amt: "-" + fmt(amt), color: "#fb7185" }); showToast(fmt(amt) + " IBAN hesabınıza çekildi!"); }
  window.closeBankModal(); renderAll();
};

window.filterTeam = function(t, btn) {
  currentFilter = t; var bs = document.querySelectorAll(".f-btn");
  for (var i = 0; i < bs.length; i++) bs[i].classList.remove("active");
  if (btn) btn.classList.add("active"); renderAll();
};

applyKasagolLogo();
renderAll();
syncLiveSuperLig(false);
syncNews();
})();
// SON
