/* Tool B01 — After Momentous: Where Should You Sleep Tonight? (Scoped)
   Uses compliant non-superlative labels, Macau DSAT 101/102, Airport Express HK Island HK$120 (child HK$60),
   multi-vehicle MPV scaling, reactive multi-car CTA bar, safe clipboard, and EN/繁中/简中. */
(function (W, D) {
  "use strict";

  var S = W.MLToolShared;
  var ROOT_ID = "ml-tool-b01";
  var TOOL_ID = "B01";
  var CAMPAIGN = "hkdl_after_momentous";

  var PRESETS = [
    {
      id: "toddler-macau",
      en: "Family w/ 3yo → Macau tomorrow",
      zh: "帶 3 歲幼童 → 明天去澳門",
      v: { adults: 2, kids: 2, bags: 3, showTime: "20:30", showLen: "20", dayType: "weekday", nextMorning: "macau", cityZone: "tst", hasToddler: true, hasStroller: true, parkValet: true, alreadyInCity: false, showPrivateCar: true, rateHkdl: 2800, rateTc: 1350, rateCity: 1450, rateMacau: 1650, rateCar: 2200 }
    },
    {
      id: "couple-macau",
      en: "Couple → Macau tomorrow (close call)",
      zh: "情侶 → 明天去澳門（接近打平）",
      v: { adults: 2, kids: 0, bags: 2, showTime: "20:30", showLen: "20", dayType: "weekday", nextMorning: "macau", cityZone: "tst", hasToddler: false, hasStroller: false, parkValet: true, alreadyInCity: false, showPrivateCar: true, rateHkdl: 2800, rateTc: 1350, rateCity: 1450, rateMacau: 1650, rateCar: 2200 }
    },
    {
      id: "early-flight",
      en: "Early HKG flight (before noon)",
      zh: "翌日上午香港機場早班機",
      v: { adults: 2, kids: 1, bags: 3, showTime: "21:00", showLen: "30", dayType: "weekend", nextMorning: "flight", cityZone: "tst", hasToddler: true, hasStroller: true, parkValet: true, alreadyInCity: false, showPrivateCar: false, rateHkdl: 3100, rateTc: 1450, rateCity: 1550, rateMacau: 1650, rateCar: 2200 }
    },
    {
      id: "same-base",
      en: "Already checked into TST hotel",
      zh: "已入住尖沙咀酒店（不換房）",
      v: { adults: 2, kids: 2, bags: 0, showTime: "20:30", showLen: "20", dayType: "weekend", nextMorning: "hkcity", cityZone: "tst", hasToddler: false, hasStroller: false, parkValet: false, alreadyInCity: true, showPrivateCar: false, rateHkdl: 2800, rateTc: 1350, rateCity: 1450, rateMacau: 1650, rateCar: 2200 }
    }
  ];

  function toMin(hhmm) {
    var parts = String(hhmm || "20:30").split(":");
    return (parseInt(parts[0], 10) || 0) * 60 + (parseInt(parts[1], 10) || 0);
  }

  function fmtTime(totalMin) {
    var r = Math.round(totalMin);
    var m = ((r % 1440) + 1440) % 1440;
    var h = Math.floor(m / 60);
    var mm = m % 60;
    return (h < 10 ? "0" : "") + h + ":" + (mm < 10 ? "0" : "") + mm + (r >= 1440 ? " (+1)" : "");
  }

  function hkRedTaxi(km) {
    return S && typeof S.hkUrbanTaxiFare === "function" ? S.hkUrbanTaxiFare(km) : (km <= 2 ? 29 : (Math.ceil((km - 2) / 0.2) <= 35 ? 29 + Math.ceil((km - 2) / 0.2) * 2.1 : 102.5 + (Math.ceil((km - 2) / 0.2) - 35) * 1.4));
  }

  function hkBlueTaxi(km) {
    if (km <= 2) return 24;
    var jumps = Math.ceil((km - 2) / 0.2);
    return jumps <= 90 ? (24 + jumps * 1.9) : (195 + (jumps - 90) * 1.6);
  }

  function moTaxiHkd(km, bags, atHzmbPort, cabs) {
    var n = Math.max(1, cabs || 1);
    var perCabMop = 21;
    if (km > 1.6) perCabMop += Math.ceil((km - 1.6) / 0.22) * 2;
    if (atHzmbPort) perCabMop += 8;
    return (perCabMop * n + bags * 3) * 0.97;
  }

  function mount() {
    var host = D.getElementById(ROOT_ID);
    if (!host || !S) return;

    var locale = S.detectLocale(host);
    var activePreset = "toddler-macau";
    var hasInteracted = false;

    function t(enStr, zhHkStr) { return S.tx(locale, enStr, zhHkStr); }

    function readState() {
      return {
        adults: Math.max(1, Math.min(10, parseInt(D.getElementById("mlt-b01-adults").value, 10) || 1)),
        kids: Math.max(0, Math.min(6, parseInt(D.getElementById("mlt-b01-kids").value, 10) || 0)),
        bags: Math.max(0, Math.min(12, parseInt(D.getElementById("mlt-b01-bags").value, 10) || 0)),
        showTime: D.getElementById("mlt-b01-showtime").value,
        showLen: parseInt(D.getElementById("mlt-b01-showlen").value, 10) || 20,
        dayType: D.getElementById("mlt-b01-daytype").value,
        nextMorning: D.getElementById("mlt-b01-next").value,
        cityZone: D.getElementById("mlt-b01-zone").value,
        hasToddler: !!D.getElementById("mlt-b01-toddler").checked,
        hasStroller: !!D.getElementById("mlt-b01-stroller").checked,
        parkValet: !!D.getElementById("mlt-b01-valet").checked,
        alreadyInCity: !!D.getElementById("mlt-b01-incity").checked,
        showPrivateCar: !!D.getElementById("mlt-b01-showcar").checked,
        rateHkdl: Math.max(0, Number(D.getElementById("mlt-b01-rhkdl").value) || 0),
        rateTc: Math.max(0, Number(D.getElementById("mlt-b01-rtc").value) || 0),
        rateCity: Math.max(0, Number(D.getElementById("mlt-b01-rcity").value) || 0),
        rateMacau: Math.max(0, Number(D.getElementById("mlt-b01-rmo").value) || 0),
        rateCar: Math.max(0, Number(D.getElementById("mlt-b01-rcar").value) || 0)
      };
    }

    function applyValues(v) {
      D.getElementById("mlt-b01-adults").value = String(v.adults);
      D.getElementById("mlt-b01-kids").value = String(v.kids);
      D.getElementById("mlt-b01-bags").value = String(v.bags);
      D.getElementById("mlt-b01-showtime").value = v.showTime;
      D.getElementById("mlt-b01-showlen").value = String(v.showLen);
      D.getElementById("mlt-b01-daytype").value = v.dayType;
      D.getElementById("mlt-b01-next").value = v.nextMorning;
      D.getElementById("mlt-b01-zone").value = v.cityZone;
      D.getElementById("mlt-b01-toddler").checked = !!v.hasToddler;
      D.getElementById("mlt-b01-stroller").checked = !!v.hasStroller;
      D.getElementById("mlt-b01-valet").checked = !!v.parkValet;
      D.getElementById("mlt-b01-incity").checked = !!v.alreadyInCity;
      D.getElementById("mlt-b01-showcar").checked = !!v.showPrivateCar;
      D.getElementById("mlt-b01-rhkdl").value = String(v.rateHkdl);
      D.getElementById("mlt-b01-rtc").value = String(v.rateTc);
      D.getElementById("mlt-b01-rcity").value = String(v.rateCity);
      D.getElementById("mlt-b01-rmo").value = String(v.rateMacau);
      D.getElementById("mlt-b01-rcar").value = String(v.rateCar);
    }

    function calc() {
      var s = readState();
      var pax = s.adults + s.kids;
      var showStart = toMin(s.showTime);
      var sp = S.splitCars(pax, s.bags);
      var carsNeeded = sp.cars;

      D.getElementById("mlt-b01-car-wrap").classList.toggle("mlt-hidden", !s.showPrivateCar);

      var exitCrowdMin = s.showLen + 15;
      var valetCost = s.parkValet ? s.bags * 150 : 0;
      var valetWait = (s.parkValet && s.bags > 0) ? 20 : 0;
      var ptiReadyMin = showStart + exitCrowdMin + valetWait;

      var luggageUnits = s.bags + (s.hasStroller ? 1 : 0);
      var taxisNeeded = Math.max(Math.ceil(pax / 4), luggageUnits > 0 ? Math.ceil(luggageUnits / 3) : 1);
      var hkLuggageFee = luggageUnits * 6;

      var b5Cutoff = s.dayType === "weekday" ? toMin("22:15") : toMin("22:05");
      var caughtB5Direct = ptiReadyMin <= b5Cutoff;

      // 1. Stay On-Site (HKDL Hotel)
      var hkdlBedMin = showStart + exitCrowdMin + (s.parkValet && s.bags > 0 ? 15 : 0) + 18;
      var hkdlMorningCost =
        s.nextMorning === "hkdl2" ? 0 :
        s.nextMorning === "flight" ? (hkBlueTaxi(14.5) * taxisNeeded + hkLuggageFee) :
        s.nextMorning === "macau" ? ((hkBlueTaxi(15) * taxisNeeded + hkLuggageFee) + (s.adults * 65 + s.kids * 33) + moTaxiHkd(11, s.bags, true, taxisNeeded)) :
        (hkRedTaxi(s.cityZone === "hki" ? 27 : 24) * taxisNeeded + hkLuggageFee + (s.cityZone === "hki" ? 50 * taxisNeeded : 0));
      var hkdlTotal = s.rateHkdl + valetCost + hkdlMorningCost;
      var hkdlMoves = s.bags > 0 ? (s.nextMorning === "hkdl2" ? 0 : 1) : 0;

      // 2. Tung Chung
      var tcCabFare = hkBlueTaxi(12.5) * taxisNeeded + hkLuggageFee;
      var tcBedMin = ptiReadyMin + 25 + 12;
      var tcMorningCost =
        s.nextMorning === "flight" ? (hkBlueTaxi(6) * taxisNeeded + hkLuggageFee) :
        s.nextMorning === "macau" ? ((hkBlueTaxi(7) * taxisNeeded + hkLuggageFee) + (s.adults * 65 + s.kids * 33) + moTaxiHkd(11, s.bags, true, taxisNeeded)) :
        s.nextMorning === "hkdl2" ? (hkBlueTaxi(12.5) * taxisNeeded + hkLuggageFee) :
        (s.adults * 23 + s.kids * 11.5);
      var tcTotal = s.rateTc + valetCost + tcCabFare + tcMorningCost;
      var tcMoves = s.bags > 0 ? (s.nextMorning === "hkdl2" ? 1 : 2) : 0;

      // 3. Return to HK City (Updated Airport Express HK Island HK$120 / child HK$60, Kowloon HK$105 / child HK$52.5)
      var cityIsHki = s.cityZone === "hki";
      var cityKm = cityIsHki ? 27 : 24;
      var cityToll = cityIsHki ? 50 * taxisNeeded : 0;
      var cityEveCab = hkRedTaxi(cityKm) * taxisNeeded + hkLuggageFee + cityToll;
      var cityEveMtr = s.adults * (cityIsHki ? 29.5 : 22.2) + s.kids * (cityIsHki ? 14.8 : 11.1);
      var useMtrCity = s.bags <= 1 && !s.hasStroller && !s.hasToddler && (cityEveMtr < cityEveCab * 0.4);
      var cityEveCost = useMtrCity ? cityEveMtr : cityEveCab;
      var cityEveMins = useMtrCity ? (cityIsHki ? 55 : 46) : (cityIsHki ? 52 : 42);
      var cityBedMin = ptiReadyMin + cityEveMins + (s.alreadyInCity ? 6 : 14);
      var cityRoom = s.alreadyInCity ? 0 : s.rateCity;
      var aeMorningCost = cityIsHki ? (s.adults * 120 + s.kids * 60) : (s.adults * 105 + s.kids * 52.5);
      var cityMorningCost =
        s.nextMorning === "hkcity" ? 0 :
        s.nextMorning === "flight" ? aeMorningCost :
        s.nextMorning === "macau" ? ((hkRedTaxi(cityIsHki ? 35 : 32) * taxisNeeded + hkLuggageFee + (cityIsHki ? 50 * taxisNeeded : 0)) + (s.adults * 65 + s.kids * 33) + moTaxiHkd(11, s.bags, true, taxisNeeded)) :
        cityEveCab;
      var cityTotal = cityRoom + valetCost + cityEveCost + cityMorningCost;
      var cityMoves = s.bags > 0 ? (s.alreadyInCity ? (s.nextMorning === "hkcity" ? 0 : 1) : (s.nextMorning === "hkcity" ? 1 : 2)) : 0;

      // 4. Cross Straight to Macau Tonight (Public HZMB)
      var hzmbArrivePortMin = ptiReadyMin + (caughtB5Direct ? 40 : 28);
      var hkExitDoneMin = hzmbArrivePortMin + 25;
      var hitsMidnightRate = hkExitDoneMin >= 1440;
      var goldFare = (hitsMidnightRate ? 70 : 65) * s.adults + (hitsMidnightRate ? 35 : 33) * s.kids;
      var hkLegToPort = caughtB5Direct ? (s.adults * 6.1 + s.kids * 3.1) : (hkBlueTaxi(15) * taxisNeeded + hkLuggageFee);
      var busAndBridgeMin = (hitsMidnightRate ? 22 : 12) + 40;
      var macauImmDoneMin = hkExitDoneMin + busAndBridgeMin + 20;
      var missed102 = macauImmDoneMin >= 1440;
      var moLeg = moTaxiHkd(11, s.bags, true, taxisNeeded);
      var macauBedMin = macauImmDoneMin + 28;
      var macauPubMorning = s.nextMorning === "macau" ? 0 :
        (moTaxiHkd(11, s.bags, true, taxisNeeded) + (s.adults * 65 + s.kids * 33) + hkBlueTaxi(14) * taxisNeeded + hkLuggageFee);
      var macauPubTotal = s.rateMacau + valetCost + hkLegToPort + goldFare + moLeg + macauPubMorning;
      var macauPubMoves = s.bags > 0 ? 1 : 0;

      var options = [
        {
          id: "hkdl",
          name: t("Stay On-Site (HKDL Hotel)", "住迪士尼度假區酒店"),
          sub: s.nextMorning === "hkdl2" ? t("Zero commute + Early Entry lane", "零通勤＋翌晨優先入園") : t("Earliest bedtime after fireworks", "煙花散場後最早回房休息"),
          total: hkdlTotal,
          bedMin: hkdlBedMin,
          moves: hkdlMoves,
          room: s.rateHkdl,
          eve: 0,
          valet: valetCost,
          morn: hkdlMorningCost,
          flags: [
            { t: t("Free shuttle ~10 min", "免費穿梭巴約 10 分鐘"), c: "is-ok" }
          ].concat(s.nextMorning === "hkdl2" ? [{ t: t("Day-2 Early Entry perk", "次日優先入園禮遇"), c: "is-ok" }] : [])
           .concat(s.parkValet && s.bags > 0 ? [{ t: t("Valet queue ~15–20m", "寄存取箱排隊約 15–20 分鐘"), c: "is-warn" }] : [])
           .concat(s.rateHkdl >= s.rateTc * 1.8 ? [{ t: t("Higher room rate", "房價較高"), c: "is-warn" }] : []),
          score: hkdlTotal + (hkdlBedMin - 1320) * 3 + (s.hasToddler ? -550 : 0) + (s.nextMorning === "hkdl2" ? -900 : 0) + (hkdlMoves * 180)
        },
        {
          id: "tungchung",
          name: t("Hop to Tung Chung", "轉住東涌（大嶼山中轉）"),
          sub: t("Lantau middle base (near HKG & HZMB)", "近香港機場與港珠澳大橋口岸"),
          total: tcTotal,
          bedMin: tcBedMin,
          moves: tcMoves,
          room: s.rateTc,
          eve: tcCabFare,
          valet: valetCost,
          morn: tcMorningCost,
          flags: [
            { t: t("Lantau Link HK$0 toll", "青馬大橋免隧道／橋費"), c: "is-ok" }
          ].concat(s.nextMorning === "flight" ? [{ t: t("~10 min to HKG", "明早約 10 分鐘到機場"), c: "is-ok" }] : [])
           .concat(s.nextMorning === "macau" ? [{ t: t("~10 min to HZMB AM", "明早約 10 分鐘到口岸"), c: "is-ok" }] : [])
           .concat(taxisNeeded > 1 ? [{ t: t(taxisNeeded + " taxis needed", "需 " + taxisNeeded + " 架的士"), c: "is-warn" }] : []),
          score: tcTotal + (tcBedMin - 1320) * 3.5 + (s.nextMorning === "flight" ? -650 : 0) + (tcMoves * 180) + (s.hasToddler && tcBedMin > 1380 ? 300 : 0)
        },
        {
          id: "city",
          name: s.alreadyInCity
            ? t("Back to Same " + (cityIsHki ? "HK Island" : "TST") + " Hotel", "返回原住" + (cityIsHki ? "香港島" : "尖沙咀") + "酒店")
            : t("Return to " + (cityIsHki ? "HK Island" : "TST") + " Hotel", "折返入住" + (cityIsHki ? "香港島" : "尖沙咀") + "酒店"),
          sub: useMtrCity ? t("MTR via Sunny Bay", "港鐵經欣澳返市區") : t(taxisNeeded + " Red taxi(s)" + (cityIsHki ? " + tunnel toll" : ""), taxisNeeded + " 架市區的士" + (cityIsHki ? "＋過海隧道費" : "")),
          total: cityTotal,
          bedMin: cityBedMin,
          moves: cityMoves,
          room: cityRoom,
          eve: cityEveCost,
          valet: valetCost,
          morn: cityMorningCost,
          flags: []
            .concat(s.alreadyInCity ? [{ t: t("No extra hotel night", "免多訂一晚房"), c: "is-ok" }] : [])
            .concat(cityIsHki && !useMtrCity ? [{ t: t("Return toll est. HK$50/cab", "過海隧道費估 HK$50／車"), c: "is-warn" }] : [])
            .concat(cityBedMin >= 1380 && s.hasToddler ? [{ t: t("Past toddler bedtime", "超幼童就寢時間"), c: "is-stop" }] : [])
            .concat(s.nextMorning === "macau" ? [{ t: t("Morning city→HZMB backtrack", "明早須市區折返大橋"), c: "is-warn" }] : []),
          score: cityTotal + (cityBedMin - 1320) * 4 + (cityMoves * 180) + (s.hasToddler && cityBedMin >= 1380 ? 600 : 0) + (s.alreadyInCity && s.nextMorning === "hkcity" ? -500 : 0)
        },
        {
          id: "macau-pub",
          name: t("Cross to Macau Tonight (Public)", "今晚搭公交直過澳門"),
          sub: (caughtB5Direct ? t("B5 bus", "城巴 B5") : t("Blue taxi", "大嶼山藍的")) + t(" → Golden Bus → Macau taxi", " → 金巴 → 澳門的士"),
          total: macauPubTotal,
          bedMin: macauBedMin,
          moves: macauPubMoves,
          room: s.rateMacau,
          eve: hkLegToPort + goldFare + moLeg,
          valet: valetCost,
          morn: macauPubMorning,
          flags: [
            caughtB5Direct ? { t: t("Catches B5 direct", "趕上 B5 直繞迪士尼"), c: "is-ok" } : { t: t("Missed B5 HKDL detour", "錯過 B5 繞經迪士尼班次"), c: "is-warn" }
          ].concat(hitsMidnightRate ? [{ t: t("00:00 HK$70 night fare", "凌晨金巴加至 HK$70"), c: "is-stop" }] : [])
           .concat(missed102 ? [{ t: t("Macau Bus 102 ended", "澳門 102 往路氹尾班已過"), c: "is-warn" }] : [])
           .concat(s.nextMorning === "macau" ? [{ t: t("Wake up in Cotai (saves HK night)", "直接睡路氹省香港一晚房"), c: "is-ok" }] : [{ t: t("Wrong side for tomorrow", "與明日行程反方向"), c: "is-stop" }])
           .concat(s.hasToddler ? [{ t: t("2 late border crossings", "深夜帶幼童過兩次關"), c: "is-stop" }] : []),
          score: macauPubTotal + (macauBedMin - 1320) * 5 + (s.hasToddler ? 1400 : 0) + (s.nextMorning !== "macau" ? 2800 : 0) + (macauPubMoves * 180) + (s.nextMorning === "macau" ? -s.rateCity * 0.15 : 0)
        }
      ];

      // Optional 5th card: Direct Private Car scaled by carsNeeded!
      if (s.showPrivateCar && s.rateCar > 0) {
        var scaledCarCost = s.rateCar * carsNeeded;
        var carBedMin = ptiReadyMin + 95 + 12;
        var carMorn = s.nextMorning === "macau" ? 0 : (1200 * carsNeeded);
        var carTotal = s.rateMacau + valetCost + scaledCarCost + carMorn;
        options.push({
          id: "macau-car",
          name: t("Cross to Macau Tonight (Direct MPV" + (carsNeeded > 1 ? " ×" + carsNeeded : "") + ")", "今晚專車直過澳門（" + carsNeeded + " 架 MPV）"),
          sub: t("Pre-booked MPV (" + carsNeeded + " car" + (carsNeeded > 1 ? "s" : "") + " × " + S.fmtHkd(s.rateCar) + ") [Sim.]", "預約跨境 MPV（" + carsNeeded + " 車 × " + S.fmtHkd(s.rateCar) + "）[模擬]"),
          total: carTotal,
          bedMin: carBedMin,
          moves: s.bags > 0 ? 1 : 0,
          room: s.rateMacau,
          eve: scaledCarCost,
          valet: valetCost,
          morn: carMorn,
          flags: [
            { t: t("Wake up in Cotai", "直達路氹酒店"), c: s.nextMorning === "macau" ? "is-ok" : "is-stop" },
            { t: t("Check border/visa rules", "核實簽證及過關規定"), c: "is-warn" }
          ].concat(carsNeeded > 1 ? [{ t: t("Needs " + carsNeeded + " MPVs (" + pax + " pax / " + s.bags + " bags)", "需拆 " + carsNeeded + " 架 MPV（" + pax + " 人／" + s.bags + " 大箱）"), c: "is-warn" }] : [])
           .concat(s.hasToddler && carBedMin >= 1395 ? [{ t: t("Arrives ~23:15+", "抵房約 23:15 後"), c: "is-warn" }] : [{ t: t("No taxi queue / B5 sprint", "免搶尾班 B5 與的士隊"), c: "is-ok" }])
           .concat(s.nextMorning !== "macau" ? [{ t: t("Backtracks tomorrow", "明早須折返香港"), c: "is-stop" }] : []),
          score: carTotal + (carBedMin - 1320) * 3.8 + (s.hasToddler && carBedMin > 1400 ? 600 : 0) + (s.nextMorning !== "macau" ? 3000 : 0) + 180
        });
      }

      var ranked = options.slice().sort(function (a, b) { return a.score - b.score; });
      var win = ranked[0];
      var cityOpt = options.filter(function (o) { return o.id === "city"; })[0];

      var isCaution = win.bedMin >= 1395 && s.hasToddler;
      var vb = D.getElementById("mlt-b01-verdict");
      vb.className = "mlt-verdict " + (isCaution ? "is-warn" : "is-ok");
      var reason = t(
        "Estimated head-hits-pillow: " + fmtTime(win.bedMin) + " (" + win.moves + " luggage move" + (win.moves === 1 ? "" : "s") + "). ",
        "估計上床就寢時間：" + fmtTime(win.bedMin) + "（搬運行李 " + win.moves + " 次）。"
      );
      if (win.id === "tungchung") {
        reason += t("Avoids backtracking into " + (cityIsHki ? "HK Island" : "TST") + " (" + fmtTime(cityOpt.bedMin) + ") while staying far below an HKDL resort night.", "免折返市區（" + fmtTime(cityOpt.bedMin) + "），同時房價遠低於迪士尼度假區酒店。");
      } else if (win.id === "hkdl") {
        reason += t("Saves ~" + Math.max(15, Math.round(cityOpt.bedMin - win.bedMin)) + " min of late-night transit compared with returning to city.", "較折返市區省約 " + Math.max(15, Math.round(cityOpt.bedMin - win.bedMin)) + " 分鐘深夜奔波。");
      } else if (win.id === "city") {
        reason += s.alreadyInCity
          ? t("Keeping your already-booked city room avoids paying for a second room or repacking.", "已入住市區同一間房，直接回去免多付一晚房費與重整行李。")
          : t("City room savings outweigh transit time with no early border pinch tomorrow.", "市區房價優勢大於交通成本，且明早無趕口岸壓力。");
      } else if (win.id === "macau-pub") {
        reason += t("Replaces a Hong Kong hotel night with Cotai tonight and eliminates tomorrow's morning border trek.", "以澳門房替代香港房，直接省掉明早跨海過關。") ;
      } else {
        reason += t("At your entered MPV quote (" + carsNeeded + " vehicle" + (carsNeeded > 1 ? "s" : "") + "), crossing straight to Cotai replaces an HK night and skips B5/Golden Bus transfers (border times are never guaranteed).", "按你輸入的專車預算（" + carsNeeded + " 車），今晚直達澳門可省香港一晚房並免多次換車（過關時間視現場而定）。");
      }
      vb.innerHTML =
        '<span class="mlt-verdict-pill">' + S.esc(t("RECOMMENDED OVERNIGHT OPTION", "推薦過夜方案")) + '</span>' +
        '<h3 class="mlt-verdict-title" style="border:0;padding:0;">' + S.esc(win.name + " — " + S.fmtHkd(win.total) + t(" est.", " 估計")) + '</h3>' +
        '<p class="mlt-verdict-body">' + S.esc(reason) + '</p>';

      D.getElementById("mlt-b01-cards").innerHTML = options.map(function (o) {
        var isWin = o.id === win.id;
        var rankIdx = ranked.indexOf(o) + 1;
        var sleepDelta = Math.round(cityOpt.bedMin - o.bedMin);
        var sleepText = o.id === "city"
          ? t("Baseline", "基準")
          : (sleepDelta > 0 ? t("+" + sleepDelta + "m earlier", "早睡 " + sleepDelta + " 分鐘") : t(Math.abs(sleepDelta) + "m later", "晚睡 " + Math.abs(sleepDelta) + " 分鐘"));
        var cabCell = (o.id === "hkdl" || o.id === "macau-car") ? "0" : (o.id === "macau-pub" && caughtB5Direct ? "0 (B5)" : String(taxisNeeded));
        return (
          '<article class="mlt-b01-opt' + (isWin ? " is-picked" : "") + '">' +
            '<span class="mlt-b01-rank">' + S.esc(isWin ? t("Top Match", "首選匹配") : "#" + rankIdx) + '</span>' +
            '<h4>' + S.esc(o.name) + '</h4>' +
            '<div class="mlt-b01-sub">' + S.esc(o.sub) + '</div>' +
            '<div class="mlt-b01-cost">' + S.esc(S.fmtHkd(o.total)) + '</div>' +
            '<div class="mlt-b01-note">' + S.esc(t("Room + tonight + Valet + AM transit", "房費＋今晚交通＋寄存＋明早交通")) + '</div>' +
            '<div class="mlt-b01-metrics">' +
              '<div class="mlt-b01-metric"><span>' + S.esc(t("Head on pillow", "估計入睡")) + '</span><strong>' + S.esc(fmtTime(o.bedMin)) + '</strong></div>' +
              '<div class="mlt-b01-metric"><span>' + S.esc(t("vs. City sleep", "對比回市區")) + '</span><strong>' + S.esc(sleepText) + '</strong></div>' +
              '<div class="mlt-b01-metric"><span>' + S.esc(t("Bag moves", "搬箱次數")) + '</span><strong>' + o.moves + '</strong></div>' +
              '<div class="mlt-b01-metric"><span>' + S.esc(t("HK taxis", "需香港的士")) + '</span><strong>' + S.esc(cabCell) + '</strong></div>' +
            '</div>' +
            '<div class="mlt-b01-flags">' + o.flags.map(function (f) { return '<span class="mlt-b01-flag ' + f.c + '">' + S.esc(f.t) + '</span>'; }).join("") + '</div>' +
            '<div class="mlt-b01-break">' +
              '<div><span>' + S.esc(t("Hotel tonight [Sim.]", "今晚房費 [模擬]")) + '</span><strong>' + S.esc(S.fmtHkd(o.room)) + '</strong></div>' +
              (o.valet > 0 ? '<div><span>' + S.esc(t("HKDL Valet (" + s.bags + "×HK$150)", "樂園寄存（" + s.bags + "×$150）")) + '</span><strong>' + S.esc(S.fmtHkd(o.valet)) + '</strong></div>' : '') +
              '<div><span>' + S.esc(t("Tonight's transit", "今晚交通")) + '</span><strong>' + S.esc(S.fmtHkd(o.eve)) + '</strong></div>' +
              '<div><span>' + S.esc(t("Next-morning transit", "明早交通")) + '</span><strong>' + S.esc(S.fmtHkd(o.morn)) + '</strong></div>' +
            '</div>' +
          '</article>'
        );
      }).join("");

      // Alerts (using current Macau DSAT routes 101 & 102!)
      var alerts = [];
      if (caughtB5Direct) {
        alerts.push(t("Citybus B5 window is tight: PTI arrival ~" + fmtTime(ptiReadyMin) + " vs last B5 detour (~" + fmtTime(b5Cutoff) + "). If souvenir/valet lines run long, B5 skips Disneyland — take MTR 1 stop to Sunny Bay or grab a Blue taxi.", "城巴 B5 繞經迪士尼時段緊迫：抵巴士總站約 " + fmtTime(ptiReadyMin) + "（末班繞經約 " + fmtTime(b5Cutoff) + "）。若取箱排隊稍久即錯過，須搭港鐵 1 站往欣澳或改搭藍的。"));
      } else {
        alerts.push(t("You miss Citybus B5's evening Disneyland detour (ends ~" + (s.dayType === "weekday" ? "22:10 Mon–Fri" : "22:00 Sat–Sun/PH") + " ex-Sunny Bay). Take MTR to Sunny Bay first or a Blue taxi directly to HZMB.", "已過城巴 B5 晚間繞經迪士尼時段，散場後須搭港鐵往欣澳轉車或直接搭大嶼山藍的往口岸。"));
      }
      if (s.parkValet && s.bags > 0) {
        alerts.push(t("No overnight park storage: HKDL Luggage Valet (" + s.bags + "×HK$150 = " + S.fmtHkd(valetCost) + ") closes after park hours. Guests at HKDL resort hotels can confirm bell-desk drop directly.", "樂園行李寄存不設過夜（" + s.bags + "×HK$150 = " + S.fmtHkd(valetCost) + "），閉園後關閉；入住迪士尼酒店者請先向禮賓部確認免費寄放。"));
      }
      if (carsNeeded > 1) {
        alerts.push(t("Multi-vehicle requirement: " + pax + " pax + " + s.bags + " large suitcases require " + carsNeeded + " 7-seat MPVs (statutory max 6 pax & max 4×28\" bags per MPV) or " + taxisNeeded + " taxis.", "拆車提醒：" + pax + " 人＋" + s.bags + " 件大箱需 " + carsNeeded + " 架七座 MPV（每車限 6 人／大尾箱上限 4×28 吋箱）或 " + taxisNeeded + " 架的士。"));
      }
      alerts.push(t("Zero highway toll on Lantau Link: Tsing Ma Bridge has been HK$0 toll-free since 27 Dec 2020. Ask for a printed taxi meter receipt.", "青馬大橋免過橋費：由迪士尼往東涌或港珠澳口岸無橋費，乘的士請索取跳錶機印收據。"));
      if (hitsMidnightRate) {
        alerts.push(t("Midnight Golden Bus cliff (00:00–05:59): fare rises from HK$65→HK$70 (child HK$33→HK$35) and headway widens to 15–30 min.", "觸及 00:00 深夜金巴加價線：車資由 HK$65 升至 HK$70（小童 HK$33→HK$35），班距拉長至 15–30 分鐘。"));
      }
      if (missed102) {
        alerts.push(t("Macau DSAT Bus 102 to Cotai ends at midnight: past 00:00 only Route 101 runs 24h (to Macau Peninsula, not Cotai). Budget a Macau taxi (+MOP 8 port surcharge + MOP 3/boot bag).", "澳門往路氹的 102 巴士午夜收車：凌晨僅 101 往澳門半島通宵行駛，往路氹須改搭的士（＋MOP 8 口岸附加費＋MOP 3／件尾箱行李）。"));
      }
      D.getElementById("mlt-b01-alerts").innerHTML = alerts.map(function (a) { return '<li>' + S.esc(a) + '</li>'; }).join("");

      var lines = [
        t("[Tool:B01] HK Disneyland post-Momentous plan (" + s.adults + "A" + s.kids + "K, " + s.bags + " bags, show " + s.showTime + "):", "[Tool:B01] 迪士尼煙花散場過夜比對（" + s.adults + "大" + s.kids + "小，" + s.bags + "大箱，煙花 " + s.showTime + "）：")
      ].concat(ranked.map(function (o, idx) {
        return (idx + 1) + ". " + o.name + ": ~" + S.fmtHkd(o.total) + " | " + t("bed", "睡") + " " + fmtTime(o.bedMin) + " | " + o.moves + t(" bag moves", "次搬箱");
      }));
      D.getElementById("mlt-b01-share").value = lines.join("\n");

      // Reactive CTA bar
      var fromStr = t("Hong Kong Disneyland", "香港迪士尼樂園");
      var toStr = s.nextMorning === "macau"
        ? t("Macau", "澳門")
        : (s.nextMorning === "flight"
            ? t("Hong Kong International Airport", "香港國際機場")
            : (cityIsHki ? t("Central, Hong Kong", "香港中環") : t("Tsim Sha Tsui, Hong Kong", "香港尖沙咀")));
      var waTxt = t(
        "[Tool:B01] Post-Momentous exit quote: " + fromStr + " -> " + toStr + " | " + pax + " pax | " + s.bags + " suitcases" + (s.hasStroller ? " + stroller" : "") + " | " + carsNeeded + " MPV(s)",
        "[Tool:B01] 迪士尼煙花散場接送報價：" + fromStr + " → " + toStr + "｜" + pax + " 人｜" + s.bags + " 件大箱" + (s.hasStroller ? "＋嬰兒車" : "") + "｜需 " + carsNeeded + " 架 MPV"
      );
      var ctaHtml = "";
      if (carsNeeded === 1) {
        var u1 = S.buildBookUrl({ locale: locale, toolId: TOOL_ID, campaign: CAMPAIGN, mode: "transfer", from: fromStr, to: toStr, pax: pax });
        ctaHtml += '<a class="mlt-btn mlt-btn-gold" data-b01-book="single" href="' + S.esc(u1) + '" rel="noopener">' + S.esc(t("Quote post-show MPV (" + pax + " pax) →", "即時查散場專車價（" + pax + " 人）→")) + '</a>';
      } else if (sp.canSplit && sp.splits.length > 1) {
        var uC1 = S.buildBookUrl({ locale: locale, toolId: TOOL_ID, campaign: CAMPAIGN, mode: "transfer", from: fromStr, to: toStr, pax: sp.splits[0] });
        var uC2 = S.buildBookUrl({ locale: locale, toolId: TOOL_ID, campaign: CAMPAIGN, mode: "transfer", from: fromStr, to: toStr, pax: sp.splits[1] });
        ctaHtml += '<a class="mlt-btn mlt-btn-gold" data-b01-book="car1" href="' + S.esc(uC1) + '" rel="noopener">' + S.esc(t("Quote Car 1 (" + sp.splits[0] + " pax) →", "查價 Car 1（" + sp.splits[0] + " 人）→")) + '</a>';
        ctaHtml += '<a class="mlt-btn mlt-btn-gold-outline" data-b01-book="car2" href="' + S.esc(uC2) + '" rel="noopener">' + S.esc(t("Quote Car 2 (" + sp.splits[1] + " pax) →", "查價 Car 2（" + sp.splits[1] + " 人）→")) + '</a>';
      } else {
        ctaHtml += '<span class="mlt-hint">' + S.esc(t("Luggage exceeds 1 MPV for a solo/small party — confirm large-trunk or extra luggage car via WhatsApp.", "行李超出單車上限且人數不足分車，請先透過 WhatsApp 確認大尾箱或行李車方案。")) + '</span>';
      }
      ctaHtml += '<a class="mlt-btn mlt-btn-wa-dark" data-b01-wa="1" href="' + S.esc(S.buildWaUrl(waTxt)) + '" rel="noopener">' + S.esc(t("WhatsApp night-exit quote", "WhatsApp 查詢散場接送")) + '</a>';

      var ctaBox = D.getElementById("mlt-b01-cta-actions");
      ctaBox.innerHTML = ctaHtml;
      var bl = ctaBox.querySelectorAll("[data-b01-book]");
      for (var bi = 0; bi < bl.length; bi++) {
        bl[bi].addEventListener("click", function () { S.emit(TOOL_ID, "ml_tool_cta_book", { mode: "transfer", verdict: win.id, pax: pax, cars: carsNeeded }); });
      }
      var wl = ctaBox.querySelector("[data-b01-wa]");
      if (wl) wl.addEventListener("click", function () { S.emit(TOOL_ID, "ml_tool_cta_whatsapp", { verdict: win.id, pax: pax, cars: carsNeeded }); });

      if (hasInteracted) S.emit(TOOL_ID, "ml_tool_interact", { verdict: win.id, pax: pax, bags: s.bags, cars: carsNeeded, next: s.nextMorning });
    }

    function buildShell() {
      var pHtml = PRESETS.map(function (p) {
        return '<button type="button" class="mlt-preset-btn' + (p.id === activePreset ? " is-active" : "") + '" data-b01-preset="' + p.id + '">' + S.esc(t(p.en, p.zh)) + '</button>';
      }).join("");

      host.innerHTML =
        '<div class="mlt-shell">' +
          '<div class="mlt-header">' +
            '<div>' +
              '<div class="mlt-eyebrow">' + S.esc(t("Post-Fireworks Decision Tool · HK Disneyland · Tool B01", "迪士尼煙花散場決策 · 少訂一晚酒店計算器 · B01")) + '</div>' +
              '<h2 class="mlt-title">' + S.esc(t("After Momentous, Where Should You Sleep Tonight?", "看完迪士尼《星夢光影之旅》煙花後，今晚該睡哪裡？")) + '</h2>' +
              '<p class="mlt-lead">' + S.esc(t("Compare HKDL resort, Tung Chung, HK City, public HZMB bus, and direct Macau MPV — combining room rates, HK$150/bag park valet, B5 cutoff, midnight bridge rates, and actual pillow time.", "把房價、HK$150／件寄存取箱排隊、城巴 B5 末班繞經時段、凌晨金巴加價與真正入睡時間一次算清。")) + '</p>' +
            '</div>' +
            '<div class="mlt-head-actions mlt-no-print"><div class="mlt-lang-switch mlt-hidden" id="mlt-b01-lang"></div></div>' +
          '</div>' +
          '<div class="mlt-presets mlt-no-print"><span class="mlt-preset-lbl">' + S.esc(t("Scenarios:", "常見場景：")) + '</span>' + pHtml + '</div>' +
          '<div class="mlt-grid">' +
            '<div class="mlt-card">' +
              '<h3>' + S.esc(t("1. Tonight & Next Morning", "1. 今晚與明早行程")) + '</h3>' +
              '<div class="mlt-row2">' +
                '<div class="mlt-field"><label for="mlt-b01-adults">' + S.esc(t("Adults (12+)", "成人（12+）")) + '</label><input id="mlt-b01-adults" type="number" min="1" max="10" value="2"></div>' +
                '<div class="mlt-field"><label for="mlt-b01-kids">' + S.esc(t("Kids (<12)", "小童（<12）")) + '</label><input id="mlt-b01-kids" type="number" min="0" max="6" value="2"></div>' +
              '</div>' +
              '<div class="mlt-row2">' +
                '<div class="mlt-field"><label for="mlt-b01-bags">' + S.esc(t("Large Suitcases", "大件行李箱")) + '</label><input id="mlt-b01-bags" type="number" min="0" max="12" value="3"></div>' +
                '<div class="mlt-field"><label for="mlt-b01-showtime">' + S.esc(t("Fireworks Start", "煙花開場")) + '</label><select id="mlt-b01-showtime"><option value="20:00">20:00</option><option value="20:30" selected>20:30</option><option value="21:00">21:00</option><option value="21:30">21:30</option></select></div>' +
              '</div>' +
              '<div class="mlt-row2">' +
                '<div class="mlt-field"><label for="mlt-b01-showlen">' + S.esc(t("Show Length", "演出時長")) + '</label><select id="mlt-b01-showlen"><option value="20" selected>' + S.esc(t("Standard (~20m)", "常規（約 20 分）")) + '</option><option value="30">' + S.esc(t("Extended (~30m)", "加長版（約 30 分）")) + '</option></select></div>' +
                '<div class="mlt-field"><label for="mlt-b01-daytype">' + S.esc(t("Day of Week", "星期")) + '</label><select id="mlt-b01-daytype"><option value="weekday" selected>' + S.esc(t("Mon–Fri", "週一至五")) + '</option><option value="weekend">' + S.esc(t("Sat/Sun/PH", "週末／公眾假期")) + '</option></select></div>' +
              '</div>' +
              '<div class="mlt-field"><label for="mlt-b01-next">' + S.esc(t("Tomorrow Morning", "明天早上安排")) + '</label>' +
                '<select id="mlt-b01-next">' +
                  '<option value="macau" selected>' + S.esc(t("Go to Macau (Cotai hotel)", "前往澳門（路氹酒店）")) + '</option>' +
                  '<option value="flight">' + S.esc(t("Fly out of HKG before noon", "中午前香港機場起飛")) + '</option>' +
                  '<option value="hkdl2">' + S.esc(t("Day 2 at HK Disneyland", "第二天續玩迪士尼")) + '</option>' +
                  '<option value="hkcity">' + S.esc(t("Sightsee in HK City", "留香港市區遊玩")) + '</option>' +
                '</select></div>' +
              '<div class="mlt-field"><label for="mlt-b01-zone">' + S.esc(t("City Side (if returning)", "市區方向（如回市區）")) + '</label>' +
                '<select id="mlt-b01-zone"><option value="tst" selected>' + S.esc(t("Kowloon (TST / Mong Kok)", "九龍（尖沙咀／旺角）")) + '</option><option value="hki">' + S.esc(t("HK Island (Central / CWB)", "香港島（中環／銅鑼灣）")) + '</option></select></div>' +
              '<label class="mlt-check"><input id="mlt-b01-toddler" type="checkbox" checked><span>' + S.esc(t("Toddler under 5 (penalizes bedtime past 23:00)", "帶 5 歲以下幼童（對 23:00 後就寢加權扣分）")) + '</span></label>' +
              '<label class="mlt-check"><input id="mlt-b01-stroller" type="checkbox" checked><span>' + S.esc(t("Bringing a stroller (counts toward taxi boot)", "帶嬰兒車（計入的士尾箱容量）")) + '</span></label>' +
              '<label class="mlt-check"><input id="mlt-b01-valet" type="checkbox" checked><span>' + S.esc(t("Bags at HKDL Park Valet (HK$150/bag + exit queue)", "行李存樂園寄存（HK$150／件＋散場排隊）")) + '</span></label>' +
              '<label class="mlt-check"><input id="mlt-b01-incity" type="checkbox"><span>' + S.esc(t("Already checked into city hotel (no extra room)", "已入住市區酒店（免加訂房）")) + '</span></label>' +
              '<label class="mlt-check"><input id="mlt-b01-showcar" type="checkbox" checked><span>' + S.esc(t("Compare direct private cross-border MPV", "同場對比跨境七座 MPV 專車")) + '</span></label>' +
              '<hr class="mlt-b01-sep">' +
              '<h3>' + S.esc(t("Editable Rate Assumptions", "可調房價與專車假設")) + ' <span class="mlt-sim-badge">' + S.esc(t("Sim.", "模擬")) + '</span></h3>' +
              '<div class="mlt-row2">' +
                '<div class="mlt-field"><label for="mlt-b01-rhkdl">' + S.esc(t("HKDL Hotel (HK$)", "迪士尼酒店")) + '</label><input id="mlt-b01-rhkdl" type="number" min="0" step="50" value="2800"></div>' +
                '<div class="mlt-field"><label for="mlt-b01-rtc">' + S.esc(t("Tung Chung (HK$)", "東涌酒店")) + '</label><input id="mlt-b01-rtc" type="number" min="0" step="50" value="1350"></div>' +
              '</div>' +
              '<div class="mlt-row2">' +
                '<div class="mlt-field"><label for="mlt-b01-rcity">' + S.esc(t("HK City Hotel (HK$)", "香港市區酒店")) + '</label><input id="mlt-b01-rcity" type="number" min="0" step="50" value="1450"></div>' +
                '<div class="mlt-field"><label for="mlt-b01-rmo">' + S.esc(t("Macau Cotai (HK$)", "澳門路氹酒店")) + '</label><input id="mlt-b01-rmo" type="number" min="0" step="50" value="1650"></div>' +
              '</div>' +
              '<div class="mlt-field" id="mlt-b01-car-wrap" style="margin-bottom:0;"><label for="mlt-b01-rcar">' + S.esc(t("Direct MPV Quote / Car, HKDL→Cotai (HK$)", "每架專車參考價（迪士尼→路氹 HK$）")) + '</label><input id="mlt-b01-rcar" type="number" min="0" step="50" value="2200"><div class="mlt-hint">' + S.esc(t("Auto-multiplies when pax > 6 or large bags > 4.", "超過 6 人或 4 件大箱時自動按多車倍增。")) + '</div></div>' +
            '</div>' +
            '<div>' +
              '<div id="mlt-b01-verdict" class="mlt-verdict is-ok" aria-live="polite"></div>' +
              '<div class="mlt-b01-cards" id="mlt-b01-cards"></div>' +
              '<div class="mlt-card">' +
                '<h3>' + S.esc(t("Key Practical Traps Triggered", "觸發的散場實操提醒")) + '</h3>' +
                '<ul class="mlt-b01-alerts" id="mlt-b01-alerts"></ul>' +
                '<textarea id="mlt-b01-share" class="mlt-share-box" style="margin-top:10px;" readonly></textarea>' +
                '<div class="mlt-cta-row mlt-no-print"><button type="button" class="mlt-btn mlt-btn-sm mlt-btn-primary" id="mlt-b01-copy">' + S.esc(t("Copy Family WhatsApp Summary", "複製家庭群組摘要")) + '</button><span id="mlt-b01-cstatus" class="mlt-status" style="margin:0;"></span></div>' +
                '<div class="mlt-foot">' + S.esc(t("Official rules: HKDL Luggage Valet HK$150/item (park hours only); Citybus B5 HK$6.1 (evening detour ends ~22:10 wkdy / 22:00 wknd); HZMB Golden Bus HK$65 day / HK$70 night (00:00–05:59); Airport Express HK$120 HK Island / HK$105 Kowloon (child <12 half fare); Macau DSAT Bus 101 (24h Peninsula) / 102 (Cotai ends midnight) & taxi MOP 21 flag + MOP 8 HZMB surcharge. Hotel & car figures are editable placeholders.", "官方口徑：迪士尼寄存 HK$150／件（不設過夜）；城巴 B5 HK$6.1；港珠澳金巴日間 HK$65／深夜 HK$70；機場快綫香港站 HK$120／九龍站 HK$105（小童半價）；澳門 DSAT 101（24h 往半島）／102（往路氹午夜收車）及的士 MOP 21 起錶＋MOP 8 口岸費。房價與專車數值可自行修改。")) + '</div>' +
              '</div>' +
              '<div class="mlt-cta-bar mlt-no-print"><div class="mlt-cta-bar-inner">' +
                '<div class="mlt-cta-bar-copy">' +
                  '<div class="mlt-cta-bar-eyebrow">' + S.esc(t("Post-Momentous Exit Backup", "迪士尼散場專車備案")) + '</div>' +
                  '<div class="mlt-cta-bar-headline">' + S.esc(t("Skipping the extra HK hotel night? Price the direct Disney→Macau MPV", "想省一晚香港酒店、煙花後直接去澳門？即時查專車價")) + '</div>' +
                  '<p class="mlt-cta-bar-note">' + S.esc(S.rule18Copy(locale)) + '</p>' +
                '</div>' +
                '<div class="mlt-cta-bar-actions" id="mlt-b01-cta-actions"></div>' +
              '</div></div>' +
            '</div>' +
          '</div>' +
          '<div id="ml-tool-debug-b01" class="mlt-debug mlt-hidden"><strong>Telemetry Debug · B01</strong><pre id="ml-tool-debug-pre-b01">[]</pre></div>' +
        '</div>';

      S.renderLangButtons(D.getElementById("mlt-b01-lang"), locale, function (next) {
        var cur = readState();
        locale = next;
        buildShell();
        applyValues(cur);
        calc();
      });

      var pBtns = host.querySelectorAll("[data-b01-preset]");
      for (var i = 0; i < pBtns.length; i++) {
        pBtns[i].addEventListener("click", function () {
          hasInteracted = true;
          var pid = this.getAttribute("data-b01-preset");
          var found = PRESETS.filter(function (x) { return x.id === pid; })[0];
          if (!found) return;
          activePreset = pid;
          for (var j = 0; j < pBtns.length; j++) pBtns[j].classList.toggle("is-active", pBtns[j] === this);
          applyValues(found.v);
          calc();
        });
      }

      var inputs = host.querySelectorAll("input, select");
      for (var k = 0; k < inputs.length; k++) {
        inputs[k].addEventListener("input", function () { hasInteracted = true; calc(); });
        inputs[k].addEventListener("change", function () { hasInteracted = true; calc(); });
      }

      D.getElementById("mlt-b01-copy").addEventListener("click", function () {
        var ta = D.getElementById("mlt-b01-share");
        S.copyText(ta.value, ta, function (ok) {
          var cs = D.getElementById("mlt-b01-cstatus");
          cs.className = ok ? "mlt-status" : "mlt-status is-warn";
          cs.textContent = ok ? t("Copied!", "已複製！") : t("Clipboard unavailable — select and copy above.", "無法自動複製，請手動選取上方文字。");
        });
      });
    }

    buildShell();
    applyValues(PRESETS[0].v);
    calc();
  }

  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();
})(window, document);
