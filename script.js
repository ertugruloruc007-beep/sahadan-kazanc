var GOAL_BONUS = 500.00;
var leagueWeek = 29;
var cash = 20000.00;
var realizedPnl = 0.00;
var totalDividends = 1500.00;
var currentFilter = "ALL";
var activeId = null;
var bankMode = "DEPOSIT";
var toastTimer = null;

(function generateAppIcon() {
  try {
    var c = document.createElement("canvas");
    c.width = 180; c.height = 180;
    var ctx = c.getContext("2d");
    var g = ctx.createLinearGradient(0, 0, 180, 180);
    g.addColorStop(0, "#e11d48");
    g.addColorStop(1, "#fbbf24");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 180, 180);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 72px -apple-system, Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("SK", 90, 94);
    var link = document.getElementById("app-icon");
    if (link) link.href = c.toDataURL("image/png");
  } catch (e) {}
})();

var players = [
  { id: 1, name: "Orkun Kökçü", team: "BJK", pos: "Orta Saha", price: 645.0, change: 6.2, pb: 192, mb: 84, m: 4, g: 2, a: 3, cs: 0, sv: 0, hist: [580, 600, 595, 610, 645] },
  { id: 2, name: "Dusan Vlahoviç", team: "BJK", pos: "Forvet", price: 935.0, change: 9.4, pb: 215, mb: 88, m: 4, g: 4, a: 1, cs: 0, sv: 0, hist: [820, 845, 860, 855, 935] },
  { id: 3, name: "Aleksander Nübel", team: "BJK", pos: "Kaleci", price: 348.0, change: -2.1, pb: 134, mb: 45, m: 4, g: 0, a: 0, cs: 2, sv: 14, hist: [365, 360, 358, 355, 348] },
  { id: 4, name: "İlhan Fakılı", team: "BJK", pos: "Forvet", price: 185.0, change: 17.9, pb: 158, mb: 91, m: 3, g: 1, a: 1, cs: 0, sv: 0, hist: [135, 142, 150, 157, 185] },
  { id: 5, name: "Leandro Trossard", team: "BJK", pos: "Orta Saha", price: 572.0, change: -3.8, pb: 128, mb: 60, m: 4, g: 1, a: 1, cs: 0, sv: 0, hist: [610, 602, 598, 594, 572] },
  { id: 6, name: "Romelu Lukaku", team: "FB", pos: "Forvet", price: 780.0, change: 8.2, pb: 198, mb: 82, m: 4, g: 3, a: 1, cs: 0, sv: 0, hist: [690, 710, 705, 720, 780] },
  { id: 7, name: "Kerem Aktürkoğlu", team: "FB", pos: "Forvet", price: 692.0, change: 12.3, pb: 208, mb: 89, m: 4, g: 3, a: 2, cs: 0, sv: 0, hist: [580, 600, 615, 616, 692] },
  { id: 8, name: "Ngolo Kante", team: "FB", pos: "Orta Saha", price: 434.0, change: 1.5, pb: 156, mb: 68, m: 4, g: 0, a: 1, cs: 0, sv: 0, hist: [420, 422, 425, 428, 434] },
  { id: 9, name: "İsmail Yüksek", team: "FB", pos: "Orta Saha", price: 338.0, change: -5.5, pb: 112, mb: 52, m: 4, g: 0, a: 0, cs: 0, sv: 0, hist: [370, 365, 360, 358, 338] },
  { id: 10, name: "Ederson", team: "FB", pos: "Kaleci", price: 598.0, change: 4.5, pb: 184, mb: 74, m: 4, g: 0, a: 0, cs: 3, sv: 13, hist: [550, 560, 568, 572, 598] },
  { id: 11, name: "Victor Osimhen", team: "GS", pos: "Forvet", price: 1265.0, change: 14.6, pb: 248, mb: 97, m: 4, g: 5, a: 2, cs: 0, sv: 0, hist: [1020, 1060, 1090, 1104, 1265] },
  { id: 12, name: "Leroy Sane", team: "GS", pos: "Forvet", price: 878.0, change: 2.8, pb: 168, mb: 85, m: 3, g: 1, a: 2, cs: 0, sv: 0, hist: [835, 845, 842, 854, 878] },
  { id: 13, name: "Gabriel Sara", team: "GS", pos: "Orta Saha", price: 624.0, change: 7.6, pb: 204, mb: 79, m: 4, g: 1, a: 3, cs: 0, sv: 0, hist: [545, 560, 570, 580, 624] },
  { id: 14, name: "Uğurcan Çakır", team: "GS", pos: "Kaleci", price: 292.0, change: -8.9, pb: 105, mb: 48, m: 4, g: 0, a: 0, cs: 1, sv: 9, hist: [330, 325, 322, 320, 292] },
  { id: 15, name: "Yunus Akgün", team: "GS", pos: "Orta Saha", price: 522.0, change: 15.6, pb: 196, mb: 86, m: 4, g: 3, a: 1, cs: 0, sv: 0, hist: [430, 442, 450, 452, 522] }
];

var portfolio = [
  { id: 11, qty: 3, cost: 1150.0, divEarned: 1000.0 },
  { id: 1, qty: 4, cost: 610.0, divEarned: 500.0 },
  { id: 7, qty: 3, cost: 640.0, divEarned: 0.0 }
];

var ledger = [
  { title: "Osimhen Gol Ücreti (3 Lot)", amt: "+₺1.500,00", color: "#fbbf24" },
  { title: "FAST Para Yatırma", amt: "+₺20.000,00", color: "#00e676" }
];

var clubFixtures = {
  GS: { clubName: "Galatasaray", badge: "gs", lastMatch: "Galatasaray 3 - 0 Samsunspor", lastDate: "Tamamlandı", nextMatch: "Trabzonspor - Galatasaray", nextDate: "Cumartesi 19:00" },
  FB: { clubName: "Fenerbahçe", badge: "fb", lastMatch: "Bodrum FK 1 - 4 Fenerbahçe", lastDate: "Tamamlandı", nextMatch: "Fenerbahçe - Sivasspor", nextDate: "Pazar 19:00" },
  BJK: { clubName: "Beşiktaş", badge: "bjk", lastMatch: "Beşiktaş 2 - 1 Kasımpaşa", lastDate: "Tamamlandı", nextMatch: "Başakşehir - Beşiktaş", nextDate: "Pazar 16:00" }
};

var oppPool = ["Trabzonspor", "Göztepe", "Eyüpspor", "Samsunspor", "Başakşehir", "Konyaspor", "Alanyaspor", "Rizespor", "Kasımpaşa"];

var headlines = [
  "SAHADAN KAZANÇ DUYURU: Portföyünüzdeki futbolcu her gol attığında hisse başına tam 500 TL anında nakit ödenir!",
  "CANLI FİKSTÜR AKTİF: Galatasaray, Fenerbahçe ve Beşiktaş önceki maç skorları ve gelecek maç tarihleri Maç Tablosu sekmesinde!",
  "ZBORSA HESAP SİSTEMİ: Portföyüm sekmesinden 7/24 FAST ile Para Yatır ve Para Çek işlemi yapabilirsiniz!"
];

function fmt(n) {
  return "₺" + Number(n).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function showToast(msg) {
  var el = document.getElementById("toast");
  el.innerHTML = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function() { el.classList.remove("show"); }, 3800);
}

window.syncLiveSuperLig = async function(manual) {
  var st = document.getElementById("ui-sync-status");
  if (st) st.innerText = "Gerçek Süper Lig verileri çekiliyor...";
  try {
    var res = await fetch("https://site.api.espn.com/apis/site/v2/sports/soccer/tur.1/teams");
    var data = await res.json();
    var allTeams = (data && data.sports && data.sports[0] && data.sports[0].leagues && data.sports[0].leagues[0] && data.sports[0].leagues[0].teams) || [];
    var targets = [{ k: "GS", q: "galatasaray" }, { k: "FB", q: "fenerbah" }, { k: "BJK", q: "besiktas" }];
    var foundWeek = null;

    for (var i = 0; i < targets.length; i++) {
      var item = targets[i];
      var tObj = allTeams.find(function(t) {
        var nm = ((t.team && (t.team.displayName || t.team.name)) || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        return nm.indexOf(item.q) !== -1;
      });
      if (!tObj) continue;

      var sRes = await fetch("https://site.api.espn.com/apis/site/v2/sports/soccer/tur.1/teams/" + tObj.team.id + "/schedule");
      var sData = await sRes.json();
      var evs = sData.events || [];
      var done = evs.filter(function(e) { return e.competitions && e.competitions[0] && e.competitions[0].status && e.competitions[0].status.type && e.competitions[0].status.type.completed === true; });
      var next = evs.filter(function(e) { return e.competitions && e.competitions[0] && e.competitions[0].status && e.competitions[0].status.type && e.competitions[0].status.type.completed === false; });

      if (done.length > 0) {
        foundWeek = Math.min(34, done.length + 1);
        var last = done[done.length - 1];
        var c = last.competitions[0];
        var h = c.competitors.find(function(x) { return x.homeAway === "home"; });
        var a = c.competitors.find(function(x) { return x.homeAway === "away"; });
        var hs = (h && h.score && (h.score.displayValue || h.score.value)) || "0";
        var as = (a && a.score && (a.score.displayValue || a.score.value)) || "0";
        var d = new Date(last.date).toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
        clubFixtures[item.k].lastMatch = (h.team.shortDisplayName || h.team.name) + " " + hs + " - " + as + " " + (a.team.shortDisplayName || a.team.name);
        clubFixtures[item.k].lastDate = d + " • Maç Sonucu";
      }
      if (next.length > 0) {
        var nx = next[0];
        var c2 = nx.competitions[0];
        var h2 = c2.competitors.find(function(x) { return x.homeAway === "home"; });
        var a2 = c2.competitors.find(function(x) { return x.homeAway === "away"; });
        var d2 = new Date(nx.date).toLocaleDateString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
        clubFixtures[item.k].nextMatch = (h2.team.shortDisplayName || h2.team.name) + " - " + (a2.team.shortDisplayName || a2.team.name);
        clubFixtures[item.k].nextDate = d2;
      }
    }
    if (foundWeek) leagueWeek = foundWeek;
    if (st) st.innerText = "Canlı Süper Lig Verisi Bağlandı";
    renderAll();
    if (manual) showToast("Gerçek Süper Lig haftası ve maç skorları güncellendi!");
  } catch (err) {
    if (st) st.innerText = "Süper Lig Fikstür Tablosu Aktif";
    renderAll();
  }
};

function makeSparkline(arr, isUp, w, h) {
  w = w || 54; h = h || 26;
  var min = Math.min.apply(null, arr);
  var max = Math.max.apply(null, arr);
  var range = max === min ? 1 : max - min;
  var pts = arr.map(function(v, i) {
    var x = ((i / (arr.length - 1)) * w).toFixed(1);
    var y = (h - ((v - min) / range) * (h - 6) - 3).toFixed(1);
    return x + "," + y;
  }).join(" ");
  var color = isUp ? "#00e676" : "#fb7185";
  return '<svg width="100%" height="100%" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none"><polyline fill="none" stroke="' + color + '" stroke-width="2.2" stroke-linecap="round" points="' + pts + '"/></svg>';
}

function getWinners() {
  var f = players.filter(function(p) { return p.pos === "Forvet"; }).sort(function(a, b) { return b.pb - a.pb; })[0];
  var m = players.filter(function(p) { return p.pos === "Orta Saha"; }).sort(function(a, b) { return b.pb - a.pb; })[0];
  var g = players.filter(function(p) { return p.pos === "Kaleci"; }).sort(function(a, b) { return b.pb - a.pb; })[0];
  var md = players.slice().sort(function(a, b) { return b.mb - a.mb; })[0];
  return [
    { cat: "Haftanın Forveti", p: f, rate: 750 },
    { cat: "Haftanın Orta Sahası", p: m, rate: 600 },
    { cat: "Haftanın Kalecisi", p: g, rate: 500 },
    { cat: "Medya Yıldızı", p: md, rate: 350 }
  ];
}

window.switchTab = function(t) {
  var tabs = ["market", "fixtures", "dividends", "portfolio"];
  for (var i = 0; i < tabs.length; i++) {
    document.getElementById("page-" + tabs[i]).classList.remove("active");
    document.getElementById("nav-" + tabs[i]).classList.remove("active");
  }
  document.getElementById("page-" + t).classList.add("active");
  document.getElementById("nav-" + t).classList.add("active");
  window.scrollTo(0, 0);
};

function renderAll() {
  document.getElementById("ui-week-hdr").innerText = "SÜPER LİG " + leagueWeek + ". HAFTA";
  document.getElementById("ui-league-week").innerText = "SÜPER LİG " + leagueWeek + ". HAFTA";

  var grp = '<div class="tv-group">' + headlines.map(function(h) { return '<span>⚡ ' + h + '</span>'; }).join("") + '</div>';
  document.getElementById("ui-ticker").innerHTML = grp + grp;

  var stockVal = 0, costVal = 0;
  portfolio.forEach(function(item) {
    var p = players.find(function(x) { return x.id === item.id; });
    if (p) { stockVal += p.price * item.qty; costVal += item.cost * item.qty; }
  });

  var wealth = cash + stockVal;
  var netPnl = (stockVal - costVal) + realizedPnl + totalDividends;
  var isUp = netPnl >= 0;

  document.getElementById("strip-cash").innerText = fmt(cash);
  document.getElementById("strip-wealth").innerText = fmt(wealth);
  document.getElementById("ui-wealth").innerText = fmt(wealth);
  document.getElementById("ui-stock-val").innerText = fmt(stockVal);
  document.getElementById("ui-cash").innerText = fmt(cash);
  document.getElementById("ui-div-total").innerText = fmt(totalDividends);
  document.getElementById("nav-hold-badge").innerText = portfolio.length;

  var pnlEl = document.getElementById("ui-pnl");
  pnlEl.innerText = "Net Kâr: " + (isUp ? "+" : "") + fmt(netPnl);
  pnlEl.style.background = isUp ? "rgba(0,230,118,0.15)" : "rgba(244,63,94,0.15)";
  pnlEl.style.color = isUp ? "#00e676" : "#fb7185";

  var sorted = players.slice().sort(function(a, b) { return b.change - a.change; });
  document.getElementById("ui-gainers").innerHTML = sorted.slice(0, 3).map(function(p) {
    return '<div class="mover-row" onclick="openTradeModal(' + p.id + ')"><span>' + p.name + '</span><b class="c-up">+%' + p.change.toFixed(1) + '</b></div>';
  }).join("");

  document.getElementById("ui-losers").innerHTML = sorted.slice().reverse().slice(0, 3).map(function(p) {
    return '<div class="mover-row" onclick="openTradeModal(' + p.id + ')"><span>' + p.name + '</span><b class="c-down">%' + p.change.toFixed(1) + '</b></div>';
  }).join("");

  var list = players.slice();
  if (currentFilter === "TOP_PB") list.sort(function(a, b) { return b.pb - a.pb; });
  else if (currentFilter !== "ALL") list = list.filter(function(p) { return p.team === currentFilter; });

  document.getElementById("ui-market").innerHTML = list.map(function(p) {
    var up = p.change >= 0;
    var st = p.pos === "Kaleci" ? "Son 1 Ay: " + p.m + " Maç • " + p.cs + " Golsüz • " + p.sv + " Kurtarış" : "Son 1 Ay: " + p.m + " Maç • " + p.g + " Gol • " + p.a + " Asist";
    return '<div class="p-card" onclick="openTradeModal(' + p.id + ')">' +
      '<div class="p-info">' +
        '<div class="p-badges"><span class="t-badge ' + p.team.toLowerCase() + '">' + p.team + '</span><span class="pos-badge">' + p.pos + '</span><span class="goal-tag">Gol: +₺500</span></div>' +
        '<div class="p-name">' + p.name + '</div><div class="p-sub">' + st + '</div>' +
      '</div>' +
      '<div class="p-chart">' + makeSparkline(p.hist, up) + '</div>' +
      '<div class="p-price-col"><div class="p-price">' + fmt(p.price) + '</div><div class="p-chg ' + (up ? "c-up" : "c-down") + '">' + (up ? "▲ +" : "▼ ") + '%' + p.change.toFixed(1) + '</div></div>' +
    '</div>';
  }).join("");

  document.getElementById("ui-fixtures-list").innerHTML = ["GS", "FB", "BJK"].map(function(k) {
    var f = clubFixtures[k];
    return '<div class="fixture-card">' +
      '<div style="display:flex; justify-content:space-between; align-items:center;"><b style="font-size:14px; color:#fff;">' + f.clubName + '</b><span class="t-badge ' + f.badge + '">' + leagueWeek + '. Hafta</span></div>' +
      '<div class="fix-row">' +
        '<div class="fix-box"><div style="font-size:9px; color:#94a3b8; font-weight:800;">ÖNCEKİ MAÇ</div><div style="font-size:12px; font-weight:800; color:#fff; margin-top:3px;">' + f.lastMatch + '</div><div style="font-size:10px; color:#94a3b8; margin-top:2px;">' + f.lastDate + '</div></div>' +
        '<div class="fix-box" style="border-color:rgba(0,230,118,0.3);"><div style="font-size:9px; color:#00e676; font-weight:800;">SONRAKİ MAÇ</div><div style="font-size:12px; font-weight:800; color:#fff; margin-top:3px;">' + f.nextMatch + '</div><div style="font-size:10px; color:#94a3b8; margin-top:2px;">' + f.nextDate + '</div></div>' +
      '</div></div>';
  }).join("");

  var winners = getWinners();
  document.getElementById("ui-div-winners").innerHTML = winners.map(function(w) {
    var own = portfolio.find(function(x) { return x.id === w.p.id; });
    return '<div class="div-item" onclick="openTradeModal(' + w.p.id + ')">' + (own ? '<span class="div-won-tag">SENDE VAR</span>' : '') +
      '<div style="font-size:10px; font-weight:800; color:#fbbf24;">' + w.cat + '</div><div style="font-size:13px; font-weight:900; color:#fff; margin-top:3px;">' + w.p.name + '</div><div style="font-size:11px; font-weight:800; color:#00e676; margin-top:3px;">+' + fmt(w.rate) + ' / lot</div></div>';
  }).join("");

  document.getElementById("ui-hold-count").innerText = portfolio.length + " Oyuncu";
  document.getElementById("ui-holdings").innerHTML = portfolio.length === 0 ? '<div style="text-align:center; padding:14px; font-size:11px; color:#64748b;">Portföyünüz boş.</div>' : portfolio.map(function(item) {
    var p = players.find(function(x) { return x.id === item.id; });
    var val = p.price * item.qty;
    var diff = (p.price - item.cost) * item.qty;
    return '<div class="hold-card" onclick="openTradeModal(' + p.id + ')"><div><div style="font-size:13px; font-weight:800; color:#fff;">' + p.name + ' <span style="font-size:10px; color:#00e676;">(' + item.qty + ' Lot)</span></div><div style="font-size:10px; color:#94a3b8; margin-top:2px;">Maliyet: ' + fmt(item.cost) + ' • Gol/Temettü: <b style="color:#fbbf24;">+' + fmt(item.divEarned) + '</b></div></div><div style="text-align:right;"><div style="font-size:13px; font-weight:900; color:#fff;">' + fmt(val) + '</div><div style="font-size:11px; font-weight:800;" class="' + (diff >= 0 ? "c-up" : "c-down") + '">' + (diff >= 0 ? "+" : "") + fmt(diff) + '</div></div></div>';
  }).join("");

  document.getElementById("ui-ledger").innerHTML = ledger.slice(0, 8).map(function(tx) {
    return '<div class="tx-row"><span style="color:#cbd5e1;">' + tx.title + '</span><b style="color:' + tx.color + ';">' + tx.amt + '</b></div>';
  }).join("");
}

window.simulateWeek = function() {
  leagueWeek = leagueWeek >= 34 ? 1 : leagueWeek + 1;
  var earned = 0, scorers = [], tGoals = { GS: 0, FB: 0, BJK: 0 };

  players.forEach(function(p) {
    var g = 0, a = 0, cs = 0, sv = 0;
    if (p.pos === "Forvet") { g = Math.random() > 0.55 ? (Math.random() > 0.8 ? 2 : 1) : 0; a = Math.random() > 0.72 ? 1 : 0; }
    else if (p.pos === "Orta Saha") { g = Math.random() > 0.78 ? 1 : 0; a = Math.random() > 0.52 ? 1 : 0; }
    else { cs = Math.random() > 0.55 ? 1 : 0; sv = Math.floor(Math.random() * 5) + 2; }

    tGoals[p.team] += g;
    p.g = Math.max(0, p.g + g - (Math.random() > 0.65 ? 1 : 0));
    p.a = Math.max(0, p.a + a - (Math.random() > 0.65 ? 1 : 0));
    p.pb = Math.floor(Math.random() * 75) + 75 + (g * 55) + (a * 38) + (cs * 55) + (sv * 7);
    p.mb = Math.min(99, Math.max(35, Math.floor(Math.random() * 50) + 42 + (g * 16)));

    var pct = Math.max(-13, Math.min(18.5, ((p.pb - 142) / 9.5) + ((p.mb - 68) / 18)));
    p.change = pct;
    p.price = Math.max(40, p.price * (1 + pct / 100));
    p.hist.push(Number(p.price.toFixed(2)));
    if (p.hist.length > 7) p.hist.shift();

    if (g > 0) {
      scorers.push(p.name + " (" + g + ")");
      var held = portfolio.find(function(x) { return x.id === p.id; });
      if (held) {
        var pay = held.qty * g * GOAL_BONUS;
        cash += pay; totalDividends += pay; held.divEarned += pay; earned += pay;
        ledger.unshift({ title: "Gol Ücreti: " + p.name + " (" + g + " Gol x " + held.qty + " Lot)", amt: "+" + fmt(pay), color: "#fbbf24" });
      }
    }
  });

  ["GS", "FB", "BJK"].forEach(function(k) {
    var f = clubFixtures[k];
    var og = Math.floor(Math.random() * 2);
    var mg = Math.max(tGoals[k], Math.floor(Math.random() * 3));
    var parts = f.nextMatch.split(" - ");
    f.lastMatch = parts[0] + " " + mg + " - " + og + " " + (parts[1] || "Rakip");
    f.lastDate = (leagueWeek - 1 || 34) + ". Hafta Sonucu";
    var opp = oppPool[Math.floor(Math.random() * oppPool.length)];
    f.nextMatch = Math.random() > 0.5 ? f.clubName + " - " + opp : opp + " - " + f.clubName;
    f.nextDate = "Hafta Sonu • 19:00";
  });

  getWinners().forEach(function(w) {
    var held = portfolio.find(function(x) { return x.id === w.p.id; });
    if (held) {
      var pay = held.qty * w.rate;
      cash += pay; totalDividends += pay; held.divEarned += pay; earned += pay;
      ledger.unshift({ title: w.cat + ": " + w.p.name, amt: "+" + fmt(pay), color: "#00e676" });
    }
  });

  headlines = [
    "SÜPER LİG " + leagueWeek + ". HAFTA SKORLARI: " + clubFixtures.GS.lastMatch + " | " + clubFixtures.FB.lastMatch + " | " + clubFixtures.BJK.lastMatch,
    scorers.length > 0 ? "500 TL GOL ÜCRETİ ÖDENDİ: Gol atan " + scorers.slice(0, 3).join(", ") + " hissedarlarına lot başı 500 TL kazandırdı!" : "SAVUNMA HAFTASI: Kaleciler haftaya damga vurdu!"
  ];

  renderAll();
  showToast(earned > 0 ? "Tebrikler! Gol ve haftalık temettülerden +" + fmt(earned) + " nakit hesabınıza yattı!" : leagueWeek + ". Hafta tamamlandı, skorlar ve fiyatlar güncellendi!");
};

window.openBankModal = function(m) {
  bankMode = m;
  document.getElementById("b-avail").innerText = fmt(cash);
  document.getElementById("b-title").innerText = m === "DEPOSIT" ? "+ Hesaba Para Yatır (FAST)" : "- Banka Hesabına Para Çek";
  var btn = document.getElementById("b-submit-btn");
  btn.innerText = m === "DEPOSIT" ? "HESABA PARA YATIR" : "IBAN'A PARA ÇEK";
  btn.style.background = m === "DEPOSIT" ? "#00e676" : "#f43f5e";
  btn.style.color = m === "DEPOSIT" ? "#032212" : "#fff";
  document.getElementById("modal-bank").classList.add("open");
};

window.closeBankModal = function() { document.getElementById("modal-bank").classList.remove("open"); };
window.setBankAmt = function(v) { document.getElementById("b-amount").value = v; };

window.execBankTransfer = function() {
  var amt = Number(document.getElementById("b-amount").value) || 0;
  if (amt <= 0) return showToast("Geçerli bir tutar girin.");
  if (bankMode === "DEPOSIT") {
    cash += amt;
    ledger.unshift({ title: "FAST Para Yatırma", amt: "+" + fmt(amt), color: "#00e676" });
    showToast(fmt(amt) + " hesabınıza yatırıldı!");
  } else {
    if (amt > cash) return showToast("Çekilebilir nakit yetersiz!");
    cash -= amt;
    ledger.unshift({ title: "IBAN Para Çekme", amt: "-" + fmt(amt), color: "#fb7185" });
    showToast(fmt(amt) + " IBAN hesabınıza çekildi!");
  }
  window.closeBankModal();
  renderAll();
};

window.filterTeam = function(t, btn) {
  currentFilter = t;
  var btns = document.querySelectorAll(".f-btn");
  for (var i = 0; i < btns.length; i++) btns[i].classList.remove("active");
  btn.classList.add("active");
  renderAll();
};

window.openTradeModal = function(id) {
  activeId = id;
  var p = players.find(function(x) { return x.id === id; });
  var held = portfolio.find(function(x) { return x.id === id; });
  var mTeam = document.getElementById("m-team");
  mTeam.className = "t-badge " + p.team.toLowerCase();
  mTeam.innerText = p.team;
  document.getElementById("m-pos").innerText = p.pos;
  document.getElementById("m-name").innerText = p.name;
  document.getElementById("m-stats").innerText = p.pos === "Kaleci" ? p.m + " Maç • " + p.cs + " Golsüz • " + p.sv + " Kurtarış" : p.m + " Maç • " + p.g + " Gol • " + p.a + " Asist";
  document.getElementById("m-price").innerText = fmt(p.price);
  document.getElementById("m-scores").innerText = "PB: " + p.pb + " • MB: " + p.mb;
  document.getElementById("m-chart").innerHTML = makeSparkline(p.hist, p.change >= 0, 320, 50);
  document.getElementById("m-owned").innerText = "Elimdeki: " + (held ? held.qty : 0) + " Lot";
  document.getElementById("m-cash-avail").innerText = "Nakit: " + fmt(cash);
  document.getElementById("m-qty").value = 1;
  window.updateModalTotal();
  document.getElementById("modal-trade").classList.add("open");
};

window.closeTradeModal = function() { document.getElementById("modal-trade").classList.remove("open"); };
window.setLot = function(n) { document.getElementById("m-qty").value = n; window.updateModalTotal(); };
window.setMaxLot = function() {
  var p = players.find(function(x) { return x.id === activeId; });
  document.getElementById("m-qty").value = Math.max(1, Math.floor(cash / p.price));
  window.updateModalTotal();
};
window.stepLot = function(d) {
  var el = document.getElementById("m-qty");
  el.value = Math.max(1, (parseInt(el.value) || 1) + d);
  window.updateModalTotal();
};
window.updateModalTotal = function() {
  var p = players.find(function(x) { return x.id === activeId; });
  var q = Math.max(1, parseInt(document.getElementById("m-qty").value) || 1);
  document.getElementById("m-total").innerText = fmt(q * p.price);
};

window.execTrade = function(type) {
  var p = players.find(function(x) { return x.id === activeId; });
  var q = Math.max(1, parseInt(document.getElementById("m-qty").value) || 1);
  var total = q * p.price;
  var held = portfolio.find(function(x) { return x.id === p.id; });

  if (type === "BUY") {
    if (cash < total) return showToast("Nakit yetersiz! Portföyüm sekmesinden Para Yatırabilirsiniz.");
    cash -= total;
    if (held) { held.cost = ((held.cost * held.qty) + total) / (held.qty + q); held.qty += q; }
    else portfolio.push({ id: p.id, qty: q, cost: p.price, divEarned: 0 });
    ledger.unshift({ title: "Alım: " + q + " Lot " + p.name, amt: "-" + fmt(total), color: "#cbd5e1" });
    showToast(q + " Lot " + p.name + " satın alındı!");
  } else {
    if (!held || held.qty < q) return showToast("Yeterli hisseniz yok!");
    cash += total;
    realizedPnl += (p.price - held.cost) * q;
    held.qty -= q;
    if (held.qty === 0) portfolio = portfolio.filter(function(x) { return x.id !== p.id; });
    ledger.unshift({ title: "Satım: " + q + " Lot " + p.name, amt: "+" + fmt(total), color: "#00e676" });
    showToast(q + " Lot " + p.name + " satıldı!");
  }
  window.closeTradeModal();
  renderAll();
};

renderAll();
window.syncLiveSuperLig(false);
