/* Tool M01 — Post-Checkout Luggage-vs-Backtrack Visual Planner (Scoped, EN/繁中/简中)
   Uses pure SVG polygon arrowheads, safe time-carry rounding, multi-car charter scaling (4–14h),
   uniform HKD/MOP comparison in Macau mode, and reactive Mayline charter CTA bar. */
(function (W, D) {
  "use strict";

  var S = W.MLToolShared;
  var ROOT_ID = "ml-tool-m01";
  var TOOL_ID = "M01";
  var CAMPAIGN = "post_checkout_luggage";

  var HUBS = {
    hk: [
      { id: "hkg", en: "Hong Kong Intl Airport (HKG)", zh: "香港國際機場 (HKG)" },
      { id: "wk", en: "West Kowloon HSR Station", zh: "香港西九龍高鐵站" },
      { id: "sheungwan", en: "Sheung Wan Macau Ferry Terminal", zh: "上環港澳碼頭（往澳門）" },
      { id: "hzmb_hk", en: "HZMB Hong Kong Port", zh: "港珠澳大橋香港口岸" }
    ],
    mo: [
      { id: "mfm", en: "Macau Intl Airport (MFM)", zh: "澳門國際機場 (MFM)" },
      { id: "taipa", en: "Taipa Ferry Terminal", zh: "氹仔客運碼頭" },
      { id: "outer", en: "Outer Harbour Ferry Terminal", zh: "外港客運碼頭（半島）" },
      { id: "hzmb_mo", en: "HZMB Macao Port", zh: "港珠澳大橋澳門口岸" }
    ]
  };

  var STORAGES = {
    hk: [
      { id: "itci_hk", en: "Hong Kong Station In-Town Check-in (06:00–23:00)", zh: "香港站市區預辦登機（06:00–23:00）" },
      { id: "itci_kln", en: "Kowloon Station In-Town Check-in (until 15:00)", zh: "九龍站市區預辦登機（僅至 15:00）" },
      { id: "mtr_hk", en: "Hong Kong Station Left Baggage (07:30–21:30, cash)", zh: "香港站人工寄存（07:30–21:30，僅收現金）" },
      { id: "mtr_kln", en: "Kowloon Station Left Baggage (08:00–18:00, cash)", zh: "九龍站人工寄存（08:00–18:00，僅收現金）" },
      { id: "hkia_sf", en: "HKIA Left Baggage (05:30–01:30, HK$14/hr)", zh: "香港機場順豐寄存（05:30–01:30，HK$14/時）" },
      { id: "turbojet_hk", en: "Shun Tak Ferry Storage (07:00–22:30)", zh: "上環信德噴射飛航寄存（07:00–22:30）" },
      { id: "car_hk", en: "Bags stay in Hourly Charter Car (HK$500/hr/car)", zh: "行李跟車走（按小時包車，HK$500/時/車）" }
    ],
    mo: [
      { id: "mfm_store", en: "Macau Airport 24h Storage (MOP 10/hr, cap 80)", zh: "澳門機場 24H 寄存（MOP 10/時，日頂 80）" },
      { id: "cnf", en: "Macau Check 'N Fly (MOP 50 + 30/extra bag)", zh: "澳門 Check 'N Fly（MOP 50＋30/額外件）" },
      { id: "outer_tj", en: "Outer Harbour 2F Storage (MOP 30/hr/bag)", zh: "外港碼頭 2F 寄存（MOP 30/件/時）" },
      { id: "car_mo", en: "Bags stay in Hourly Charter Car (HK$300/hr/car)", zh: "行李跟車走（按小時包車，HK$300/時/車）" }
    ]
  };

  var ITCI = {
    cx: { en: "Cathay Pacific", zh: "國泰航空", hk: [6, 23], kln: [6, 15] },
    hx: { en: "HK Airlines", zh: "香港航空", hk: [6, 19], kln: [6, 15] },
    qf: { en: "Qantas", zh: "澳洲航空", hk: [7, 18], kln: [7, 15] },
    ci: { en: "China Airlines", zh: "中華航空", hk: [9, 18], kln: null },
    br: { en: "EVA Air", zh: "長榮航空", hk: [8, 14], kln: null },
    sq: { en: "Singapore Airlines", zh: "新加坡航空", hk: [9, 17.33], kln: null },
    other: null
  };

  var PRESETS = {
    hk_elder: { en: "HK · Elder Nap + Late Flight", zh: "香港 · 長輩午休＋晚班機", v: { city: "hk", checkout: "11:00", depart: "22:30", hub: "hkg", routeShape: "cross_zone", bags: 3, pax: 4, hkAirline: "cx", moCnf: "none", storagePick: "itci_hk", needRest: true, thickBag: false, hasFreeShuttle: false, cobbleStop: false, elecDoc: true, backtrackMins: 55, queueMins: 15, backtrackTaxi: 220, dayUseRate: 700, bufferHours: 2.5, pickupHour: "19:30", charterHours: 6, extraDropFee: 180 } },
    hk_kln_trap: { en: "HK · Kowloon 18:00 Cutoff Trap", zh: "香港 · 九龍站 18:00 關門陷阱", v: { city: "hk", checkout: "11:00", depart: "23:00", hub: "hkg", routeShape: "cross_zone", bags: 4, pax: 4, hkAirline: "other", moCnf: "none", storagePick: "mtr_kln", needRest: false, thickBag: true, hasFreeShuttle: false, cobbleStop: false, elecDoc: true, backtrackMins: 60, queueMins: 20, backtrackTaxi: 260, dayUseRate: 850, bufferHours: 2.5, pickupHour: "19:30", charterHours: 6, extraDropFee: 200 } },
    mo_return_win: { en: "Macau · Return to Hotel Wins", zh: "澳門 · 回原酒店反例勝出", v: { city: "mo", checkout: "12:00", depart: "18:30", hub: "mfm", routeShape: "same_zone", bags: 3, pax: 4, hkAirline: "other", moCnf: "none", storagePick: "mfm_store", needRest: false, thickBag: true, hasFreeShuttle: true, cobbleStop: true, elecDoc: true, backtrackMins: 20, queueMins: 10, backtrackTaxi: 60, dayUseRate: 900, bufferHours: 2, pickupHour: "16:00", charterHours: 4, extraDropFee: 120 } },
    mo_cross_bridge: { en: "Macau · Peninsula → Taipa Departure", zh: "澳門 · 半島退房＋氹仔離境", v: { city: "mo", checkout: "12:00", depart: "20:30", hub: "taipa", routeShape: "cross_zone", bags: 4, pax: 5, hkAirline: "other", moCnf: "none", storagePick: "outer_tj", needRest: false, thickBag: true, hasFreeShuttle: false, cobbleStop: true, elecDoc: true, backtrackMins: 55, queueMins: 15, backtrackTaxi: 200, dayUseRate: 800, bufferHours: 1, pickupHour: "19:00", charterHours: 5, extraDropFee: 150 } }
  };

  // Fixed fmtTime: properly carries mm===60 into hh+1!
  function fmtTime(hFloat) {
    var totalMin = Math.round((((hFloat % 24) + 24) % 24) * 60) % 1440;
    var hh = Math.floor(totalMin / 60);
    var mm = totalMin % 60;
    return (hh < 10 ? "0" : "") + hh + ":" + (mm < 10 ? "0" : "") + mm;
  }

  function toHours(hhmm) {
    if (!hhmm || hhmm.indexOf(":") === -1) return 12;
    var p = hhmm.split(":");
    return (Number(p[0]) || 0) + (Number(p[1]) || 0) / 60;
  }

  // Pure <polygon> arrowhead helper (self-contained SVG geometry)
  function arrowHead(x, y, dir, color) {
    if (dir === "left") {
      return '<polygon points="' + x + ',' + y + ' ' + (x + 8) + ',' + (y - 4) + ' ' + (x + 8) + ',' + (y + 4) + '" fill="' + color + '"/>';
    }
    return '<polygon points="' + x + ',' + y + ' ' + (x - 8) + ',' + (y - 4) + ' ' + (x - 8) + ',' + (y + 4) + '" fill="' + color + '"/>';
  }

  function mount() {
    var host = D.getElementById(ROOT_ID);
    if (!host || !S) return;

    var locale = S.detectLocale(host);
    var activePreset = "hk_elder";
    var hasInteracted = false;

    function t(enStr, zhHkStr) { return S.tx(locale, enStr, zhHkStr); }

    function populateCitySelects(city, keepHub, keepStorage) {
      var hSel = D.getElementById("mlt-m01-hub");
      hSel.innerHTML = HUBS[city].map(function (o) {
        return '<option value="' + o.id + '">' + S.esc(t(o.en, o.zh)) + '</option>';
      }).join("");
      if (keepHub && HUBS[city].some(function (o) { return o.id === keepHub; })) hSel.value = keepHub;

      var sSel = D.getElementById("mlt-m01-store");
      sSel.innerHTML = STORAGES[city].map(function (o) {
        return '<option value="' + o.id + '">' + S.esc(t(o.en, o.zh)) + '</option>';
      }).join("");
      if (keepStorage && STORAGES[city].some(function (o) { return o.id === keepStorage; })) sSel.value = keepStorage;

      D.getElementById("mlt-m01-hkair-wrap").style.display = city === "hk" ? "block" : "none";
      D.getElementById("mlt-m01-mocnf-wrap").style.display = city === "mo" ? "block" : "none";
    }

    function applyPreset(key) {
      var p = PRESETS[key];
      if (!p) return;
      activePreset = key;
      var v = p.v;
      D.getElementById("mlt-m01-city").value = v.city;
      populateCitySelects(v.city, v.hub, v.storagePick);
      D.getElementById("mlt-m01-co").value = v.checkout;
      D.getElementById("mlt-m01-dep").value = v.depart;
      D.getElementById("mlt-m01-shape").value = v.routeShape;
      D.getElementById("mlt-m01-bags").value = String(v.bags);
      D.getElementById("mlt-m01-pax").value = String(v.pax);
      D.getElementById("mlt-m01-hkair").value = v.hkAirline;
      D.getElementById("mlt-m01-mocnf").value = v.moCnf;
      D.getElementById("mlt-m01-rest").checked = v.needRest;
      D.getElementById("mlt-m01-thick").checked = v.thickBag;
      D.getElementById("mlt-m01-shuttle").checked = v.hasFreeShuttle;
      D.getElementById("mlt-m01-cobble").checked = v.cobbleStop;
      D.getElementById("mlt-m01-edoc").checked = v.elecDoc;
      D.getElementById("mlt-m01-bmins").value = String(v.backtrackMins);
      D.getElementById("mlt-m01-qmins").value = String(v.queueMins);
      D.getElementById("mlt-m01-btaxi").value = String(v.backtrackTaxi);
      D.getElementById("mlt-m01-dayuse").value = String(v.dayUseRate);
      D.getElementById("mlt-m01-bufh").value = String(v.bufferHours);
      D.getElementById("mlt-m01-pkh").value = v.pickupHour;
      D.getElementById("mlt-m01-chhrs").value = String(v.charterHours);
      D.getElementById("mlt-m01-edrop").value = String(v.extraDropFee);

      var btns = host.querySelectorAll("[data-m01-preset]");
      for (var i = 0; i < btns.length; i++) btns[i].classList.toggle("is-active", btns[i].getAttribute("data-m01-preset") === key);
    }

    function renderSvg(winner, city, hub, storagePick, routeShape, cobbleStop, bmins, qmins) {
      var cWin = "#1b5a40", cNorm = "#55606b", cBag = "#245578", cWarn = "#a63d28";
      var hotelLbl = t("Hotel", "原酒店");
      var stopLbl = cobbleStop ? t("Old Town / Dinner", "石板路／晚餐") : t("Afternoon / Dinner", "下午／晚餐");
      var hubLbl = city === "hk"
        ? (hub === "hkg" ? t("HKIA", "香港機場") : hub === "wk" ? t("West Kln", "西九龍站") : hub === "sheungwan" ? t("SW Pier", "上環碼頭") : t("HZMB HK", "大橋口岸"))
        : (hub === "mfm" ? t("MFM", "澳門機場") : hub === "taipa" ? t("Taipa Pier", "氹仔碼頭") : hub === "outer" ? t("Outer Pier", "外港碼頭") : t("HZMB MO", "澳門口岸"));
      var bagLbl = (storagePick === "car_hk" || storagePick === "car_mo") ? t("In Car", "行李跟車") : ((storagePick === "itci_hk" || storagePick === "itci_kln") ? t("ITCI Drop", "預辦登機") : (storagePick === "cnf" ? "Check'N Fly" : t("Storage", "順路寄存")));

      function row(y, code, title, sub, active, body) {
        return '<g transform="translate(8,' + y + ')">' +
          '<rect x="0" y="0" width="684" height="78" rx="10" fill="' + (active ? "#eaf5ef" : "#ffffff") + '" stroke="' + (active ? cWin : "#dcd5c8") + '" stroke-width="' + (active ? "2.4" : "1") + '"/>' +
          '<text x="14" y="26" font-size="13" font-weight="700" fill="' + (active ? cWin : "#1a2228") + '">' + S.esc(code + " · " + title) + '</text>' +
          '<text x="14" y="45" font-size="11" fill="' + cNorm + '">' + S.esc(sub) + '</text>' +
          (active ? '<rect x="14" y="54" width="76" height="17" rx="8" fill="' + cWin + '"/><text x="52" y="66" text-anchor="middle" font-size="10" font-weight="700" fill="#ffffff">' + S.esc(t("Suggested", "建議優先")) + '</text>' : "") +
          body + '</g>';
      }
      function node(cx, cy, r, fill, txt, tColor) {
        return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '" stroke="#ffffff" stroke-width="2"/>' +
          '<text x="' + cx + '" y="' + (cy + r + 13) + '" text-anchor="middle" font-size="10.5" font-weight="600" fill="' + (tColor || "#1a2228") + '">' + S.esc(txt) + '</text>';
      }

      var svgHtml =
        row(6, "A", t("One-Way (Bags Move Ahead)", "行李跟人走（單向）"), t("Zero backtrack · fits cross-zone", "不折返 · 適合跨區／趕晚餐"), winner === "A",
          '<line x1="262" y1="36" x2="378" y2="36" stroke="#1a2228" stroke-width="2.2"/>' + arrowHead(382, 36, "right", "#1a2228") +
          '<line x1="400" y1="36" x2="508" y2="36" stroke="#1a2228" stroke-width="2.2"/>' + arrowHead(512, 36, "right", "#1a2228") +
          '<line x1="528" y1="36" x2="624" y2="36" stroke="#1a2228" stroke-width="2.2"/>' + arrowHead(628, 36, "right", "#1a2228") +
          '<path d="M 262 24 Q 445 2 624 24" fill="none" stroke="' + cBag + '" stroke-width="2" stroke-dasharray="5,4"/>' + arrowHead(628, 24, "right", cBag) +
          node(254, 36, 8, "#1a2228", hotelLbl) +
          node(392, 36, 8, cBag, bagLbl, cBag) +
          node(520, 36, 8, "#8c6a32", stopLbl) +
          node(638, 36, 9, cWin, hubLbl, cWin)
        ) +
        row(96, "B", t("Return to Hotel (Backtrack)", "人回去找行李（折返）"), routeShape === "same_zone" ? t("Same-zone loop · low outlay", "同區順路 · 反例較省錢") : t("Cross-zone return loop", "跨區多走一段回頭路"), winner === "B",
          '<path d="M 262 34 Q 362 12 462 34" fill="none" stroke="#1a2228" stroke-width="2.2"/>' + arrowHead(466, 34, "right", "#1a2228") +
          '<path d="M 462 42 Q 362 64 268 42" fill="none" stroke="' + (routeShape === "same_zone" ? cWin : cWarn) + '" stroke-width="2.2"/>' + arrowHead(264, 42, "left", routeShape === "same_zone" ? cWin : cWarn) +
          '<path d="M 262 24 Q 445 0 626 28" fill="none" stroke="' + cBag + '" stroke-width="2" stroke-dasharray="5,4"/>' + arrowHead(630, 28, "right", cBag) +
          '<text x="364" y="65" text-anchor="middle" font-size="10" font-weight="700" fill="' + (routeShape === "same_zone" ? cWin : cWarn) + '">' + S.esc(routeShape === "same_zone" ? t("Short same-zone return", "同區短折返") : t("+" + bmins + "m detour + " + qmins + "m queue [Sim.]", "折返 +" + bmins + " 分＋排隊 " + qmins + " 分 [模擬]")) + '</text>' +
          node(254, 36, 9, cBag, hotelLbl, cBag) +
          node(472, 36, 8, "#8c6a32", stopLbl) +
          node(638, 36, 9, cWin, hubLbl, cWin)
        ) +
        row(186, "C", t("Day-Use Room / Late Checkout", "加買一段房休（延遲退房／日間房）"), t("Rest, shower & store bags together", "一次解決午休、沖澡與放箱"), winner === "C",
          '<rect x="242" y="18" width="154" height="36" rx="18" fill="#f5eee0" stroke="#8c6a32" stroke-width="1.8"/>' +
          '<text x="319" y="34" text-anchor="middle" font-size="11" font-weight="700" fill="#8c6a32">' + S.esc(t("Keep Room 3–6h", "續留房間 3–6 小時")) + '</text>' +
          '<text x="319" y="48" text-anchor="middle" font-size="9.5" fill="#55606b">' + S.esc(t("Rest · Shower · Bags safe", "午休 · 沖澡 · 免催促")) + '</text>' +
          '<line x1="398" y1="36" x2="508" y2="36" stroke="#1a2228" stroke-width="2.2"/>' + arrowHead(512, 36, "right", "#1a2228") +
          '<line x1="528" y1="36" x2="624" y2="36" stroke="#1a2228" stroke-width="2.2"/>' + arrowHead(628, 36, "right", "#1a2228") +
          node(520, 36, 8, "#8c6a32", t("Light Dinner", "輕裝晚餐")) +
          node(638, 36, 9, cWin, hubLbl, cWin)
        );

      D.getElementById("mlt-m01-svg").innerHTML = svgHtml;
    }

    function renderOutput() {
      var city = D.getElementById("mlt-m01-city").value;
      var cur = city === "hk" ? "HK$" : "MOP ";
      var checkoutH = toHours(D.getElementById("mlt-m01-co").value);
      var departH = toHours(D.getElementById("mlt-m01-dep").value);
      if (departH <= checkoutH) departH += 24;
      var gapHrs = departH - checkoutH;
      var pickupH = toHours(D.getElementById("mlt-m01-pkh").value);
      var bufferHours = Number(D.getElementById("mlt-m01-bufh").value) || 2;
      var bags = Math.max(1, parseInt(D.getElementById("mlt-m01-bags").value, 10) || 1);
      var pax = Math.max(1, parseInt(D.getElementById("mlt-m01-pax").value, 10) || 1);
      var routeShape = D.getElementById("mlt-m01-shape").value;
      var needRest = !!D.getElementById("mlt-m01-rest").checked;
      var thickBag = !!D.getElementById("mlt-m01-thick").checked;
      var hasFreeShuttle = !!D.getElementById("mlt-m01-shuttle").checked;
      var cobbleStop = !!D.getElementById("mlt-m01-cobble").checked;
      var elecDoc = !!D.getElementById("mlt-m01-edoc").checked;
      var hkAirline = D.getElementById("mlt-m01-hkair").value;
      var moCnf = D.getElementById("mlt-m01-mocnf").value;
      var hub = D.getElementById("mlt-m01-hub").value;
      var storagePick = D.getElementById("mlt-m01-store").value;
      var bmins = Number(D.getElementById("mlt-m01-bmins").value) || 0;
      var qmins = Number(D.getElementById("mlt-m01-qmins").value) || 0;
      var btaxi = Number(D.getElementById("mlt-m01-btaxi").value) || 0;
      var dayUse = Number(D.getElementById("mlt-m01-dayuse").value) || 0;
      var extraDrop = Number(D.getElementById("mlt-m01-edrop").value) || 0;
      var minH = Number(S.fact("charter.min-hours", 4)) || 4;
      var maxH = Number(S.fact("charter.max-hours", 14)) || 14;
      var hkHr = Number(S.fact("charter.hourly.hk", 500)) || 500;
      var moHr = Number(S.fact("charter.hourly.mo", 300)) || 300;
      var chHrs = Math.max(minH, Math.min(maxH, parseInt(D.getElementById("mlt-m01-chhrs").value, 10) || minH));

      var sp = S.splitCars(pax, bags);
      var carsNeeded = sp.cars;
      var storeHrs = Math.max(1, gapHrs - bufferHours);
      var hrsCeil = Math.max(1, Math.ceil(storeHrs));
      var isItciValid = false;
      if (city === "hk" && (storagePick === "itci_hk" || storagePick === "itci_kln")) {
        var ai = ITCI[hkAirline];
        var stKey = storagePick === "itci_hk" ? "hk" : "kln";
        if (ai && ai[stKey] && elecDoc && checkoutH >= ai[stKey][0] && checkoutH <= ai[stKey][1]) isItciValid = true;
      }
      var isCnfValid = city === "mo" && hub === "mfm" && moCnf !== "none";

      // Storage / charter fee (uniform local currency for fair comparison; MO charter HK$300/hr ≈ MOP 309/hr @ 1.03)
      var storeFeeLocal = 0, charterHkd = 0, feeDisplayA = "";
      if (city === "hk") {
        if (storagePick === "mtr_hk" || storagePick === "mtr_kln") storeFeeLocal = (hrsCeil <= 3 ? 60 : (hrsCeil <= 24 ? 87 : 87 + Math.ceil((hrsCeil - 24) / 24) * 133)) * bags;
        else if (storagePick === "hkia_sf") storeFeeLocal = Math.min(hrsCeil * 14, 165) * bags;
        else if (storagePick === "turbojet_hk") storeFeeLocal = (hrsCeil <= 5 ? 50 : (hrsCeil <= 8 ? 100 : 100 + (hrsCeil - 8) * 20)) * bags;
        else if (storagePick === "car_hk") { charterHkd = chHrs * hkHr * carsNeeded; storeFeeLocal = charterHkd; }
      } else {
        if (storagePick === "mfm_store") storeFeeLocal = Math.min(hrsCeil * 10, 80) * bags;
        else if (storagePick === "cnf") storeFeeLocal = isCnfValid ? (pax * 50 + Math.max(0, bags - pax) * 30) : 0;
        else if (storagePick === "outer_tj") storeFeeLocal = hrsCeil * 30 * bags;
        else if (storagePick === "car_mo") { charterHkd = chHrs * moHr * carsNeeded; storeFeeLocal = Math.round(charterHkd * 1.03); }
      }
      var isCarPick = storagePick === "car_hk" || storagePick === "car_mo";
      var costA = storeFeeLocal + (isCarPick ? 0 : extraDrop);
      var costB = btaxi;
      var costC = dayUse + (hasFreeShuttle ? 0 : extraDrop);

      if (storagePick === "car_mo") {
        feeDisplayA = "HK$" + charterHkd.toLocaleString("en-US") + " (≈ MOP " + storeFeeLocal.toLocaleString("en-US") + ", " + carsNeeded + t(" car(s) × " + chHrs + "h)", " 車 × " + chHrs + "h）");
      } else if (storagePick === "car_hk") {
        feeDisplayA = "HK$" + charterHkd.toLocaleString("en-US") + " (" + carsNeeded + t(" car(s) × " + chHrs + "h)", " 車 × " + chHrs + "h）");
      } else {
        feeDisplayA = S.fmtCur(cur, costA) + ((storagePick === "itci_hk" || storagePick === "itci_kln") ? t(" + AE ticket", "＋快綫車票") : "");
      }

      var klnClosed = city === "hk" && storagePick === "mtr_kln" && pickupH > 17.75;
      var hkClosed = city === "hk" && storagePick === "mtr_hk" && pickupH > 21.25;

      var winner = "B", title = "", why = "", pivot = "";
      if (needRest && storeHrs >= 4 && dayUse > 0) {
        winner = "C";
        title = t("Option C · Book a Day-Use Room / Late Checkout", "建議 C｜加買一段房休（延遲退房／日間房）");
        why = t("With " + storeHrs.toFixed(1) + "h free and someone needing rest or a shower, keeping one room solves bags + nap + shower in one step.", "退房空檔達 " + storeHrs.toFixed(1) + " 小時且有人須午休或沖澡，直接續留房間把放箱與休息一次解決。");
        pivot = t("Ask front desk for late checkout", "先問原酒店延遲退房價");
      } else if (routeShape === "same_zone" && !klnClosed && (hasFreeShuttle || bmins <= 30)) {
        winner = "B";
        title = t("Option B · Return to Hotel (Counterexample Wins)", "建議 B｜人回去找行李（同區反例較省錢）");
        why = t("You stay in the same district; free hotel storage" + (hasFreeShuttle ? " plus a free resort shuttle" : " with a short ~" + bmins + "m return [Sim.]") + " beats paying external storage fees.", "本來就在同區活動，原酒店免費寄存" + (hasFreeShuttle ? "加免費穿梭巴直達離境點" : "且折返約 " + bmins + " 分鐘 [模擬]") + "，比外部付費寄存更省事。");
        pivot = t("Confirm latest bell-desk pickup", "退房時確認最晚取件時間");
      } else if (klnClosed || hkClosed) {
        winner = "A";
        title = t("Option A · Switch Storage to Avoid Station Closing Trap", "建議 A｜避開港鐵站關門時間，改單向方案");
        why = t("Your picked station counter closes before " + fmtTime(pickupH) + ". Switch to In-Town Check-in (eligible airlines), HKIA Left Baggage (05:30–01:30), or keep bags in a charter MPV.", "所選站點於 " + fmtTime(pickupH) + " 前關門；跨區請改用市區預辦登機、機場寄存（05:30–01:30）或按小時跟車直走。");
        pivot = t("Avoid 18:00 / 21:30 cutoff", "避開 18:00／21:30 截收");
      } else if (city === "mo" && storagePick === "outer_tj" && costB < costA) {
        winner = "B";
        title = t("Option B · Skip 3× Outer Harbour Storage Rate", "建議 B｜避開外港 3 倍寄存費，先回酒店或機場寄存");
        why = t("Outer Harbour charges MOP 30/bag/hr (" + S.fmtCur(cur, storeFeeLocal) + "), exceeding estimated return taxi (" + S.fmtCur(cur, costB) + "). Compare Macau Airport 24h storage (MOP 10/hr) or hotel desk.", "外港碼頭 MOP 30/件/時（估 " + S.fmtCur(cur, storeFeeLocal) + "），高於折返車資（" + S.fmtCur(cur, costB) + "），可改比澳門機場 24H 寄存（MOP 10/時）或原酒店。");
        pivot = t("Compare MOP 30 vs MFM MOP 10", "對比外港 30 vs 機場 10");
      } else {
        winner = "A";
        title = t("Option A · One-Way (Bags Move With You)", "建議 A｜行李跟人走（單向不回頭）");
        why = t("Cross-zone backtracking adds ~" + (bmins + qmins) + " min and " + S.fmtCur(cur, btaxi) + " [Sim.]. " + (isItciValid ? "Your airline qualifies for In-Town Check-in." : "Compare drop-off storage vs keeping bags inside an hourly charter MPV."), "跨區折返估計多耗約 " + (bmins + qmins) + " 分鐘及 " + S.fmtCur(cur, btaxi) + " [模擬]。" + (isItciValid ? "所選航司符合市區預辦登機，一退房即可輕裝。" : "可對比終點寄存或按小時包車連人帶箱直往離境點。"));
        pivot = isItciValid ? t("Watch 9-txn Octopus rule", "留意八達通 9 筆紀錄上限") : t("Compare storage vs hourly MPV", "對比寄存與按小時包車");
      }

      var vb = D.getElementById("mlt-m01-verdict");
      vb.className = "mlt-verdict " + (winner === "A" ? "is-info" : (winner === "B" ? "is-ok" : "is-warn"));
      vb.innerHTML =
        '<span class="mlt-verdict-pill">' + S.esc(t("SUGGESTED ROUTE " + winner, "建議方案 " + winner)) + '</span>' +
        '<h3 class="mlt-verdict-title" style="border:0;padding:0;">' + S.esc(title) + '</h3>' +
        '<p class="mlt-verdict-body">' + S.esc(why) + '</p>' +
        '<div class="mlt-kpis">' +
          '<div class="mlt-kpi"><div class="k">' + S.esc(t("Post-Checkout Gap", "退房到出發空檔")) + '</div><div class="v">' + S.esc(gapHrs.toFixed(1) + "h (" + storeHrs.toFixed(1) + "h)") + '</div></div>' +
          '<div class="mlt-kpi"><div class="k">' + S.esc(t("Backtrack Overhead [Sim.]", "折返額外消耗 [模擬]")) + '</div><div class="v">' + S.esc("+" + (bmins + qmins) + "m / " + S.fmtCur(cur, btaxi)) + '</div></div>' +
          '<div class="mlt-kpi"><div class="k">' + S.esc(t("Key Check", "關鍵提醒")) + '</div><div class="v" style="font-size:13px;">' + S.esc(pivot) + '</div></div>' +
        '</div>';

      renderSvg(winner, city, hub, storagePick, routeShape, cobbleStop, bmins, qmins);

      // Official constraint alerts
      var alerts = [];
      if (klnClosed) alerts.push({ c: "is-stop", m: t("Kowloon Station Left Baggage closes at 18:00 (08:00–18:00). Your pickup time is " + fmtTime(pickupH) + ".", "九龍站人工寄存 18:00 關門（08:00–18:00），你填的取箱時間為 " + fmtTime(pickupH) + "。") });
      if (hkClosed) alerts.push({ c: "is-stop", m: t("Hong Kong Station Left Baggage closes at 21:30 (07:30–21:30). Your pickup time is " + fmtTime(pickupH) + ".", "香港站人工寄存 21:30 關門（07:30–21:30），你填的取箱時間為 " + fmtTime(pickupH) + "。") });
      if (city === "hk" && (storagePick === "mtr_hk" || storagePick === "mtr_kln")) {
        alerts.push({ c: "is-warn", m: t("MTR Left Baggage is HKD CASH ONLY on pickup" + (thickBag ? "; standard thickness limit is 29 cm (thick 28\" hard-shells trigger oversized charges)." : "."), "港鐵人工寄存僅收港幣現金" + (thickBag ? "；標準厚度上限 29 cm（多數 28 吋硬殼箱會被按超規計費）。" : "。")) });
      }
      if (carsNeeded >= 2) {
        alerts.push({ c: "is-warn", m: t("Hourly Charter Capacity: " + pax + " pax / " + bags + " bags require " + carsNeeded + " 7-seat MPVs (max 6 pax & 4×28\" ref. per car). Charter estimate scaled by " + carsNeeded + " cars (min 4h, max 14h).", "包車容量提示：" + pax + " 人／" + bags + " 件箱須安排 " + carsNeeded + " 架 7 座 MPV（單車法定上限 6 人、4×28\" 參考），已按 " + carsNeeded + " 車實算（最少 4 小時、上限 14 小時）。") });
      }
      if (hub === "hzmb_hk" || hub === "hzmb_mo") {
        alerts.push({ c: "is-warn", m: t("No public long-term luggage lockers at HZMB ports — settle luggage before heading to the bridge port.", "港珠澳大橋口岸不設公開長期寄存櫃，出發往口岸前須先決定行李去向。") });
      }
      if (cobbleStop) {
        alerts.push({ c: "is-info", m: t("Cobblestones / hills (e.g. Ruins of St. Paul's, Sheung Wan slopes): avoid dragging big suitcases between shops.", "石板路／斜坡（如大三巴、上環舊街）不宜拖大箱邊走邊逛，宜讓行李留在酒店、寄存點或車廂。") });
      }
      D.getElementById("mlt-m01-alerts").innerHTML = alerts.length
        ? alerts.map(function (a) { return '<div class="mlt-notice ' + a.c + '">' + S.esc(a.m) + '</div>'; }).join("")
        : '<div class="mlt-notice is-ok">' + S.esc(t("No hard cutoff alerts triggered; still confirm latest hotel bell-desk pickup time at checkout.", "目前未觸發明顯關門硬限制，退房時仍請向禮賓確認最晚領件時間。")) + '</div>';

      // Comparison table
      var rows = [
        { code: "A", name: t("A · One-Way (Bags Move Ahead)", "A｜行李跟人走（單向）"), cost: feeDisplayA, effort: isCarPick ? t("Low (bags stay in car)", "低（箱留車上）") : t("Medium (1 drop-off)", "中等（寄放 1 次）"), pro: t("Zero backtracking; head straight to airport/pier after dinner.", "零折返，晚餐後直接前往離境樞紐。") },
        { code: "B", name: t("B · Return to Hotel", "B｜回原酒店取件"), cost: S.fmtCur(cur, costB) + t(" (assumes free bell desk)", "（假設酒店免費寄存）"), effort: routeShape === "same_zone" ? t("Low (same zone)", "低（同區順路）") : t("High (extra loop + queue)", "高（跨區回頭＋排隊）"), pro: t("Zero external storage fee; practical when staying in the same district or using free shuttles.", "省下外部寄存費；同區活動或有免費穿梭巴時較省錢。") },
        { code: "C", name: t("C · Late Checkout / Day-Use Room", "C｜延遲退房／日間房"), cost: S.fmtCur(cur, costC) + t(" [Sim.]", " [模擬]"), effort: t("Minimal (bed + shower)", "低（有床可沖澡）"), pro: t("Solves elder rest, shower, and safe luggage storage in one room.", "一次解決長輩午休、沖澡與大箱安全。") }
      ];
      D.getElementById("mlt-m01-tbody").innerHTML = rows.map(function (r) {
        return '<tr class="' + (r.code === winner ? "mlt-win-row" : "") + '"><td>' + S.esc(r.name) + '</td><td class="mlt-num">' + S.esc(r.cost) + '</td><td>' + S.esc(r.effort) + '</td><td>' + S.esc(r.pro) + '</td></tr>';
      }).join("");

      var share = t(
        "[Tool:M01] Post-Checkout Plan (" + (city === "hk" ? "HK" : "Macau") + ", " + pax + " pax, " + bags + " bags):\n" +
        "A One-way: " + feeDisplayA + "\nB Return to hotel: " + S.fmtCur(cur, costB) + " (+" + (bmins + qmins) + "m est.)\nC Day-use room: " + S.fmtCur(cur, costC) + " [Sim.]\nSuggested: Option " + winner,
        "[Tool:M01] 退房後行程投票（" + (city === "hk" ? "香港" : "澳門") + "，" + pax + " 人，" + bags + " 件箱）：\nA 單向跟人走：" + feeDisplayA + "\nB 回原酒店拿：" + S.fmtCur(cur, costB) + "（估多花 " + (bmins + qmins) + " 分）\nC 延遲退房／日間房：" + S.fmtCur(cur, costC) + " [模擬]\n工具建議優先看方案 " + winner
      );
      D.getElementById("mlt-m01-share").value = share;

      // Reactive Mayline Charter CTA bar (mode=charter&region=HK|MO&hours=4..14)
      var region = city === "hk" ? "HK" : "MO";
      var fromLoc = city === "hk" ? t("Hong Kong", "香港") : t("Macau", "澳門");
      var waTxt = t(
        "[Tool:M01] Post-checkout " + chHrs + "h charter backup (" + region + "): " + pax + " pax, " + bags + " bags, " + carsNeeded + " MPV(s)",
        "[Tool:M01] 退房後 " + chHrs + " 小時包車備案（" + (city === "hk" ? "香港" : "澳門") + "）：" + pax + " 人、" + bags + " 件箱、需 " + carsNeeded + " 架車"
      );
      var ctaHtml = "";
      if (carsNeeded === 1) {
        var u1 = S.buildBookUrl({ locale: locale, toolId: TOOL_ID, campaign: CAMPAIGN, mode: "charter", region: region, hours: chHrs, from: fromLoc, pax: pax });
        ctaHtml += '<a class="mlt-btn mlt-btn-gold" data-m01-book="single" href="' + S.esc(u1) + '" rel="noopener">' + S.esc(t("Quote " + chHrs + "h " + region + " Charter →", "查 " + chHrs + " 小時包車即時價 →")) + '</a>';
      } else if (sp.canSplit && sp.splits.length > 1) {
        var uC1 = S.buildBookUrl({ locale: locale, toolId: TOOL_ID, campaign: CAMPAIGN, mode: "charter", region: region, hours: chHrs, from: fromLoc, pax: sp.splits[0] });
        var uC2 = S.buildBookUrl({ locale: locale, toolId: TOOL_ID, campaign: CAMPAIGN, mode: "charter", region: region, hours: chHrs, from: fromLoc, pax: sp.splits[1] });
        ctaHtml += '<a class="mlt-btn mlt-btn-gold" data-m01-book="car1" href="' + S.esc(uC1) + '" rel="noopener">' + S.esc(t("Charter Car 1 (" + sp.splits[0] + " pax, " + chHrs + "h)", "包車 Car 1（" + sp.splits[0] + " 人 · " + chHrs + "h）")) + '</a>';
        ctaHtml += '<a class="mlt-btn mlt-btn-gold-outline" data-m01-book="car2" href="' + S.esc(uC2) + '" rel="noopener">' + S.esc(t("Charter Car 2 (" + sp.splits[1] + " pax, " + chHrs + "h)", "包車 Car 2（" + sp.splits[1] + " 人 · " + chHrs + "h）")) + '</a>';
      } else {
        ctaHtml += '<span class="mlt-hint">' + S.esc(t("Luggage exceeds 1 MPV for a solo/small party — confirm large-trunk or extra luggage car via WhatsApp.", "行李超出單車上限且人數不足分車，請先透過 WhatsApp 確認大尾箱或行李車方案。")) + '</span>';
      }
      ctaHtml += '<a class="mlt-btn mlt-btn-wa-dark" data-m01-wa="1" href="' + S.esc(S.buildWaUrl(waTxt)) + '" rel="noopener">' + S.esc(t("WhatsApp backup", "WhatsApp 詢問備案")) + '</a>';
      var ctaBox = D.getElementById("mlt-m01-cta-actions");
      ctaBox.innerHTML = ctaHtml;
      var bl = ctaBox.querySelectorAll("[data-m01-book]");
      for (var bi = 0; bi < bl.length; bi++) {
        bl[bi].addEventListener("click", function () { S.emit(TOOL_ID, "ml_tool_cta_book", { mode: "charter", region: region, hours: chHrs, cars: carsNeeded, verdict: "route_" + winner }); });
      }
      var wl = ctaBox.querySelector("[data-m01-wa]");
      if (wl) wl.addEventListener("click", function () { S.emit(TOOL_ID, "ml_tool_cta_whatsapp", { region: region, hours: chHrs, cars: carsNeeded, verdict: "route_" + winner }); });

      if (hasInteracted) S.emit(TOOL_ID, "ml_tool_interact", { verdict: "route_" + winner, city: city, pax: pax, bags: bags, cars: carsNeeded });
    }

    function buildShell() {
      var pHtml = Object.keys(PRESETS).map(function (k) {
        return '<button type="button" class="mlt-preset-btn' + (k === activePreset ? " is-active" : "") + '" data-m01-preset="' + k + '">' + S.esc(t(PRESETS[k].en, PRESETS[k].zh)) + '</button>';
      }).join("");

      host.innerHTML =
        '<div class="mlt-shell">' +
          '<div class="mlt-header">' +
            '<div>' +
              '<div class="mlt-eyebrow">' + S.esc(t("Post-Checkout 6-Hour Planner · Tool M01", "退房前一晚 · 一圖決策器 · M01")) + '</div>' +
              '<h2 class="mlt-title">' + S.esc(t("Should Bags Follow You, or Should You Go Back for Bags?", "行李跟人走，還是人回去找行李？")) + '</h2>' +
              '<p class="mlt-lead">' + S.esc(t("Compare 3 post-checkout options on one diagram: A One-way (storage / In-Town Check-in / hourly charter car), B Return to hotel (free bell desk + shuttle counterexample), or C Late checkout / day-use room.", "退房後還有 4–12 小時空檔？同一張路線圖立即比完 A 單向不回頭、B 回原酒店取件（免費寄存反例）、C 加買一段房休。")) + '</p>' +
            '</div>' +
            '<div class="mlt-head-actions mlt-no-print"><div class="mlt-lang-switch mlt-hidden" id="mlt-m01-lang"></div></div>' +
          '</div>' +
          '<div class="mlt-presets mlt-no-print"><span class="mlt-preset-lbl">' + S.esc(t("Presets:", "情境樣本：")) + '</span>' + pHtml + '</div>' +
          '<div class="mlt-grid">' +
            '<div class="mlt-card">' +
              '<h3>' + S.esc(t("1. Tomorrow's Constraints", "1. 填入明天的條件")) + '</h3>' +
              '<div class="mlt-field"><label for="mlt-m01-city">' + S.esc(t("City", "所在地區")) + '</label><select id="mlt-m01-city"><option value="hk">' + S.esc(t("Hong Kong", "香港（Hong Kong）")) + '</option><option value="mo">' + S.esc(t("Macau", "澳門（Macau）")) + '</option></select></div>' +
              '<div class="mlt-row2">' +
                '<div class="mlt-field"><label for="mlt-m01-co">' + S.esc(t("Checkout", "退房時間")) + '</label><input type="time" id="mlt-m01-co" value="11:00"></div>' +
                '<div class="mlt-field"><label for="mlt-m01-dep">' + S.esc(t("Departure", "下一程出發")) + '</label><input type="time" id="mlt-m01-dep" value="22:30"></div>' +
              '</div>' +
              '<div class="mlt-field"><label for="mlt-m01-hub">' + S.esc(t("Departure Hub", "離境樞紐")) + '</label><select id="mlt-m01-hub"></select></div>' +
              '<div class="mlt-field"><label for="mlt-m01-shape">' + S.esc(t("Zone Geometry", "酒店 vs 下午活動 vs 離境點")) + '</label><select id="mlt-m01-shape"><option value="same_zone">' + S.esc(t("Same zone / hotel on the way", "同一片區／原酒店順路去樞紐")) + '</option><option value="cross_zone" selected>' + S.esc(t("Cross-zone / cross-harbour / cross-bridge", "跨區／跨海／跨橋")) + '</option></select></div>' +
              '<div class="mlt-row2">' +
                '<div class="mlt-field"><label for="mlt-m01-bags">' + S.esc(t("Suitcases", "行李件數")) + '</label><input type="number" id="mlt-m01-bags" min="1" max="12" value="3"></div>' +
                '<div class="mlt-field"><label for="mlt-m01-pax">' + S.esc(t("Travelers", "同行人數")) + '</label><input type="number" id="mlt-m01-pax" min="1" max="12" value="4"></div>' +
              '</div>' +
              '<div class="mlt-field" id="mlt-m01-hkair-wrap"><label for="mlt-m01-hkair">' + S.esc(t("HK Departure Airline (ITCI check)", "香港離境航空（核對預辦登機）")) + '</label><select id="mlt-m01-hkair"><option value="cx">Cathay Pacific</option><option value="hx">HK Airlines</option><option value="qf">Qantas</option><option value="ci">China Airlines</option><option value="br">EVA Air</option><option value="sq">Singapore Airlines</option><option value="other" selected>' + S.esc(t("Other / LCC / Not flying", "其他航空／廉航／非搭機")) + '</option></select></div>' +
              '<div class="mlt-field" id="mlt-m01-mocnf-wrap" style="display:none;"><label for="mlt-m01-mocnf">' + S.esc(t("Macau Check 'N Fly Eligibility", "澳門 Check 'N Fly 資格")) + '</label><select id="mlt-m01-mocnf"><option value="none" selected>' + S.esc(t("Not eligible", "非合作酒店／航司")) + '</option><option value="galaxy">' + S.esc(t("Galaxy Macau (partner airlines)", "銀河度假村（合作航司）")) + '</option><option value="hie_cc">' + S.esc(t("Holiday Inn Express / Crowne Plaza", "假日／皇冠假日（合作航司）")) + '</option></select></div>' +
              '<div class="mlt-field"><label for="mlt-m01-store">' + S.esc(t("One-Way Storage / Charter Option", "單向寄放／包車方式")) + '</label><select id="mlt-m01-store"></select></div>' +
              '<label class="mlt-check"><input type="checkbox" id="mlt-m01-rest"><span>' + S.esc(t("Need bed rest or shower (elders / hot weather)", "需要床休或沖澡（長輩午休／天氣濕熱）")) + '</span></label>' +
              '<label class="mlt-check"><input type="checkbox" id="mlt-m01-thick" checked><span>' + S.esc(t("Any bag >29 cm thick or >30 kg (MTR oversize risk)", "有任一件厚 >29 cm 或逾 30 kg（港鐵超規風險）")) + '</span></label>' +
              '<label class="mlt-check"><input type="checkbox" id="mlt-m01-shuttle"><span>' + S.esc(t("Hotel runs free shuttle to departure hub", "原酒店有免費穿梭巴直達離境點")) + '</span></label>' +
              '<label class="mlt-check"><input type="checkbox" id="mlt-m01-cobble"><span>' + S.esc(t("Visiting cobblestone / steep streets", "下午要去石板路／斜坡／窄店")) + '</span></label>' +
              '<label class="mlt-check"><input type="checkbox" id="mlt-m01-edoc" checked><span>' + S.esc(t("All hold valid e-travel documents (ITCI rule)", "全員持有效電子證件（預辦登機必備）")) + '</span></label>' +
              '<details style="margin-top:10px;border-top:1px dashed var(--mlt-line);padding-top:8px;"><summary style="cursor:pointer;font-size:12.5px;font-weight:700;color:var(--mlt-gold);">' + S.esc(t("Adjust [Simulated] estimates & charter hours (4–14h)", "微調 [模擬] 估價與包車時數（4–14 小時）")) + '</summary>' +
                '<div class="mlt-row2" style="margin-top:8px;"><div class="mlt-field"><label for="mlt-m01-bmins">' + S.esc(t("Backtrack mins", "折返分鐘")) + '</label><input type="number" id="mlt-m01-bmins" min="10" max="180" value="55"></div><div class="mlt-field"><label for="mlt-m01-qmins">' + S.esc(t("Bell queue mins", "領件排隊分")) + '</label><input type="number" id="mlt-m01-qmins" min="0" max="60" value="15"></div></div>' +
                '<div class="mlt-row2"><div class="mlt-field"><label for="mlt-m01-btaxi">' + S.esc(t("Backtrack taxi", "折返車資")) + '</label><input type="number" id="mlt-m01-btaxi" min="0" max="2000" value="220"></div><div class="mlt-field"><label for="mlt-m01-dayuse">' + S.esc(t("Day-use room", "日間房參考價")) + '</label><input type="number" id="mlt-m01-dayuse" min="0" max="6000" value="700"></div></div>' +
                '<div class="mlt-row2"><div class="mlt-field"><label for="mlt-m01-bufh">' + S.esc(t("Arrival buffer (h)", "提前抵達(時)")) + '</label><input type="number" id="mlt-m01-bufh" min="0.5" max="4" step="0.5" value="2.5"></div><div class="mlt-field"><label for="mlt-m01-pkh">' + S.esc(t("Bag pickup time", "預計取箱時間")) + '</label><input type="time" id="mlt-m01-pkh" value="19:30"></div></div>' +
                '<div class="mlt-row2"><div class="mlt-field"><label for="mlt-m01-chhrs">' + S.esc(t("Charter hours (4–14)", "包車時數（4–14）")) + '</label><input type="number" id="mlt-m01-chhrs" min="4" max="14" value="6"></div><div class="mlt-field"><label for="mlt-m01-edrop">' + S.esc(t("One-way transfer", "跨區單程車資")) + '</label><input type="number" id="mlt-m01-edrop" min="0" max="1500" value="180"></div></div>' +
              '</details>' +
            '</div>' +
            '<div>' +
              '<div id="mlt-m01-verdict" class="mlt-verdict is-info" aria-live="polite"></div>' +
              '<div class="mlt-card"><h3>' + S.esc(t("2. Visual Route Comparison", "2. 一圖看懂三條路線差別")) + '</h3><div class="mlt-svg-wrap"><svg id="mlt-m01-svg" viewBox="0 0 700 272" width="100%" role="img" aria-label="' + S.esc(t("Comparison of one-way, hotel backtrack, and day-use room routes", "單向、折返與加買房休三條路線比較圖")) + '"></svg></div></div>' +
              '<div class="mlt-card"><h3>' + S.esc(t("3. Official Hard Cutoffs & Rules", "3. 容易踩到的官方硬限制")) + '</h3><div id="mlt-m01-alerts"></div></div>' +
              '<div class="mlt-card"><h3>' + S.esc(t("4. Side-by-Side Comparison", "4. 三方案並排比較表")) + '</h3><div class="mlt-table-wrap"><table class="mlt-table"><thead><tr><th>' + S.esc(t("Option", "方案")) + '</th><th class="mlt-num">' + S.esc(t("Est. Cash", "估計支出")) + '</th><th>' + S.esc(t("Effort", "體力／搬箱")) + '</th><th>' + S.esc(t("Upside", "主要優點")) + '</th></tr></thead><tbody id="mlt-m01-tbody"></tbody></table></div>' +
                '<textarea id="mlt-m01-share" class="mlt-share-box" style="margin-top:12px;" readonly></textarea>' +
                '<div class="mlt-cta-row mlt-no-print"><button type="button" class="mlt-btn mlt-btn-sm mlt-btn-primary" id="mlt-m01-copy">' + S.esc(t("Copy for Group Vote", "複製群組投票訊息")) + '</button><button type="button" class="mlt-btn mlt-btn-sm" id="mlt-m01-print">' + S.esc(t("Print / PDF", "列印／PDF")) + '</button><span id="mlt-m01-cstatus" class="mlt-status" style="margin:0;"></span></div>' +
              '</div>' +
              '<div class="mlt-cta-bar mlt-no-print"><div class="mlt-cta-bar-inner">' +
                '<div class="mlt-cta-bar-copy">' +
                  '<div class="mlt-cta-bar-eyebrow">' + S.esc(t("Hourly Charter Backup", "包車跟箱備案")) + '</div>' +
                  '<div class="mlt-cta-bar-headline">' + S.esc(t("Rather keep suitcases in the trunk while sightseeing after checkout?", "退房後不想拖著箱子折返？先查一個按小時包車報價")) + '</div>' +
                  '<p class="mlt-cta-bar-note">' + S.esc(t("Published hourly reference: HK$" + S.fact("charter.hourly.hk", 500) + "/hr in Hong Kong, HK$" + S.fact("charter.hourly.mo", 300) + "/hr in Macau (" + S.fact("charter.min-hours", 4) + "–" + S.fact("charter.max-hours", 14) + "h). Confirm exact hotel/hub pins via map dropdown on the booking page.", "參考時租：香港 HK$" + S.fact("charter.hourly.hk", 500) + "/小時、澳門 HK$" + S.fact("charter.hourly.mo", 300) + "/小時（" + S.fact("charter.min-hours", 4) + "–" + S.fact("charter.max-hours", 14) + " 小時）。到預訂頁請透過地圖下拉點選實際上下車點。")) + '</p>' +
                '</div>' +
                '<div class="mlt-cta-bar-actions" id="mlt-m01-cta-actions"></div>' +
              '</div></div>' +
            '</div>' +
          '</div>' +
          '<div id="ml-tool-debug-m01" class="mlt-debug mlt-hidden"><strong>Telemetry Debug · M01</strong><pre id="ml-tool-debug-pre-m01">[]</pre></div>' +
        '</div>';

      S.renderLangButtons(D.getElementById("mlt-m01-lang"), locale, function (next) {
        locale = next;
        buildShell();
        applyPreset(activePreset);
        renderOutput();
      });

      D.getElementById("mlt-m01-city").addEventListener("change", function () {
        hasInteracted = true;
        populateCitySelects(this.value);
        renderOutput();
      });
      var pBtns = host.querySelectorAll("[data-m01-preset]");
      for (var i = 0; i < pBtns.length; i++) {
        pBtns[i].addEventListener("click", function () {
          hasInteracted = true;
          applyPreset(this.getAttribute("data-m01-preset"));
          renderOutput();
        });
      }
      var allIn = host.querySelectorAll("input, select");
      for (var j = 0; j < allIn.length; j++) {
        if (allIn[j].id === "mlt-m01-city") continue;
        allIn[j].addEventListener("input", function () { hasInteracted = true; renderOutput(); });
        allIn[j].addEventListener("change", function () { hasInteracted = true; renderOutput(); });
      }
      D.getElementById("mlt-m01-copy").addEventListener("click", function () {
        var ta = D.getElementById("mlt-m01-share");
        S.copyText(ta.value, ta, function (ok) {
          var cs = D.getElementById("mlt-m01-cstatus");
          cs.className = ok ? "mlt-status" : "mlt-status is-warn";
          cs.textContent = ok ? t("Copied!", "已複製！") : t("Clipboard unavailable — select and copy above.", "無法自動複製，請手動複製上方文字。");
        });
      });
      D.getElementById("mlt-m01-print").addEventListener("click", function () {
        if (typeof W.print === "function") W.print();
      });
    }

    buildShell();
    applyPreset("hk_elder");
    renderOutput();
  }

  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();
})(window, document);
