/* Tool C04 — True Ticket Price After Landing: Red-Eye & Dawn Flight Calculator (Scoped)
   Uses canonical fare tier names, safe clipboard copy, reactive Mayline CTA bar (1–12 pax multi-car), EN/繁中/简中. */
(function (W, D) {
  "use strict";

  var S = W.MLToolShared;
  var ROOT_ID = "ml-tool-c04";
  var TOOL_ID = "C04";
  var CAMPAIGN = "redeye_true_cost";

  var PRESETS = [
    { id: "uo_trap", en: "Couple · HKG 01:15 (Trap)", zh: "情侶 · 港機場 01:15（紅眼陷阱）", v: { route: "hkg_kln", win: "late_miss", pax: 2, carrier: "uo_essential", lccFare: 620, fsFare: 1040, extraBags: 0, bagTiming: 310, gateBags: 1, seatFee: 45, mealFee: 85, trunkBags: 2, nightTransport: "taxi1", waitMode: "hotel_extra", hotelRate: 1100, waitPerPax: 280, dayBagFree: true } },
    { id: "fam_hki", en: "Family of 4 · HKG 01:30", zh: "4 人家庭 · 港機場 01:30", v: { route: "hkg_hki", win: "late_miss", pax: 4, carrier: "uo_ultralite", lccFare: 580, fsFare: 1080, extraBags: 2, bagTiming: 380, gateBags: 0, seatFee: 45, mealFee: 85, trunkBags: 4, nightTransport: "taxi2", waitMode: "hotel_extra", hotelRate: 1450, waitPerPax: 280, dayBagFree: true } },
    { id: "mfm_night", en: "Couple · MFM 00:40 Cotai", zh: "情侶 · 澳門機場 00:40 路氹", v: { route: "mfm_cotai", win: "late_miss", pax: 2, carrier: "airasia", lccFare: 540, fsFare: 920, extraBags: 2, bagTiming: 280, gateBags: 0, seatFee: 45, mealFee: 75, trunkBags: 2, nightTransport: "taxi1", waitMode: "hotel_extra", hotelRate: 1200, waitPerPax: 280, dayBagFree: true } },
    { id: "dawn_out", en: "Solo · HKG 06:30 Takeoff", zh: "單人 · 港機場 06:30 起飛", v: { route: "hkg_hki", win: "dawn_takeoff", pax: 1, carrier: "uo_lite", lccFare: 490, fsFare: 890, extraBags: 1, bagTiming: 310, gateBags: 0, seatFee: 45, mealFee: 80, trunkBags: 1, nightTransport: "taxi1", waitMode: "none", hotelRate: 1100, waitPerPax: 280, dayBagFree: true } },
    { id: "counter_win", en: "Counterexample · Solo 05:45", zh: "反例 · 單人輕裝 05:45 落地", v: { route: "hkg_kln", win: "early_open", pax: 1, carrier: "scoot", lccFare: 460, fsFare: 1260, extraBags: 0, bagTiming: 280, gateBags: 0, seatFee: 0, mealFee: 60, trunkBags: 0, nightTransport: "ae_ok", waitMode: "none", hotelRate: 1100, waitPerPax: 280, dayBagFree: true } }
  ];

  function hkUrbanMeter(km) {
    return S && typeof S.hkUrbanTaxiFare === "function" ? S.hkUrbanTaxiFare(km) : (km <= 2 ? 29 : (Math.ceil((km - 2) / 0.2) <= 35 ? 29 + Math.ceil((km - 2) / 0.2) * 2.1 : 102.5 + (Math.ceil((km - 2) / 0.2) - 35) * 1.4));
  }

  function moTaxiMeter(km) {
    if (km <= 1.6) return 29;
    return 21 + Math.ceil((km - 1.6) / 0.22) * 2 + 8;
  }

  function aeSingleGroup(station, pax) {
    var oct = station === "hki" ? 120 : 105;
    var grp = station === "hki" ? { 2: 170, 3: 230, 4: 280 } : { 2: 150, 3: 210, 4: 250 };
    var full4 = Math.floor(pax / 4), rem = pax % 4;
    var cost = full4 * grp[4] + (rem === 1 ? oct : (rem > 1 ? grp[rem] : 0));
    return { cost: cost, label: "AE Group/Octopus (" + pax + " pax)" };
  }

  function calcDayTransport(route, pax, trunkBags) {
    if (route === "hkg_kln") return aeSingleGroup("kln", pax);
    if (route === "hkg_hki") return aeSingleGroup("hki", pax);
    if (route === "hkg_mo") {
      var cabs = Math.max(1, Math.ceil(pax / 4), Math.ceil(trunkBags / 3));
      return { cost: hkUrbanMeter(4.5) * cabs + 65 * pax + moTaxiMeter(4.0) * cabs + trunkBags * 9, label: "Day HZMB ($65×" + pax + ") + " + cabs + " port cabs" };
    }
    return { cost: (route === "mfm_cotai" ? 6 : 12) * pax, label: "Macau LRT (" + pax + " pax)" };
  }

  function calcNightTransport(route, mode, pax, trunkBags) {
    if (mode === "ae_ok") return calcDayTransport(route, pax, trunkBags);
    if (mode === "nbus") {
      if (route === "hkg_kln") return { cost: 23.8 * pax, label: "Citybus N21 (HK$23.8×" + pax + ")" };
      if (route === "hkg_hki") return { cost: 32.1 * pax, label: "Citybus N11 (HK$32.1×" + pax + ")" };
      if (route === "hkg_mo") {
        var nc = Math.max(1, Math.ceil(pax / 4));
        return { cost: Math.round(hkUrbanMeter(4.5)) * nc + 70 * pax + 6 * pax, label: "HZMB night ($70×" + pax + ") + N2 + port cab" };
      }
      return { cost: 6 * pax, label: "Macau night bus N2 (MOP 6×" + pax + ")" };
    }
    var cabs = Math.max(mode === "taxi2" ? 2 : 1, Math.ceil(pax / 4));
    if (route === "hkg_kln") return { cost: hkUrbanMeter(33) * cabs + trunkBags * 6, label: cabs + " HK red taxi (~33 km) + bags" };
    if (route === "hkg_hki") return { cost: hkUrbanMeter(38) * cabs + 50 * cabs + trunkBags * 6, label: cabs + " HK red taxi (~38 km) + WHC toll + bags" };
    if (route === "hkg_mo") return { cost: hkUrbanMeter(4.5) * cabs + 70 * pax + moTaxiMeter(4.0) * cabs + trunkBags * 9, label: cabs + " port cabs + HZMB night ($70×" + pax + ")" };
    if (route === "mfm_cotai") return { cost: moTaxiMeter(3.5) * cabs + trunkBags * 3, label: cabs + " MO taxi (~3.5 km + MOP 8 AP) + bags" };
    return { cost: moTaxiMeter(9.0) * cabs + trunkBags * 3, label: cabs + " MO taxi (~9 km + MOP 8 AP) + bags" };
  }

  function routeBookPair(route, locale) {
    var map = {
      hkg_kln: ["Hong Kong International Airport", "Tsim Sha Tsui, Hong Kong", "香港國際機場", "香港尖沙咀"],
      hkg_hki: ["Hong Kong International Airport", "Central, Hong Kong", "香港國際機場", "香港中環"],
      hkg_mo: ["Hong Kong International Airport", "Macau", "香港國際機場", "澳門"],
      mfm_cotai: ["Macau International Airport", "Cotai, Macau", "澳門國際機場", "澳門路氹"],
      mfm_pen: ["Macau International Airport", "Macau Peninsula", "澳門國際機場", "澳門半島"]
    }[route] || ["Hong Kong International Airport", "Hong Kong", "香港國際機場", "香港"];
    return {
      from: S.tx(locale, map[0], map[2]),
      to: S.tx(locale, map[1], map[3])
    };
  }

  function mount() {
    var host = D.getElementById(ROOT_ID);
    if (!host || !S) return;

    var locale = S.detectLocale(host);
    var activePreset = "uo_trap";
    var hasInteracted = false;

    function t(enStr, zhHkStr) { return S.tx(locale, enStr, zhHkStr); }

    function readState() {
      return {
        route: D.getElementById("mlt-c04-route").value,
        win: D.getElementById("mlt-c04-win").value,
        pax: Math.max(1, Math.min(12, parseInt(D.getElementById("mlt-c04-pax").value, 10) || 1)),
        carrier: D.getElementById("mlt-c04-carrier").value,
        lccFare: Math.max(0, Number(D.getElementById("mlt-c04-lcc").value) || 0),
        fsFare: Math.max(0, Number(D.getElementById("mlt-c04-fs").value) || 0),
        extraBags: Math.max(0, parseInt(D.getElementById("mlt-c04-ebags").value, 10) || 0),
        bagTiming: Number(D.getElementById("mlt-c04-btiming").value) || 0,
        gateBags: Math.max(0, parseInt(D.getElementById("mlt-c04-gbags").value, 10) || 0),
        seatFee: Number(D.getElementById("mlt-c04-seat").value) || 0,
        mealFee: Math.max(0, Number(D.getElementById("mlt-c04-meal").value) || 0),
        trunkBags: Math.max(0, parseInt(D.getElementById("mlt-c04-tbags").value, 10) || 0),
        nightTransport: D.getElementById("mlt-c04-ntrans").value,
        waitMode: D.getElementById("mlt-c04-wmode").value,
        hotelRate: Math.max(0, Number(D.getElementById("mlt-c04-hrate").value) || 0),
        waitPerPax: Math.max(0, Number(D.getElementById("mlt-c04-wpp").value) || 0),
        dayBagFree: !!D.getElementById("mlt-c04-dayfree").checked
      };
    }

    function applyPresetValues(v) {
      D.getElementById("mlt-c04-route").value = v.route;
      D.getElementById("mlt-c04-win").value = v.win;
      D.getElementById("mlt-c04-pax").value = String(v.pax);
      D.getElementById("mlt-c04-carrier").value = v.carrier;
      D.getElementById("mlt-c04-lcc").value = String(v.lccFare);
      D.getElementById("mlt-c04-fs").value = String(v.fsFare);
      D.getElementById("mlt-c04-ebags").value = String(v.extraBags);
      D.getElementById("mlt-c04-btiming").value = String(v.bagTiming);
      D.getElementById("mlt-c04-gbags").value = String(v.gateBags);
      D.getElementById("mlt-c04-seat").value = String(v.seatFee);
      D.getElementById("mlt-c04-meal").value = String(v.mealFee);
      D.getElementById("mlt-c04-tbags").value = String(v.trunkBags);
      D.getElementById("mlt-c04-ntrans").value = v.nightTransport;
      D.getElementById("mlt-c04-wmode").value = v.waitMode;
      D.getElementById("mlt-c04-hrate").value = String(v.hotelRate);
      D.getElementById("mlt-c04-wpp").value = String(v.waitPerPax);
      D.getElementById("mlt-c04-dayfree").checked = !!v.dayBagFree;
    }

    function renderOutput() {
      var s = readState();
      var lccBase = s.lccFare * s.pax, fsBase = s.fsFare * s.pax;
      var bagCost = s.extraBags * s.bagTiming, gateCost = s.gateBags * 800;
      var seatCost = s.seatFee * s.pax, mealCost = s.mealFee * s.pax;
      var fsSeatExtra = s.dayBagFree ? 0 : 100 * s.pax;
      var nightTr = calcNightTransport(s.route, s.nightTransport, s.pax, s.trunkBags);
      var dayTr = calcDayTransport(s.route, s.pax, s.trunkBags);
      var waitCost = s.waitMode === "lounge" ? (s.waitPerPax * s.pax) : (s.waitMode === "hotel_extra" ? s.hotelRate : (s.waitMode === "hotel_two" ? s.hotelRate * 2 : 0));
      var lccTotal = lccBase + bagCost + gateCost + seatCost + mealCost + nightTr.cost + waitCost;
      var fsTotal = fsBase + fsSeatExtra + dayTr.cost;
      var delta = lccTotal - fsTotal;
      var headlineSaving = fsBase - lccBase;
      var sp = S.splitCars(s.pax, s.trunkBags);

      var vb = D.getElementById("mlt-c04-verdict");
      var vCode = delta > 25 ? "redeye_trap" : (delta < -25 ? "redeye_win" : "tie");
      vb.className = "mlt-verdict " + (delta > 25 ? "is-stop" : (delta < -25 ? "is-ok" : "is-warn"));
      var vTitle = delta > 25
        ? t("Red-eye costs " + S.fmtHkd(delta) + " MORE", "紅眼廉航其實多花 " + S.fmtHkd(delta))
        : (delta < -25 ? t("Red-eye genuinely saves " + S.fmtHkd(-delta), "紅眼航班確實省下 " + S.fmtHkd(-delta)) : t("Functional tie (within " + S.fmtHkd(Math.abs(delta)) + ")", "總花費幾乎打平（差 " + S.fmtHkd(Math.abs(delta)) + "）"));
      var vBody = delta > 25
        ? t("Screen fare looked " + S.fmtHkd(headlineSaving) + " cheaper, yet bags, seats, ground transport & wait costs push daytime full-service ahead by " + S.fmtHkd(delta) + ".", "票面看似便宜 " + S.fmtHkd(headlineSaving) + "，但加上行李、選位、深夜交通與等待／住宿成本後，日間傳統航空反而省 " + S.fmtHkd(delta) + "。")
        : t("After all after-landing costs, compare sleep fatigue and confirm check-in / cabin-bag limits before clicking Buy.", "計入落地後所有成本仍具優勢，購票前請先確認凌晨入住與手提行李重量上限。");
      vb.innerHTML = '<span class="mlt-verdict-pill">' + S.esc(delta > 25 ? t("RED-EYE TRAP", "紅眼陷阱") : (delta < -25 ? t("RED-EYE WINS", "紅眼真省錢") : t("TIE", "打平"))) + '</span><h3 class="mlt-verdict-title" style="border:0;padding:0;">' + S.esc(vTitle) + '</h3><p class="mlt-verdict-body">' + S.esc(vBody) + '</p>';

      var maxBar = Math.max(lccTotal, fsTotal, lccBase, 1);
      D.getElementById("mlt-c04-b1v").textContent = S.fmtHkd(lccBase);
      D.getElementById("mlt-c04-b2v").textContent = S.fmtHkd(lccTotal);
      D.getElementById("mlt-c04-b3v").textContent = S.fmtHkd(fsTotal);
      D.getElementById("mlt-c04-b1f").style.width = Math.max(5, Math.round((lccBase / maxBar) * 100)) + "%";
      D.getElementById("mlt-c04-b2f").style.width = Math.max(5, Math.round((lccTotal / maxBar) * 100)) + "%";
      D.getElementById("mlt-c04-b3f").style.width = Math.max(5, Math.round((fsTotal / maxBar) * 100)) + "%";

      var rows = [
        [t("Headline Ticket Fare [Sim.]", "票面機票參考 [模擬]"), S.fmtHkd(lccBase), S.fmtHkd(fsBase), ""],
        [t("Checked Bags + Gate Penalty", "加購寄艙＋閘口罰款"), S.fmtHkd(bagCost + gateCost), t("HK$0 (incl.)", "HK$0（已含）"), ""],
        [t("Seat Selection + Meal", "選位費＋機上餐飲"), S.fmtHkd(seatCost + mealCost), fsSeatExtra ? S.fmtHkd(fsSeatExtra) : "HK$0", ""],
        [t("Ground Transport", "落地地面交通"), S.fmtHkd(nightTr.cost), S.fmtHkd(dayTr.cost), ""],
        [t("Sleep / Early-Wait Cost", "過夜房費／早到等待"), S.fmtHkd(waitCost), "HK$0", ""],
        [t("TRUE ALL-IN TOTAL", "落地後真實總額"), S.fmtHkd(lccTotal), S.fmtHkd(fsTotal), "mlt-c04-total-row"]
      ];
      D.getElementById("mlt-c04-tbody").innerHTML = rows.map(function (r) {
        return '<tr class="' + r[3] + '"><td>' + S.esc(r[0]) + '</td><td class="mlt-num">' + S.esc(r[1]) + '</td><td class="mlt-num">' + S.esc(r[2]) + '</td></tr>';
      }).join("");

      var share = t(
        "[Tool:C04] Red-Eye True Cost (" + s.pax + " pax):\nScreen fare: " + S.fmtHkd(lccBase) + " red-eye vs " + S.fmtHkd(fsBase) + " daytime\nTRUE all-in total: " + S.fmtHkd(lccTotal) + " red-eye vs " + S.fmtHkd(fsTotal) + " daytime (" + vTitle + ")",
        "[Tool:C04] 紅眼機票落地真實總價（" + s.pax + " 人）：\n票面價：" + S.fmtHkd(lccBase) + " vs 日間 " + S.fmtHkd(fsBase) + "\n落地真實總額：" + S.fmtHkd(lccTotal) + " vs 日間 " + S.fmtHkd(fsTotal) + "（" + vTitle + "）"
      );
      D.getElementById("mlt-c04-share").value = share;

      // Reactive CTA bar (follows route, pax, multi-car split!)
      var pair = routeBookPair(s.route, locale);
      var waTxt = t(
        "[Tool:C04] Red-eye arrival check: " + pair.from + " -> " + pair.to + " | " + s.pax + " pax | " + s.trunkBags + " trunk bags | " + sp.cars + " MPV(s)",
        "[Tool:C04] 紅眼接機備案：" + pair.from + " → " + pair.to + "｜" + s.pax + " 人｜" + s.trunkBags + " 件大箱｜需 " + sp.cars + " 架 MPV"
      );
      var ctaActions = "";
      if (sp.cars === 1) {
        var u1 = S.buildBookUrl({ locale: locale, toolId: TOOL_ID, campaign: CAMPAIGN, mode: "transfer", from: pair.from, to: pair.to, pax: s.pax });
        ctaActions += '<a class="mlt-btn mlt-btn-gold" data-c04-book="single" href="' + S.esc(u1) + '" rel="noopener">' + S.esc(t("Quote pickup (" + s.pax + " pax) →", "即時查接機價（" + s.pax + " 人）→")) + '</a>';
      } else if (sp.canSplit && sp.splits.length > 1) {
        var uC1 = S.buildBookUrl({ locale: locale, toolId: TOOL_ID, campaign: CAMPAIGN, mode: "transfer", from: pair.from, to: pair.to, pax: sp.splits[0] });
        var uC2 = S.buildBookUrl({ locale: locale, toolId: TOOL_ID, campaign: CAMPAIGN, mode: "transfer", from: pair.from, to: pair.to, pax: sp.splits[1] });
        ctaActions += '<a class="mlt-btn mlt-btn-gold" data-c04-book="car1" href="' + S.esc(uC1) + '" rel="noopener">' + S.esc(t("Quote Car 1 (" + sp.splits[0] + " pax) →", "查價 Car 1（" + sp.splits[0] + " 人）→")) + '</a>';
        ctaActions += '<a class="mlt-btn mlt-btn-gold-outline" data-c04-book="car2" href="' + S.esc(uC2) + '" rel="noopener">' + S.esc(t("Quote Car 2 (" + sp.splits[1] + " pax) →", "查價 Car 2（" + sp.splits[1] + " 人）→")) + '</a>';
      } else {
        ctaActions += '<span class="mlt-hint">' + S.esc(t("Luggage exceeds 1 MPV for a solo/small party — confirm large-trunk or extra luggage car via WhatsApp.", "行李超出單車上限且人數不足分車，請先透過 WhatsApp 確認大尾箱或行李車方案。")) + '</span>';
      }
      ctaActions += '<a class="mlt-btn mlt-btn-wa-dark" data-c04-wa="1" href="' + S.esc(S.buildWaUrl(waTxt)) + '" rel="noopener">' + S.esc(t("WhatsApp red-eye check", "WhatsApp 紅眼接機備案")) + '</a>';

      var ctaBox = D.getElementById("mlt-c04-cta-actions");
      ctaBox.innerHTML = ctaActions;
      var bl = ctaBox.querySelectorAll("[data-c04-book]");
      for (var bi = 0; bi < bl.length; bi++) {
        bl[bi].addEventListener("click", function () { S.emit(TOOL_ID, "ml_tool_cta_book", { mode: "transfer", verdict: vCode, pax: s.pax, cars: sp.cars }); });
      }
      var wl = ctaBox.querySelector("[data-c04-wa]");
      if (wl) wl.addEventListener("click", function () { S.emit(TOOL_ID, "ml_tool_cta_whatsapp", { verdict: vCode, pax: s.pax, cars: sp.cars }); });

      if (hasInteracted) S.emit(TOOL_ID, "ml_tool_interact", { verdict: vCode, route: s.route, pax: s.pax, cars: sp.cars });
    }

    function buildShell() {
      var pHtml = PRESETS.map(function (p) {
        return '<button type="button" class="mlt-preset-btn' + (p.id === activePreset ? " is-active" : "") + '" data-c04-preset="' + p.id + '">' + S.esc(t(p.en, p.zh)) + '</button>';
      }).join("");

      host.innerHTML =
        '<div class="mlt-shell">' +
          '<div class="mlt-header">' +
            '<div>' +
              '<div class="mlt-eyebrow">' + S.esc(t("Pre-Flight Reality Check · HKG & MFM · Tool C04", "買機票前實算 · 紅眼與清晨航班 · C04")) + '</div>' +
              '<h2 class="mlt-title">' + S.esc(t("True Ticket Price After Landing (Red-Eye & Dawn Trap Calculator)", "紅眼／清晨機票落地真實總價計算器")) + '</h2>' +
              '<p class="mlt-lead">' + S.esc(t("Add what the cheap ticket screen hides: checked bags, HK Express Essential overhead traps, missed 00:48 Airport Express / Macau LRT, taxis, and extra hotel nights.", "買紅眼廉航前，把行李費、閘口罰款、錯過 00:48 機場快綫／澳門輕軌、深夜的士與提早訂房一起算清。")) + '</p>' +
            '</div>' +
            '<div class="mlt-head-actions mlt-no-print"><div class="mlt-lang-switch mlt-hidden" id="mlt-c04-lang"></div></div>' +
          '</div>' +
          '<div class="mlt-presets mlt-no-print"><span class="mlt-preset-lbl">' + S.esc(t("Scenarios:", "快速情境：")) + '</span>' + pHtml + '</div>' +
          '<div class="mlt-grid">' +
            '<div class="mlt-card">' +
              '<h3>' + S.esc(t("1. Trip & Ticket Inputs (One-Way HKD)", "1. 航班與費用條件（單程港元）")) + '</h3>' +
              '<div class="mlt-field"><label for="mlt-c04-route">' + S.esc(t("Route & Destination", "機場與目的地")) + '</label>' +
                '<select id="mlt-c04-route">' +
                  '<option value="hkg_kln">' + S.esc(t("HKG → Kowloon / TST", "香港機場 → 九龍／尖沙咀")) + '</option>' +
                  '<option value="hkg_hki">' + S.esc(t("HKG → HK Island / Central", "香港機場 → 香港島／中環")) + '</option>' +
                  '<option value="hkg_mo">' + S.esc(t("HKG → Macau via HZMB", "香港機場 → 澳門（經大橋）")) + '</option>' +
                  '<option value="mfm_cotai">' + S.esc(t("MFM → Cotai / Taipa", "澳門機場 → 路氹／氹仔")) + '</option>' +
                  '<option value="mfm_pen">' + S.esc(t("MFM → Macau Peninsula", "澳門機場 → 澳門半島")) + '</option>' +
                '</select></div>' +
              '<div class="mlt-row2">' +
                '<div class="mlt-field"><label for="mlt-c04-win">' + S.esc(t("Time Window", "起降時段")) + '</label><select id="mlt-c04-win"><option value="late_miss">' + S.esc(t("00:26–02:30 (misses last rail)", "00:26–02:30（錯過尾班鐵路）")) + '</option><option value="late_gamble">' + S.esc(t("23:00–00:25 (tight rail)", "23:00–00:25（搶尾班）")) + '</option><option value="dawn_takeoff">' + S.esc(t("06:00–07:30 takeoff", "06:00–07:30 清晨起飛")) + '</option><option value="early_open">' + S.esc(t("05:30–06:30 landing", "05:30–06:30 早班落地")) + '</option></select></div>' +
                '<div class="mlt-field"><label for="mlt-c04-pax">' + S.esc(t("Travelers (1–12)", "人數（1–12）")) + '</label><input type="number" id="mlt-c04-pax" min="1" max="12" value="2"></div>' +
              '</div>' +
              '<div class="mlt-field"><label for="mlt-c04-carrier">' + S.esc(t("LCC Carrier Profile", "廉航行李規則")) + '</label>' +
                '<select id="mlt-c04-carrier">' +
                  '<option value="uo_essential">HK Express Essential (20kg checked, NO overhead)</option>' +
                  '<option value="uo_ultralite">HK Express Ultra Lite (under-seat 7kg only)</option>' +
                  '<option value="uo_lite">HK Express Lite (7kg combined)</option>' +
                  '<option value="airasia">AirAsia (7kg combined)</option>' +
                  '<option value="scoot">Scoot Economy (10kg combined)</option>' +
                '</select></div>' +
              '<div class="mlt-row2">' +
                '<div class="mlt-field"><label for="mlt-c04-lcc">' + S.esc(t("Red-Eye Fare / pax (HK$)", "紅眼票價／人（HK$）")) + '</label><input type="number" id="mlt-c04-lcc" min="0" max="20000" step="10" value="620"></div>' +
                '<div class="mlt-field"><label for="mlt-c04-fs">' + S.esc(t("Daytime FS Fare / pax (HK$)", "日間傳統票價／人（HK$）")) + '</label><input type="number" id="mlt-c04-fs" min="0" max="20000" step="10" value="1040"></div>' +
              '</div>' +
              '<div class="mlt-row2">' +
                '<div class="mlt-field"><label for="mlt-c04-ebags">' + S.esc(t("Extra 20kg Bags", "加購 20kg 行李數")) + '</label><input type="number" id="mlt-c04-ebags" min="0" max="12" value="0"></div>' +
                '<div class="mlt-field"><label for="mlt-c04-btiming">' + S.esc(t("Bag Price (HK$/bag)", "加購單價（HK$）")) + '</label><select id="mlt-c04-btiming"><option value="310">HK$310 (initial)</option><option value="380">HK$380 (manage)</option><option value="460">HK$460 (online CI)</option><option value="600">HK$600 (counter)</option><option value="280">HK$280 (other LCC)</option></select></div>' +
              '</div>' +
              '<div class="mlt-row2">' +
                '<div class="mlt-field"><label for="mlt-c04-gbags">' + S.esc(t("Gate Penalty Bags ($800)", "閘口罰款件數（$800）")) + '</label><input type="number" id="mlt-c04-gbags" min="0" max="6" value="1"></div>' +
                '<div class="mlt-field"><label for="mlt-c04-seat">' + S.esc(t("Seat / pax (HK$)", "選位費／人")) + '</label><select id="mlt-c04-seat"><option value="0">HK$0</option><option value="45">HK$45</option><option value="95">HK$95</option><option value="215">HK$215</option></select></div>' +
              '</div>' +
              '<div class="mlt-row2">' +
                '<div class="mlt-field"><label for="mlt-c04-meal">' + S.esc(t("Meal / pax (HK$)", "餐飲／人")) + '</label><input type="number" id="mlt-c04-meal" min="0" max="500" value="85"></div>' +
                '<div class="mlt-field"><label for="mlt-c04-tbags">' + S.esc(t("Trunk Suitcases", "大件行李數")) + '</label><input type="number" id="mlt-c04-tbags" min="0" max="12" value="2"></div>' +
              '</div>' +
              '<div class="mlt-row2">' +
                '<div class="mlt-field"><label for="mlt-c04-ntrans">' + S.esc(t("Night Ground Mode", "深夜交通方式")) + '</label><select id="mlt-c04-ntrans"><option value="taxi1">' + S.esc(t("Metered Taxi (auto-scales)", "跳錶的士（依人數計車）")) + '</option><option value="taxi2">' + S.esc(t("2+ Metered Taxis", "2 架以上的士")) + '</option><option value="nbus">' + S.esc(t("Night Bus (N21/N11/N2)", "通宵巴士")) + '</option><option value="ae_ok">' + S.esc(t("Caught First/Last Rail", "趕上首／尾班鐵路")) + '</option></select></div>' +
                '<div class="mlt-field"><label for="mlt-c04-wmode">' + S.esc(t("Sleep / Wait Cost", "過夜／早到等待")) + '</label><select id="mlt-c04-wmode"><option value="none">' + S.esc(t("HK$0 (home / free drop)", "HK$0（回家／免費寄箱）")) + '</option><option value="lounge">' + S.esc(t("Lounge / coffee wait", "貴賓室／咖啡店等待")) + '</option><option value="hotel_extra">' + S.esc(t("Extra hotel night (1 rm)", "多訂一晚酒店（1 房）")) + '</option><option value="hotel_two">' + S.esc(t("Extra hotel night (2 rms)", "多訂一晚酒店（2 房）")) + '</option></select></div>' +
              '</div>' +
              '<div class="mlt-row2">' +
                '<div class="mlt-field"><label for="mlt-c04-hrate">' + S.esc(t("Extra Night Rate (HK$)", "加訂房價（HK$）")) + '</label><input type="number" id="mlt-c04-hrate" min="0" max="10000" step="50" value="1100"></div>' +
                '<div class="mlt-field"><label for="mlt-c04-wpp">' + S.esc(t("Wait / Lounge / pax", "等待消費／人")) + '</label><input type="number" id="mlt-c04-wpp" min="0" max="2000" step="10" value="280"></div>' +
              '</div>' +
              '<label class="mlt-check"><input type="checkbox" id="mlt-c04-dayfree" checked><span>' + S.esc(t("Daytime full-service includes 23 kg bag + meal + Airport Express Group Ticket", "日間傳統航空含 23kg 託運＋餐點＋機場快綫團體票")) + '</span></label>' +
            '</div>' +
            '<div>' +
              '<div id="mlt-c04-verdict" class="mlt-verdict is-stop" aria-live="polite"></div>' +
              '<div class="mlt-card">' +
                '<h3>' + S.esc(t("2. Side-by-Side Receipt (HKD)", "2. 落地後真實帳單對比（HKD）")) + '</h3>' +
                '<div class="mlt-c04-bars">' +
                  '<div><div class="mlt-c04-bar-head"><span>' + S.esc(t("Headline Red-Eye Fare", "紅眼票面價")) + '</span><span id="mlt-c04-b1v">—</span></div><div class="mlt-c04-track"><div id="mlt-c04-b1f" class="mlt-c04-fill is-slate"></div></div></div>' +
                  '<div><div class="mlt-c04-bar-head"><span>' + S.esc(t("TRUE Red-Eye Total", "紅眼落地真實總額")) + '</span><span id="mlt-c04-b2v">—</span></div><div class="mlt-c04-track"><div id="mlt-c04-b2f" class="mlt-c04-fill is-red"></div></div></div>' +
                  '<div><div class="mlt-c04-bar-head"><span>' + S.esc(t("TRUE Daytime Full-Service Total", "日間傳統航空真實總額")) + '</span><span id="mlt-c04-b3v">—</span></div><div class="mlt-c04-track"><div id="mlt-c04-b3f" class="mlt-c04-fill is-green"></div></div></div>' +
                '</div>' +
                '<div class="mlt-table-wrap"><table class="mlt-table"><thead><tr><th>' + S.esc(t("Line Item", "項目")) + '</th><th class="mlt-num">' + S.esc(t("Red-Eye", "紅眼廉航")) + '</th><th class="mlt-num">' + S.esc(t("Daytime FS", "日間傳統")) + '</th></tr></thead><tbody id="mlt-c04-tbody"></tbody></table></div>' +
                '<textarea id="mlt-c04-share" class="mlt-share-box" style="margin-top:12px;" readonly></textarea>' +
                '<div class="mlt-cta-row mlt-no-print"><button type="button" class="mlt-btn mlt-btn-sm mlt-btn-primary" id="mlt-c04-copy">' + S.esc(t("Copy Summary", "複製摘要")) + '</button><span id="mlt-c04-cstatus" class="mlt-status" style="margin:0;"></span></div>' +
              '</div>' +
              '<div class="mlt-cta-bar mlt-no-print"><div class="mlt-cta-bar-inner">' +
                '<div class="mlt-cta-bar-copy">' +
                  '<div class="mlt-cta-bar-eyebrow">' + S.esc(t("Red-Eye Landing Backup", "紅眼接機備案")) + '</div>' +
                  '<div class="mlt-cta-bar-headline">' + S.esc(t("Booking the 23:00–02:30 arrival? Compare a confirmed late-night pickup quote", "仍打算搭深夜航班？先查一個確定的接機報價備案")) + '</div>' +
                  '<p class="mlt-cta-bar-note">' + S.esc(t("Note: Executive Concierge and First Class include live flight-delay tracking; Standard Direct starts waiting at scheduled pickup. Confirm exact hotel via map dropdown on /en/book.", "提示：商務禮賓與頭等尊享含即時航班延誤追蹤；標準直達以預定上車時間起計。於預訂頁請透過地圖下拉點選具體酒店。")) + '</p>' +
                '</div>' +
                '<div class="mlt-cta-bar-actions" id="mlt-c04-cta-actions"></div>' +
              '</div></div>' +
            '</div>' +
          '</div>' +
          '<div id="ml-tool-debug-c04" class="mlt-debug mlt-hidden"><strong>Telemetry Debug · C04</strong><pre id="ml-tool-debug-pre-c04">[]</pre></div>' +
        '</div>';

      S.renderLangButtons(D.getElementById("mlt-c04-lang"), locale, function (next) {
        var cur = readState();
        locale = next;
        buildShell();
        applyPresetValues(cur);
        renderOutput();
      });

      var pBtns = host.querySelectorAll("[data-c04-preset]");
      for (var i = 0; i < pBtns.length; i++) {
        pBtns[i].addEventListener("click", function () {
          hasInteracted = true;
          var pid = this.getAttribute("data-c04-preset");
          var found = PRESETS.filter(function (x) { return x.id === pid; })[0];
          if (!found) return;
          activePreset = pid;
          for (var j = 0; j < pBtns.length; j++) pBtns[j].classList.toggle("is-active", pBtns[j] === this);
          applyPresetValues(found.v);
          renderOutput();
        });
      }

      var inputs = host.querySelectorAll("input, select");
      for (var k = 0; k < inputs.length; k++) {
        inputs[k].addEventListener("input", function () { hasInteracted = true; renderOutput(); });
        inputs[k].addEventListener("change", function () { hasInteracted = true; renderOutput(); });
      }

      D.getElementById("mlt-c04-copy").addEventListener("click", function () {
        var ta = D.getElementById("mlt-c04-share");
        S.copyText(ta.value, ta, function (ok) {
          var cs = D.getElementById("mlt-c04-cstatus");
          cs.className = ok ? "mlt-status" : "mlt-status is-warn";
          cs.textContent = ok ? t("Copied!", "已複製！") : t("Clipboard unavailable — select and copy above.", "無法自動複製，請手動選取上方文字。");
        });
      });
    }

    buildShell();
    applyPresetValues(PRESETS[0].v);
    renderOutput();
  }

  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();
})(window, document);
