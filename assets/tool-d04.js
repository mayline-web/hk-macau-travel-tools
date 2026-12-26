/* Tool D04 — HK → Macau Bag-Lift Counter (Scoped)
   Uses accessible SVG aria-labels, Macau DSAT 102, Airport Express HK$120 adult/visitor-senior & HK$60 child (<12),
   multi-vehicle MPV scaling, safe clipboard + textarea, reactive multi-car CTA bar, EN/繁中/简中. */
(function (W, D) {
  "use strict";

  var S = W.MLToolShared;
  var ROOT_ID = "ml-tool-d04";
  var TOOL_ID = "D04";
  var CAMPAIGN = "hk_macau_bag_lifts";

  var PRESETS = [
    { id: "family4", en: "Family of 4 (Baseline)", zh: "4 人家庭（基準）", v: { start: "tst", dayType: "weekday", adults: 2, kids: 2, seniors: 0, bigQty: 2, bigKg: 20, smallQty: 2, smallKg: 8, packQty: 0, packKg: 6, passport: "exempt", macLast: "102", stroller: true, mtrStairs: false, kidTall: true, porter: false, customsPull: false } },
    { id: "backpack2", en: "2 Adults · Backpacks Only (Counterexample)", zh: "2 成人只背雙肩包（反例）", v: { start: "tst", dayType: "weekday", adults: 2, kids: 0, seniors: 0, bigQty: 0, bigKg: 20, smallQty: 0, smallKg: 8, packQty: 2, packKg: 6, passport: "exempt", macLast: "102", stroller: false, mtrStairs: false, kidTall: false, porter: false, customsPull: false } },
    { id: "multigenVisa", en: "Multi-Gen · Visa-Required Passport", zh: "三代同行 · 須辦簽證護照", v: { start: "tst", dayType: "weekday", adults: 2, kids: 1, seniors: 1, bigQty: 3, bigKg: 20, smallQty: 1, smallKg: 8, packQty: 0, packKg: 6, passport: "visa", macLast: "shuttle", stroller: true, mtrStairs: false, kidTall: false, porter: false, customsPull: false } },
    { id: "hkiaFamily", en: "HKIA Arrival → Cotai (4 pax)", zh: "香港機場落地 → 路氹（4 人）", v: { start: "hkia", dayType: "weekday", adults: 2, kids: 2, seniors: 0, bigQty: 2, bigKg: 20, smallQty: 2, smallKg: 8, packQty: 0, packKg: 6, passport: "exempt", macLast: "102", stroller: true, mtrStairs: false, kidTall: true, porter: false, customsPull: false } }
  ];

  function mount() {
    var host = D.getElementById(ROOT_ID);
    if (!host || !S) return;

    var locale = S.detectLocale(host);
    var activePreset = "family4";
    var activeTab = 0;
    var hasInteracted = false;

    function t(enStr, zhHkStr) { return S.tx(locale, enStr, zhHkStr); }

    function readState() {
      return {
        start: D.getElementById("mlt-d04-start").value,
        dayType: D.getElementById("mlt-d04-daytype").value,
        adults: Math.max(1, Math.min(10, parseInt(D.getElementById("mlt-d04-adults").value, 10) || 1)),
        kids: Math.max(0, Math.min(6, parseInt(D.getElementById("mlt-d04-kids").value, 10) || 0)),
        seniors: Math.max(0, Math.min(6, parseInt(D.getElementById("mlt-d04-seniors").value, 10) || 0)),
        bigQty: Math.max(0, Math.min(12, parseInt(D.getElementById("mlt-d04-bigqty").value, 10) || 0)),
        bigKg: Math.max(1, Math.min(35, parseInt(D.getElementById("mlt-d04-bigkg").value, 10) || 20)),
        smallQty: Math.max(0, Math.min(10, parseInt(D.getElementById("mlt-d04-smallqty").value, 10) || 0)),
        smallKg: Math.max(1, Math.min(20, parseInt(D.getElementById("mlt-d04-smallkg").value, 10) || 8)),
        packQty: Math.max(0, Math.min(10, parseInt(D.getElementById("mlt-d04-packqty").value, 10) || 0)),
        packKg: Math.max(1, Math.min(15, parseInt(D.getElementById("mlt-d04-packkg").value, 10) || 6)),
        passport: D.getElementById("mlt-d04-passport").value,
        macLast: D.getElementById("mlt-d04-maclast").value,
        stroller: !!D.getElementById("mlt-d04-stroller").checked,
        mtrStairs: !!D.getElementById("mlt-d04-mtrstairs").checked,
        kidTall: !!D.getElementById("mlt-d04-kidtall").checked,
        porter: !!D.getElementById("mlt-d04-porter").checked,
        customsPull: !!D.getElementById("mlt-d04-cpull").checked
      };
    }

    function applyValues(v) {
      D.getElementById("mlt-d04-start").value = v.start;
      D.getElementById("mlt-d04-daytype").value = v.dayType;
      D.getElementById("mlt-d04-adults").value = String(v.adults);
      D.getElementById("mlt-d04-kids").value = String(v.kids);
      D.getElementById("mlt-d04-seniors").value = String(v.seniors);
      D.getElementById("mlt-d04-bigqty").value = String(v.bigQty);
      D.getElementById("mlt-d04-bigkg").value = String(v.bigKg);
      D.getElementById("mlt-d04-smallqty").value = String(v.smallQty);
      D.getElementById("mlt-d04-smallkg").value = String(v.smallKg);
      D.getElementById("mlt-d04-packqty").value = String(v.packQty);
      D.getElementById("mlt-d04-packkg").value = String(v.packKg);
      D.getElementById("mlt-d04-passport").value = v.passport;
      D.getElementById("mlt-d04-maclast").value = v.macLast;
      D.getElementById("mlt-d04-stroller").checked = !!v.stroller;
      D.getElementById("mlt-d04-mtrstairs").checked = !!v.mtrStairs;
      D.getElementById("mlt-d04-kidtall").checked = !!v.kidTall;
      D.getElementById("mlt-d04-porter").checked = !!v.porter;
      D.getElementById("mlt-d04-cpull").checked = !!v.customsPull;
    }

    function computeRoutes(s) {
      var pax = s.adults + s.kids + s.seniors;
      var sp = S.splitCars(pax, s.bigQty);
      var carsNeeded = sp.cars;
      var rollerPieces = s.bigQty + s.smallQty + (s.stroller ? 1 : 0);
      var totalPieces = rollerPieces + s.packQty;
      var rollerKg = s.bigQty * s.bigKg + s.smallQty * s.smallKg + (s.stroller ? 7 : 0);
      var packKg = s.packQty * s.packKg;
      var allKg = rollerKg + packKg;
      var bigKgOnly = s.bigQty * s.bigKg;
      var carryPlusStrollerKg = s.smallQty * s.smallKg + (s.stroller ? 7 : 0);

      var hkTaxis = Math.max(1, Math.ceil(pax / 4), rollerPieces > 0 ? Math.ceil(rollerPieces / 3) : 1);
      var macTaxis = hkTaxis;

      var tallKids = s.kidTall ? Math.ceil(s.kids / 2) : 0;
      var shortKids = s.kids - tallKids;
      var goldenFare = (s.adults + tallKids) * 65 + (shortKids + s.seniors) * 33;
      var extraHzmbBags = Math.max(0, rollerPieces - pax);
      var hzmbBagRiskFee = extraHzmbBags * 33;

      var hkLocalLow = s.start === "hkia"
        ? Math.round(s.adults * 10 + (s.kids + s.seniors) * 5)
        : Math.round(s.adults * 26 + (s.kids + s.seniors) * 13);
      var hkLocalHigh = hkLocalLow + 15;
      var mac102 = s.macLast === "102" ? Math.round(pax * 6) : 0;

      // Option 1: Zero-Car Transit
      var opt1Nodes = [];
      if (s.start === "tst" && s.mtrStairs && rollerPieces > 0) {
        opt1Nodes.push({ label: t("MTR Stair Exit", "港鐵樓梯出口"), self: rollerPieces, selfKg: rollerKg, cond: 0, condKg: 0, assist: 0, assistKg: 0, note: t("Stair carry", "無電梯扛箱") });
      } else {
        opt1Nodes.push({ label: s.start === "hkia" ? t("HKIA Walkway", "香港機場步行") : t("MTR Lift", "港鐵升降機"), self: 0, selfKg: 0, cond: 0, condKg: 0, assist: 0, assistKg: 0, note: t("Step-free roll", "無障礙推行") });
      }
      opt1Nodes.push({ label: s.start === "hkia" ? t("B4 Bus ON+OFF", "B4 巴士上下") : t("B5 Bus ON+OFF", "B5 巴士上下"), self: rollerPieces * 2, selfKg: rollerKg * 2, cond: 0, condKg: 0, assist: 0, assistKg: 0, note: t("Lift onto rack", "搬上行李架") });
      opt1Nodes.push({ label: t("HZMB HK X-Ray", "大橋港方安檢"), self: totalPieces * 2, selfKg: allKg * 2, cond: 0, condKg: 0, assist: 0, assistKg: 0, note: t("Belt ON + OFF", "安檢帶上下") });
      opt1Nodes.push({ label: t("Golden Bus", "港珠澳金巴"), self: rollerPieces * 2, selfKg: rollerKg * 2, cond: 0, condKg: 0, assist: 0, assistKg: 0, note: t("Rack ON + OFF", "行李艙上下") });
      opt1Nodes.push({ label: t("Macau X-Ray", "澳門口岸安檢"), self: totalPieces * 2, selfKg: allKg * 2, cond: 0, condKg: 0, assist: 0, assistKg: 0, note: t("Hall belt ON+OFF", "入境安檢帶") });
      if (s.macLast === "102") {
        opt1Nodes.push({ label: t("Macau Bus 102", "澳門 102 巴士"), self: rollerPieces * 2, selfKg: rollerKg * 2, cond: 0, condKg: 0, assist: 0, assistKg: 0, note: t("Fold stroller", "須摺疊嬰兒車") });
      } else {
        opt1Nodes.push({ label: t("Resort Shuttle", "酒店發財車"), self: rollerPieces, selfKg: rollerKg, cond: 0, condKg: 0, assist: rollerPieces, assistKg: rollerKg, note: t("Coach bay load", "車廂底艙搬運") });
      }
      var opt1FareLow = hkLocalLow + goldenFare + mac102;
      var opt1FareHigh = hkLocalHigh + goldenFare + mac102 + hzmbBagRiskFee;

      // Option 2: Ferry + Shuttle (FIXED: Airport Express HK$120 adult/visitor-senior, HK$60 child <12)
      var tjAdult = s.dayType === "weekend" ? 212 : 194;
      var tjConc = tjAdult - 18;
      var ferryFare = s.adults * tjAdult + (s.kids + s.seniors) * tjConc;
      var ferryBagFee = 0;
      for (var bi = 0; bi < s.bigQty; bi++) {
        ferryBagFee += s.bigKg <= 20 ? 35 : (s.bigKg <= 30 ? 45 : 55);
      }
      var porterFee = s.porter ? s.bigQty * 30 : 0;
      var hkTaxiFerryLow = s.start === "hkia"
        ? ((s.adults + s.seniors) * 120 + s.kids * 60)
        : (hkTaxis * 105 + rollerPieces * 6);
      var hkTaxiFerryHigh = s.start === "hkia"
        ? (hkTaxiFerryLow + 60)
        : (hkTaxis * 130 + rollerPieces * 6);

      var opt2Nodes = [];
      if (s.start === "hkia") {
        opt2Nodes.push({ label: t("Airport Express", "機場快綫"), self: rollerPieces * 2, selfKg: rollerKg * 2, cond: 0, condKg: 0, assist: 0, assistKg: 0, note: t("HK$120 / $60 kid", "成人 $120／小童 $60") });
      } else {
        opt2Nodes.push({ label: t("HK Taxi Trunk", "香港的士尾箱"), self: 0, selfKg: 0, cond: 0, condKg: 0, assist: rollerPieces * 2, assistKg: rollerKg * 2, note: hkTaxis + t(" taxi(s)", " 架的士") });
      }
      opt2Nodes.push({ label: t("Ferry Check-In", "碼頭託運稱重"), self: s.porter ? 0 : s.bigQty, selfKg: s.porter ? 0 : bigKgOnly, cond: 0, condKg: 0, assist: s.porter ? s.bigQty : 0, assistKg: s.porter ? bigKgOnly : 0, note: s.bigQty ? t("28\" must check", "28吋須託運") : t("Skip counter", "免託運") });
      opt2Nodes.push({ label: t("Cabin & Claim", "船艙／提取帶"), self: (s.smallQty + (s.stroller ? 1 : 0)) * 2 + s.bigQty, selfKg: carryPlusStrollerKg * 2 + bigKgOnly, cond: 0, condKg: 0, assist: 0, assistKg: 0, note: t("Carry-on + claim", "登機箱＋行李帶") });
      opt2Nodes.push({ label: t("Macau Customs", "澳門碼頭海關"), self: 0, selfKg: 0, cond: totalPieces * 2, condKg: allKg * 2, assist: 0, assistKg: 0, note: t("If X-ray pulled", "若抽檢過機") });
      opt2Nodes.push({ label: t("Resort Shuttle", "酒店發財車"), self: rollerPieces, selfKg: rollerKg, cond: 0, condKg: 0, assist: rollerPieces, assistKg: rollerKg, note: t("Bay load/unload", "車底艙上下") });
      var opt2FareLow = hkTaxiFerryLow + ferryFare + ferryBagFee + porterFee;
      var opt2FareHigh = hkTaxiFerryHigh + ferryFare + ferryBagFee + porterFee;

      // Option 3: Split (HK Taxi + Golden Bus + Macau Taxi)
      var hkTaxiPortLow = s.start === "hkia" ? (hkTaxis * 50 + rollerPieces * 6) : (hkTaxis * 255 + rollerPieces * 6);
      var hkTaxiPortHigh = s.start === "hkia" ? (hkTaxis * 75 + rollerPieces * 6) : (hkTaxis * 310 + rollerPieces * 6);
      var macTaxiLow = macTaxis * 115 + macTaxis * 8 + rollerPieces * 3;
      var macTaxiHigh = macTaxis * 140 + macTaxis * 8 + rollerPieces * 3;
      var opt3Nodes = [
        { label: t("HK Taxi Trunk", "香港的士尾箱"), self: 0, selfKg: 0, cond: 0, condKg: 0, assist: rollerPieces * 2, assistKg: rollerKg * 2, note: hkTaxis + t(" cab(s) to port", " 車往口岸") },
        { label: t("HZMB HK X-Ray", "港方口岸安檢"), self: totalPieces * 2, selfKg: allKg * 2, cond: 0, condKg: 0, assist: 0, assistKg: 0, note: t("Belt ON + OFF", "安檢帶上下") },
        { label: t("Golden Bus", "港珠澳金巴"), self: rollerPieces * 2, selfKg: rollerKg * 2, cond: 0, condKg: 0, assist: 0, assistKg: 0, note: t("Skips MTR/B5", "省地鐵接駁") },
        { label: t("Macau X-Ray", "澳門口岸安檢"), self: totalPieces * 2, selfKg: allKg * 2, cond: 0, condKg: 0, assist: 0, assistKg: 0, note: t("Hall ON + OFF", "過關安檢") },
        { label: t("Macau Taxi", "澳門的士尾箱"), self: 0, selfKg: 0, cond: 0, condKg: 0, assist: rollerPieces * 2, assistKg: rollerKg * 2, note: macTaxis + t(" cab(s) + MOP 8", " 車＋MOP 8") }
      ];
      var opt3FareLow = hkTaxiPortLow + goldenFare + macTaxiLow;
      var opt3FareHigh = hkTaxiPortHigh + goldenFare + macTaxiHigh + hzmbBagRiskFee;

      // Option 4: Full MPV scaled by carsNeeded!
      var mpvLow = (s.start === "hkia" ? 1600 : 1900) * carsNeeded;
      var mpvHigh = (s.start === "hkia" ? 2500 : 2900) * carsNeeded;
      var needsHallExit = s.passport === "visa";
      var opt4Nodes = [
        { label: t("HK Curb Trunk", "香港上車裝箱"), self: 0, selfKg: 0, cond: 0, condKg: 0, assist: rollerPieces, assistKg: rollerKg, note: t("Driver loads", "司機協助裝車") },
        { label: t("HK Border", "香港出境口岸"), self: 0, selfKg: 0, cond: s.customsPull ? totalPieces * 2 : 0, condKg: s.customsPull ? allKg * 2 : 0, assist: 0, assistKg: 0, note: s.customsPull ? t("X-ray pull sim.", "模擬海關抽檢") : t("Standard lane", "隨車通道") },
        { label: t("Macau Entry", "澳門入境口岸"), self: 0, selfKg: 0, cond: (needsHallExit || s.customsPull) ? totalPieces * 2 : 0, condKg: (needsHallExit || s.customsPull) ? allKg * 2 : 0, assist: 0, assistKg: 0, note: needsHallExit ? t("Visa hall exit", "簽證須落車大堂") : t("Exempt in-car*", "免簽一般免落車*") },
        { label: t("Macau Curb", "澳門酒店卸箱"), self: 0, selfKg: 0, cond: 0, condKg: 0, assist: rollerPieces, assistKg: rollerKg, note: t("Driver unloads", "司機卸貨至大堂") }
      ];

      var routes = [
        { id: "opt1", short: t("1. Zero-Car Transit", "1. 純公共交通"), title: (s.start === "hkia" ? "B4" : "MTR + B5") + " + " + t("Golden Bus", "金巴") + " + " + (s.macLast === "102" ? t("Bus 102", "102 巴士") : t("Shuttle", "發財車")), fareLow: opt1FareLow, fareHigh: opt1FareHigh, nodes: opt1Nodes },
        { id: "opt2", short: t("2. Ferry + Shuttle", "2. 渡輪＋發財車"), title: (s.start === "hkia" ? t("Airport Express", "機場快綫") : t("HK Taxi", "香港的士")) + " + TurboJET + " + t("Shuttle", "發財車"), fareLow: opt2FareLow, fareHigh: opt2FareHigh, nodes: opt2Nodes },
        { id: "opt3", short: t("3. Split (1 Hard Leg)", "3. 分段兩頭的士"), title: t("HK Taxi + Golden Bus + Macau Taxi", "香港的士＋金巴＋澳門的士"), fareLow: opt3FareLow, fareHigh: opt3FareHigh, nodes: opt3Nodes },
        { id: "opt4", short: t("4. Direct MPV" + (carsNeeded > 1 ? " (×" + carsNeeded + ")" : ""), "4. 跨境專車" + (carsNeeded > 1 ? "（×" + carsNeeded + "）" : "")), title: t("Dual-Plate MPV (" + carsNeeded + " vehicle" + (carsNeeded > 1 ? "s" : "") + ")", "兩地牌七座 MPV（" + carsNeeded + " 架車）"), fareLow: mpvLow, fareHigh: mpvHigh, nodes: opt4Nodes }
      ].map(function (r) {
        function sum(k) { return r.nodes.reduce(function (a, nd) { return a + nd[k]; }, 0); }
        r.selfLifts = sum("self"); r.selfKg = sum("selfKg");
        r.condLifts = sum("cond"); r.condKg = sum("condKg");
        r.assistLifts = sum("assist"); r.assistKg = sum("assistKg");
        r.totalKg = r.selfKg + r.condKg + r.assistKg;
        r.totalLifts = r.selfLifts + r.condLifts + r.assistLifts;
        return r;
      });

      var flags = [];
      if (s.start === "tst" && rollerPieces > pax) {
        flags.push(t("MTR luggage check: " + rollerPieces + " wheeled/stroller items for " + pax + " pax (general MTR rule: 1 pc/pax, L+W+H <= 170 cm).", "港鐵行李規則：" + pax + " 人共 " + rollerPieces + " 件滾輪箱／嬰兒車（港鐵一般限每人 1 件、長闊高總和 <= 170 cm）。"));
      }
      if (extraHzmbBags > 0) {
        flags.push(t("HZMB Golden Bus limit: 1 free piece/ticket (<=20 kg, 76×51×32 cm). " + extraHzmbBags + " extra piece(s) risk ~HK$" + hzmbBagRiskFee + " (HK$33/pc).", "金巴限每人免費 1 件（<=20 kg），超出 " + extraHzmbBags + " 件可能加收約 HK$" + hzmbBagRiskFee + "（HK$33／件）。"));
      }
      if (s.bigQty > 0) {
        flags.push(t("Ferry check-in alert: 28\" suitcases exceed TurboJET hand-carry (60×20×35 cm) → HK$35–55/pc check-in (arrive 35–45 min early).", "碼頭託運提醒：28 吋箱超噴射飛航手提尺寸，須付 HK$35–55／件託運並提早 35–45 分鐘辦理。"));
      }
      if (s.passport === "visa") {
        flags.push(t("HZMB Macau Port rule: Non-visa-exempt passports CANNOT remain in the car at Macau entry — passengers must exit into the On-board Passenger Clearance Hall.", "澳門口岸規定：非免簽護照無法隨車入境，須全員落車經隨車旅客驗放廳通關。"));
      } else {
        flags.push(t("Border honesty note: Visa-exempt passengers normally clear Macau entry in-car, NOT guaranteed zero lifts — customs may still pull bags for X-ray at either port.", "誠實提醒：免簽護照一般可隨車過澳門入境，但港珠澳兩地海關隨時有權抽檢過機，並非絕對零搬動。"));
      }
      if (s.start === "hkia") {
        flags.push(t("Airport Express visitor fare note: HKIA→HK Station is HK$120 for adults & visiting seniors (no visitor senior half-fare without local JoyYou card) and HK$60 for children <12.", "機場快綫票價提醒：香港站成人與訪港長者同為 HK$120（無本地樂悠咭不享長者半價），12 歲以下小童 HK$60。"));
      }
      if (carsNeeded > 1) {
        flags.push(t("Multi-vehicle scaling active: " + pax + " pax + " + s.bigQty + "×28\" bags require " + carsNeeded + " MPVs (max 6 pax & max 4×28\" large-boot bags per car). Route 4 pricing reflects " + carsNeeded + " vehicles.", "已啟動多車縮放：" + pax + " 人＋" + s.bigQty + " 件 28 吋箱需 " + carsNeeded + " 架 MPV（每車法定限 6 人、大尾箱上限 4×28 吋箱），方案 4 已按 " + carsNeeded + " 車報價。"));
      }
      if (s.bigQty === 0 && s.smallQty === 0 && !s.stroller) {
        flags.push(t("Counterexample active (backpacks only): Zero-car transit wins easily — skip the private car and save " + S.fmtHkd(Math.max(0, mpvLow - opt1FareHigh)) + "+.", "反例觸發（純雙肩包輕裝）：公共交通輕鬆勝出，直接省下 " + S.fmtHkd(Math.max(0, mpvLow - opt1FareHigh)) + "+。"));
      }

      return { routes: routes, flags: flags, pax: pax, carsNeeded: carsNeeded, splits: sp.splits, canSplit: sp.canSplit, rollerPieces: rollerPieces, allKg: allKg };
    }

    function renderBarChart(routes) {
      var maxKg = Math.max.apply(null, [100].concat(routes.map(function (r) { return r.totalKg; })));
      var Wv = 680, leftPad = 152, rightPad = 138, barW = Wv - leftPad - rightPad;
      var rowH = 54, H = routes.length * rowH + 18;
      var svg = '<svg viewBox="0 0 ' + Wv + ' ' + H + '" width="100%" role="img" aria-label="' + S.esc(t("Cumulative kilograms lifted by route", "各路線累計抬箱公斤數對比圖")) + '">';
      routes.forEach(function (r, i) {
        var y = 8 + i * rowH;
        var wSelf = (r.selfKg / maxKg) * barW;
        var wCond = (r.condKg / maxKg) * barW;
        var wAsst = (r.assistKg / maxKg) * barW;
        svg += '<text x="' + (leftPad - 10) + '" y="' + (y + 18) + '" text-anchor="end" font-size="12" font-weight="700" fill="#1a2332">' + S.esc(r.short) + '</text>';
        svg += '<text x="' + (leftPad - 10) + '" y="' + (y + 33) + '" text-anchor="end" font-size="10.8" fill="#5a6577">HK$' + r.fareLow.toLocaleString("en-US") + '–' + r.fareHigh.toLocaleString("en-US") + '</text>';
        svg += '<rect x="' + leftPad + '" y="' + (y + 6) + '" width="' + barW + '" height="28" rx="5" fill="#f0ece3"/>';
        if (wSelf > 0) svg += '<rect x="' + leftPad + '" y="' + (y + 6) + '" width="' + wSelf.toFixed(1) + '" height="28" rx="' + (wCond + wAsst === 0 ? 5 : 0) + '" fill="#c0563c"/>';
        if (wCond > 0) svg += '<rect x="' + (leftPad + wSelf).toFixed(1) + '" y="' + (y + 6) + '" width="' + wCond.toFixed(1) + '" height="28" fill="#c98a1c"/>';
        if (wAsst > 0) svg += '<rect x="' + (leftPad + wSelf + wCond).toFixed(1) + '" y="' + (y + 6) + '" width="' + wAsst.toFixed(1) + '" height="28" rx="4" fill="#5d7894"/>';
        svg += '<text x="' + (leftPad + barW + 8) + '" y="' + (y + 19) + '" font-size="11.5" font-weight="700" fill="#1a2332">' + (r.selfKg + r.condKg) + ' kg ' + S.esc(t("you", "自抬")) + '</text>';
        svg += '<text x="' + (leftPad + barW + 8) + '" y="' + (y + 33) + '" font-size="10.2" fill="#5a6577">' + (r.selfLifts + r.condLifts) + t(" lifts / ", "次 / ") + r.assistKg + ' kg</text>';
      });
      svg += '</svg>';
      D.getElementById("mlt-d04-bar-svg").innerHTML = svg;
    }

    function renderNodeSvg(route) {
      var n = route.nodes.length;
      var Wv = 700, pad = 56, stepW = (Wv - pad * 2) / Math.max(1, n - 1), H = 165;
      var svg = '<svg viewBox="0 0 ' + Wv + ' ' + H + '" width="100%" role="img" aria-label="' + S.esc(t("Node-by-node bag lift diagram for " + route.short, route.short + " 逐段抬箱節點圖")) + '">';
      svg += '<line x1="' + pad + '" y1="64" x2="' + (Wv - pad) + '" y2="64" stroke="#cfc8ba" stroke-width="3"/>';
      route.nodes.forEach(function (node, i) {
        var cx = n === 1 ? Wv / 2 : pad + i * stepW;
        var youL = node.self + node.cond;
        var color = node.self > 0 ? "#c0563c" : (node.cond > 0 ? "#c98a1c" : (node.assist > 0 ? "#5d7894" : "#17594a"));
        var rad = Math.min(23, 13 + Math.sqrt(youL + node.assist) * 2.1);
        svg += '<circle cx="' + cx.toFixed(1) + '" cy="64" r="' + rad.toFixed(1) + '" fill="' + color + '" stroke="#ffffff" stroke-width="2.5"/>';
        svg += '<text x="' + cx.toFixed(1) + '" y="69" text-anchor="middle" font-size="11.5" font-weight="700" fill="#ffffff">' + (youL > 0 ? youL : (node.assist > 0 ? node.assist + "*" : "0")) + '</text>';
        svg += '<text x="' + cx.toFixed(1) + '" y="26" text-anchor="middle" font-size="10.2" font-weight="700" fill="#1a2332">' + S.esc(node.label.slice(0, 18)) + '</text>';
        svg += '<text x="' + cx.toFixed(1) + '" y="109" text-anchor="middle" font-size="10.5" font-weight="700" fill="' + color + '">' + (node.selfKg + node.condKg) + ' kg ' + S.esc(t("you", "自抬")) + '</text>';
        svg += '<text x="' + cx.toFixed(1) + '" y="124" text-anchor="middle" font-size="9.5" fill="#5a6577">' + (node.assistKg ? node.assistKg + " kg*" : " ") + '</text>';
        svg += '<text x="' + cx.toFixed(1) + '" y="144" text-anchor="middle" font-size="8.8" fill="#6b7280">' + S.esc(node.note.slice(0, 22)) + '</text>';
      });
      svg += '</svg>';
      D.getElementById("mlt-d04-node-svg").innerHTML = svg;
    }

    function render() {
      var s = readState();
      var data = computeRoutes(s);
      var routes = data.routes;
      var r1 = routes[0], r2 = routes[1], r3 = routes[2], r4 = routes[3];
      var kgDiff14 = Math.max(0, (r1.selfKg + r1.condKg) - (r4.selfKg + r4.condKg));

      var vCode = "heavy_mpv", vCls = "is-info", vPill = "", vTitle = "", vBody = "";
      if (s.bigQty === 0 && s.smallQty === 0 && !s.stroller) {
        vCode = "skip_car"; vCls = "is-ok";
        vPill = t("SKIP PRIVATE CAR", "免包專車");
        vTitle = t("Zero-car transit wins easily: only " + (r1.selfKg + r1.condKg) + " kg of X-ray lifts for " + S.fmtHkd(r1.fareLow) + "–" + S.fmtHkd(r1.fareHigh), "純公共交通完勝：僅安檢搬運 " + (r1.selfKg + r1.condKg) + " kg，花費 " + S.fmtHkd(r1.fareLow) + "–" + S.fmtHkd(r1.fareHigh));
        vBody = t("Backpacks stay on your shoulders except X-ray belts. Save " + S.fmtHkd(Math.max(0, r4.fareLow - r1.fareHigh)) + "+ vs MPV.", "雙肩包僅過安檢需放下，對比專車直接省下 " + S.fmtHkd(Math.max(0, r4.fareLow - r1.fareHigh)) + "+。");
      } else if (data.carsNeeded > 1) {
        vCode = "multi_car"; vCls = "is-warn";
        vPill = t("MULTI-CAR SCALING", "多車拆單門檻");
        vTitle = t(data.pax + " pax / " + s.bigQty + "×28\" bags require " + data.carsNeeded + " MPVs (" + S.fmtHkd(r4.fareLow) + "–" + S.fmtHkd(r4.fareHigh) + ")", data.pax + " 人／" + s.bigQty + " 件大箱需 " + data.carsNeeded + " 架 MPV（" + S.fmtHkd(r4.fareLow) + "–" + S.fmtHkd(r4.fareHigh) + "）");
        vBody = t("Each 7-seat MPV caps at 6 passengers and 4×28\" suitcases. Compare Ferry (" + S.fmtHkd(r2.fareLow) + "–" + S.fmtHkd(r2.fareHigh) + ") against booking " + data.carsNeeded + " cars.", "每架七座車限 6 人／大尾箱上限 4×28 吋箱；請把渡輪總價（" + S.fmtHkd(r2.fareLow) + "–" + S.fmtHkd(r2.fareHigh) + "）與 " + data.carsNeeded + " 架專車並排比較。");
      } else if (r3.selfKg + r3.condKg < r1.selfKg && r4.fareLow - r3.fareHigh > 500) {
        vCode = "middle_ground"; vCls = "is-warn";
        vPill = t("MIDDLE-GROUND CHECK", "折衷方案對比");
        vTitle = t("Compare Ferry (" + (r2.selfKg + r2.condKg) + " kg) or Split Taxi+Bus (" + (r3.selfKg + r3.condKg) + " kg) before full MPV", "訂全段專車前，先看渡輪（" + (r2.selfKg + r2.condKg) + " kg）與兩頭的士（" + (r3.selfKg + r3.condKg) + " kg）");
        vBody = t("Full MPV (" + S.fmtHkd(r4.fareLow) + "–" + S.fmtHkd(r4.fareHigh) + ") removes " + kgDiff14 + " kg vs Route 1 — best reserved when luggage/kids/seniors outweigh the fare gap.", "全段專車（" + S.fmtHkd(r4.fareLow) + "–" + S.fmtHkd(r4.fareHigh) + "）較純公交減少 " + kgDiff14 + " kg 自抬負荷。");
      } else {
        var ratio = kgDiff14 > 0 ? ((r4.fareLow - r1.fareLow) / kgDiff14).toFixed(2) : "0.00";
        vCode = "heavy_mpv"; vCls = "is-info";
        vPill = t("HEAVY-BAG TRADEOFF", "重箱取捨點");
        vTitle = t("Full MPV removes " + kgDiff14 + " kg of lifting (~HK$" + ratio + "/kg avoided)", "全段專車免去 " + kgDiff14 + " kg 自抬搬運（約 HK$" + ratio + "/kg）");
        vBody = t("Route 2/3 totals already reach " + S.fmtHkd(Math.min(r2.fareLow, r3.fareLow)) + "–" + S.fmtHkd(Math.max(r2.fareHigh, r3.fareHigh)) + ". Compare against Direct MPV (" + S.fmtHkd(r4.fareLow) + "–" + S.fmtHkd(r4.fareHigh) + ").", "方案 2／3 已達 " + S.fmtHkd(Math.min(r2.fareLow, r3.fareLow)) + "–" + S.fmtHkd(Math.max(r2.fareHigh, r3.fareHigh)) + "，可對比專車一口價區間 " + S.fmtHkd(r4.fareLow) + "–" + S.fmtHkd(r4.fareHigh) + "。");
      }

      var vb = D.getElementById("mlt-d04-verdict");
      vb.className = "mlt-verdict " + vCls;
      vb.innerHTML = '<span class="mlt-verdict-pill">' + S.esc(vPill) + '</span><h3 class="mlt-verdict-title" style="border:0;padding:0;">' + S.esc(vTitle) + '</h3><p class="mlt-verdict-body">' + S.esc(vBody) + '</p>';

      renderBarChart(routes);

      var tabsEl = D.getElementById("mlt-d04-tabs");
      tabsEl.innerHTML = routes.map(function (r, idx) {
        return '<button type="button" class="mlt-d04-tab' + (idx === activeTab ? " is-active" : "") + '" data-d04-tab="' + idx + '">' + S.esc(r.short) + '</button>';
      }).join("");
      var tBtns = tabsEl.querySelectorAll("[data-d04-tab]");
      for (var ti = 0; ti < tBtns.length; ti++) {
        tBtns[ti].addEventListener("click", function () {
          hasInteracted = true;
          activeTab = parseInt(this.getAttribute("data-d04-tab"), 10) || 0;
          render();
        });
      }
      renderNodeSvg(routes[activeTab] || routes[0]);

      D.getElementById("mlt-d04-tbody").innerHTML = routes.map(function (r, i) {
        var saved = (r1.selfKg + r1.condKg) - (r.selfKg + r.condKg);
        var priceGap = r.fareLow - r1.fareLow;
        var ratioStr = i === 0 ? t("Baseline", "基準") : (saved > 0 ? "HK$" + (priceGap / saved).toFixed(2) + "/kg" : "—");
        return '<tr><td><strong>' + S.esc(r.short) + '</strong><br><small style="color:var(--mlt-muted);">' + S.esc(r.title) + '</small></td>' +
          '<td class="mlt-num">' + r.selfLifts + t(" lifts", "次") + '<br><strong>' + r.selfKg + ' kg</strong></td>' +
          '<td class="mlt-num">' + r.condLifts + t(" lifts", "次") + '<br>' + r.condKg + ' kg</td>' +
          '<td class="mlt-num">' + r.assistLifts + t(" lifts", "次") + '<br>' + r.assistKg + ' kg</td>' +
          '<td class="mlt-num"><strong>HK$' + r.fareLow.toLocaleString("en-US") + '–' + r.fareHigh.toLocaleString("en-US") + '</strong></td>' +
          '<td class="mlt-num">' + S.esc(ratioStr) + '</td></tr>';
      }).join("");

      D.getElementById("mlt-d04-flags").innerHTML = data.flags.map(function (f) { return '<li>' + S.esc(f) + '</li>'; }).join("");

      var summary = [
        t("[Tool:D04] HK → Macau Bag-Lift Audit (" + data.pax + " pax, " + data.rollerPieces + " wheeled/stroller + " + s.packQty + " backpacks = " + data.allKg + " kg):", "[Tool:D04] 港澳抬箱審計（" + data.pax + " 人，" + data.rollerPieces + " 件箱／嬰兒車＋" + s.packQty + " 雙肩包 = " + data.allKg + " kg）：")
      ].concat(routes.map(function (r) {
        return "- " + r.short + ": " + (r.selfKg + r.condKg) + " kg (" + (r.selfLifts + r.condLifts) + t(" lifts", "次") + ") | ~HK$" + r.fareLow + "–" + r.fareHigh;
      })).join("\n");
      D.getElementById("mlt-d04-share").value = summary;

      // Reactive CTA bar
      var fromStr = s.start === "hkia" ? t("Hong Kong International Airport", "香港國際機場") : t("Tsim Sha Tsui, Hong Kong", "香港尖沙咀");
      var toStr = t("Macau", "澳門");
      var waTxt = t(
        "[Tool:D04] HK->Macau bag-lift check: " + fromStr + " -> " + toStr + " | " + data.pax + " pax | " + s.bigQty + "×28\" + " + s.smallQty + "×20\" | " + data.carsNeeded + " MPV(s)",
        "[Tool:D04] 港澳抬箱與行李適配：" + fromStr + " → " + toStr + "｜" + data.pax + " 人｜" + s.bigQty + "×28吋＋" + s.smallQty + "×20吋｜需 " + data.carsNeeded + " 架 MPV"
      );
      var ctaHtml = "";
      if (data.carsNeeded === 1) {
        var u1 = S.buildBookUrl({ locale: locale, toolId: TOOL_ID, campaign: CAMPAIGN, mode: "transfer", from: fromStr, to: toStr, pax: data.pax });
        ctaHtml += '<a class="mlt-btn mlt-btn-gold" data-d04-book="single" href="' + S.esc(u1) + '" rel="noopener">' + S.esc(t("Quote HK→Macau MPV (" + data.pax + " pax) →", "即時查港澳專車價（" + data.pax + " 人）→")) + '</a>';
      } else if (data.canSplit && data.splits.length > 1) {
        var uC1 = S.buildBookUrl({ locale: locale, toolId: TOOL_ID, campaign: CAMPAIGN, mode: "transfer", from: fromStr, to: toStr, pax: data.splits[0] });
        var uC2 = S.buildBookUrl({ locale: locale, toolId: TOOL_ID, campaign: CAMPAIGN, mode: "transfer", from: fromStr, to: toStr, pax: data.splits[1] });
        ctaHtml += '<a class="mlt-btn mlt-btn-gold" data-d04-book="car1" href="' + S.esc(uC1) + '" rel="noopener">' + S.esc(t("Quote Car 1 (" + data.splits[0] + " pax) →", "查價 Car 1（" + data.splits[0] + " 人）→")) + '</a>';
        ctaHtml += '<a class="mlt-btn mlt-btn-gold-outline" data-d04-book="car2" href="' + S.esc(uC2) + '" rel="noopener">' + S.esc(t("Quote Car 2 (" + data.splits[1] + " pax) →", "查價 Car 2（" + data.splits[1] + " 人）→")) + '</a>';
      } else {
        ctaHtml += '<span class="mlt-hint">' + S.esc(t("Luggage exceeds 1 MPV for a solo/small party — confirm large-trunk or extra luggage car via WhatsApp.", "行李超出單車上限且人數不足分車，請先透過 WhatsApp 確認大尾箱或行李車方案。")) + '</span>';
      }
      ctaHtml += '<a class="mlt-btn mlt-btn-wa-dark" data-d04-wa="1" href="' + S.esc(S.buildWaUrl(waTxt)) + '" rel="noopener">' + S.esc(t("WhatsApp bag-fit check", "WhatsApp 核對車廂裝載")) + '</a>';

      var ctaBox = D.getElementById("mlt-d04-cta-actions");
      ctaBox.innerHTML = ctaHtml;
      var bl = ctaBox.querySelectorAll("[data-d04-book]");
      for (var j = 0; j < bl.length; j++) {
        bl[j].addEventListener("click", function () { S.emit(TOOL_ID, "ml_tool_cta_book", { mode: "transfer", verdict: vCode, pax: data.pax, cars: data.carsNeeded }); });
      }
      var wl = ctaBox.querySelector("[data-d04-wa]");
      if (wl) wl.addEventListener("click", function () { S.emit(TOOL_ID, "ml_tool_cta_whatsapp", { verdict: vCode, pax: data.pax, cars: data.carsNeeded }); });

      if (hasInteracted) S.emit(TOOL_ID, "ml_tool_interact", { verdict: vCode, pax: data.pax, big_bags: s.bigQty, cars: data.carsNeeded });
    }

    function buildShell() {
      var pHtml = PRESETS.map(function (p) {
        return '<button type="button" class="mlt-preset-btn' + (p.id === activePreset ? " is-active" : "") + '" data-d04-preset="' + p.id + '">' + S.esc(t(p.en, p.zh)) + '</button>';
      }).join("");

      host.innerHTML =
        '<div class="mlt-shell">' +
          '<div class="mlt-header">' +
            '<div>' +
              '<div class="mlt-eyebrow">' + S.esc(t("Zero-Private-Car-First Audit · HK → Macau · Tool D04", "先比純公交再決策 · 香港→澳門抬箱計數器 · D04")) + '</div>' +
              '<h2 class="mlt-title">' + S.esc(t("HK → Macau Bag-Lift Counter (Family Route & Customs Auditor)", "香港→澳門行李搬運與抬箱計數器")) + '</h2>' +
              '<p class="mlt-lead">' + S.esc(t("Counts every vertical suitcase lift, X-ray belt, feeder bus step, and customs hall check across 4 HK→Macau routes before you spend on a private car.", "在付車資前，先算出四條港澳路線實際要「自己抬箱幾次、累計多少公斤」。")) + ' <span class="mlt-sim-badge">' + S.esc(t("Sim. weights & taxi est.", "箱重與的士為估算")) + '</span></p>' +
            '</div>' +
            '<div class="mlt-head-actions mlt-no-print"><div class="mlt-lang-switch mlt-hidden" id="mlt-d04-lang"></div></div>' +
          '</div>' +
          '<div class="mlt-presets mlt-no-print"><span class="mlt-preset-lbl">' + S.esc(t("Presets:", "快速場景：")) + '</span>' + pHtml + '</div>' +
          '<div class="mlt-grid">' +
            '<div class="mlt-card">' +
              '<h3>' + S.esc(t("1. Passengers & Luggage", "1. 人數與行李輸入")) + '</h3>' +
              '<div class="mlt-field"><label for="mlt-d04-start">' + S.esc(t("Starting Point", "出發地")) + '</label><select id="mlt-d04-start"><option value="tst">' + S.esc(t("Kowloon / TST Hotel", "九龍／尖沙咀酒店")) + '</option><option value="hkia">' + S.esc(t("Hong Kong Intl Airport (HKIA)", "香港國際機場（HKIA）")) + '</option></select></div>' +
              '<div class="mlt-field"><label for="mlt-d04-daytype">' + S.esc(t("Day / Timing", "日期時段")) + '</label><select id="mlt-d04-daytype"><option value="weekday">' + S.esc(t("Weekday Daytime (06:00–18:29)", "平日日間（06:00–18:29）")) + '</option><option value="weekend">' + S.esc(t("Weekend / Holiday Daytime", "週末／公眾假期日間")) + '</option></select></div>' +
              '<div class="mlt-row3">' +
                '<div class="mlt-field"><label for="mlt-d04-adults">' + S.esc(t("Adults", "成人")) + '</label><input id="mlt-d04-adults" type="number" min="1" max="10" value="2"></div>' +
                '<div class="mlt-field"><label for="mlt-d04-kids">' + S.esc(t("Kids <12", "小童 <12")) + '</label><input id="mlt-d04-kids" type="number" min="0" max="6" value="2"></div>' +
                '<div class="mlt-field"><label for="mlt-d04-seniors">' + S.esc(t("Seniors 65+", "長者 65+")) + '</label><input id="mlt-d04-seniors" type="number" min="0" max="6" value="0"></div>' +
              '</div>' +
              '<div class="mlt-row2">' +
                '<div class="mlt-field"><label for="mlt-d04-bigqty">' + S.esc(t("28\" Suitcases", "28 吋大箱數")) + '</label><input id="mlt-d04-bigqty" type="number" min="0" max="12" value="2"></div>' +
                '<div class="mlt-field"><label for="mlt-d04-bigkg">' + S.esc(t("kg each", "單件公斤")) + '</label><input id="mlt-d04-bigkg" type="number" min="5" max="35" value="20"></div>' +
              '</div>' +
              '<div class="mlt-row2">' +
                '<div class="mlt-field"><label for="mlt-d04-smallqty">' + S.esc(t("20\" Rollers", "20 吋登機箱")) + '</label><input id="mlt-d04-smallqty" type="number" min="0" max="10" value="2"></div>' +
                '<div class="mlt-field"><label for="mlt-d04-smallkg">' + S.esc(t("kg each", "單件公斤")) + '</label><input id="mlt-d04-smallkg" type="number" min="3" max="20" value="8"></div>' +
              '</div>' +
              '<div class="mlt-row2">' +
                '<div class="mlt-field"><label for="mlt-d04-packqty">' + S.esc(t("Backpacks", "雙肩包")) + '</label><input id="mlt-d04-packqty" type="number" min="0" max="10" value="0"></div>' +
                '<div class="mlt-field"><label for="mlt-d04-packkg">' + S.esc(t("kg each", "單件公斤")) + '</label><input id="mlt-d04-packkg" type="number" min="2" max="15" value="6"></div>' +
              '</div>' +
              '<div class="mlt-field"><label for="mlt-d04-passport">' + S.esc(t("Macau Entry Passport Rule", "澳門入境護照類型")) + '</label><select id="mlt-d04-passport"><option value="exempt">' + S.esc(t("Visa-exempt passport", "澳門免簽護照")) + '</option><option value="visa">' + S.esc(t("Visa / VoA / pre-visa required", "須辦簽證／落地簽護照")) + '</option></select></div>' +
              '<div class="mlt-field"><label for="mlt-d04-maclast">' + S.esc(t("Macau Final Leg (Opt 1)", "澳門口岸最後一程（方案 1）")) + '</label><select id="mlt-d04-maclast"><option value="102">' + S.esc(t("Public Bus 102 (MOP 6/pax)", "澳門 102 巴士（MOP 6／人）")) + '</option><option value="shuttle">' + S.esc(t("Free Resort Shuttle (HK$0)", "酒店免費發財車（HK$0）")) + '</option></select></div>' +
              '<label class="mlt-check"><input type="checkbox" id="mlt-d04-stroller" checked><span>' + S.esc(t("Folding travel stroller (7 kg)", "摺疊嬰兒車（估 7 kg）")) + '</span></label>' +
              '<label class="mlt-check"><input type="checkbox" id="mlt-d04-mtrstairs"><span>' + S.esc(t("MTR exit stairs / broken lift (+1 hoist/pc)", "港鐵出口樓梯／升降機維修（＋1 次抬箱）")) + '</span></label>' +
              '<label class="mlt-check"><input type="checkbox" id="mlt-d04-kidtall" checked><span>' + S.esc(t("Half of kids >= 1.2 m (full Golden Bus fare)", "半數小童滿 1.2 米（金巴按成人票）")) + '</span></label>' +
              '<label class="mlt-check"><input type="checkbox" id="mlt-d04-porter"><span>' + S.esc(t("TurboJET Porter at ferry (HK$30/pc)", "碼頭加購行李搬運服務（HK$30／件）")) + '</span></label>' +
              '<label class="mlt-check"><input type="checkbox" id="mlt-d04-cpull"><span>' + S.esc(t("Simulate random customs X-ray pull on MPV", "模擬專車遇海關隨機抽檢過機")) + '</span></label>' +
            '</div>' +
            '<div>' +
              '<div id="mlt-d04-verdict" class="mlt-verdict is-info" aria-live="polite"></div>' +
              '<div class="mlt-card">' +
                '<h3>' + S.esc(t("2. Cumulative Kilograms Lifted Across 4 Routes", "2. 四條路線累計抬箱公斤數對比")) + '</h3>' +
                '<div class="mlt-d04-legend">' +
                  '<span><i class="mlt-d04-dot" style="background:#c0563c;"></i>' + S.esc(t("Self-lifted kg", "自抬公斤")) + '</span>' +
                  '<span><i class="mlt-d04-dot" style="background:#c98a1c;"></i>' + S.esc(t("Conditional X-ray / Hall kg", "抽檢／大堂過機")) + '</span>' +
                  '<span><i class="mlt-d04-dot" style="background:#5d7894;"></i>' + S.esc(t("Driver / Staff-assisted kg", "司機／職員協助")) + '</span>' +
                '</div>' +
                '<div class="mlt-d04-svg-wrap" id="mlt-d04-bar-svg"></div>' +
              '</div>' +
              '<div class="mlt-card">' +
                '<h3>' + S.esc(t("3. Node-by-Node Lift Blueprint", "3. 逐段抬箱節點圖")) + '</h3>' +
                '<div class="mlt-d04-tabs mlt-no-print" id="mlt-d04-tabs"></div>' +
                '<div class="mlt-d04-svg-wrap" id="mlt-d04-node-svg"></div>' +
              '</div>' +
              '<div class="mlt-card">' +
                '<h3>' + S.esc(t("4. Side-by-Side Tally Sheet", "4. 並排總表與注意事項")) + '</h3>' +
                '<div class="mlt-table-wrap"><table class="mlt-table"><thead><tr><th>' + S.esc(t("Route", "路線")) + '</th><th class="mlt-num">' + S.esc(t("Self Lifts", "自抬")) + '</th><th class="mlt-num">' + S.esc(t("Conditional", "條件搬動")) + '</th><th class="mlt-num">' + S.esc(t("Assisted", "協助裝卸")) + '</th><th class="mlt-num">' + S.esc(t("Est. Total", "估算總價")) + '</th><th class="mlt-num">' + S.esc(t("HK$/kg Saved", "每免 1kg 差價")) + '</th></tr></thead><tbody id="mlt-d04-tbody"></tbody></table></div>' +
                '<ul class="mlt-d04-flags" id="mlt-d04-flags"></ul>' +
                '<textarea id="mlt-d04-share" class="mlt-share-box" style="margin-top:10px;" readonly></textarea>' +
                '<div class="mlt-cta-row mlt-no-print">' +
                  '<button type="button" class="mlt-btn mlt-btn-sm mlt-btn-primary" id="mlt-d04-copy">' + S.esc(t("Copy Family Summary", "複製家庭討論摘要")) + '</button>' +
                  '<button type="button" class="mlt-btn mlt-btn-sm mlt-btn-quiet" id="mlt-d04-print">' + S.esc(t("Print Tally", "列印對照表")) + '</button>' +
                  '<span id="mlt-d04-cstatus" class="mlt-status" style="margin:0;"></span>' +
                '</div>' +
              '</div>' +
              '<div class="mlt-cta-bar mlt-no-print"><div class="mlt-cta-bar-inner">' +
                '<div class="mlt-cta-bar-copy">' +
                  '<div class="mlt-cta-bar-eyebrow">' + S.esc(t("Zero-Extra-Lift Comparison", "少抬箱專車備案")) + '</div>' +
                  '<div class="mlt-cta-bar-headline">' + S.esc(t("Too many suitcase lifts for your group? Price a trunk-to-lobby HK→Macau MPV", "行李與長幼不方便多次搬箱？即時查香港→澳門點對點專車")) + '</div>' +
                  '<p class="mlt-cta-bar-note">' + S.esc(S.rule18Copy(locale)) + '</p>' +
                '</div>' +
                '<div class="mlt-cta-bar-actions" id="mlt-d04-cta-actions"></div>' +
              '</div></div>' +
            '</div>' +
          '</div>' +
          '<div id="ml-tool-debug-d04" class="mlt-debug mlt-hidden"><strong>Telemetry Debug · D04</strong><pre id="ml-tool-debug-pre-d04">[]</pre></div>' +
        '</div>';

      S.renderLangButtons(D.getElementById("mlt-d04-lang"), locale, function (next) {
        var cur = readState();
        locale = next;
        buildShell();
        applyValues(cur);
        render();
      });

      var pBtns = host.querySelectorAll("[data-d04-preset]");
      for (var i = 0; i < pBtns.length; i++) {
        pBtns[i].addEventListener("click", function () {
          hasInteracted = true;
          var pid = this.getAttribute("data-d04-preset");
          var found = PRESETS.filter(function (x) { return x.id === pid; })[0];
          if (!found) return;
          activePreset = pid;
          for (var j = 0; j < pBtns.length; j++) pBtns[j].classList.toggle("is-active", pBtns[j] === this);
          applyValues(found.v);
          render();
        });
      }

      var inputs = host.querySelectorAll("input, select");
      for (var k = 0; k < inputs.length; k++) {
        inputs[k].addEventListener("input", function () { hasInteracted = true; render(); });
        inputs[k].addEventListener("change", function () { hasInteracted = true; render(); });
      }

      D.getElementById("mlt-d04-copy").addEventListener("click", function () {
        var ta = D.getElementById("mlt-d04-share");
        S.copyText(ta.value, ta, function (ok) {
          var cs = D.getElementById("mlt-d04-cstatus");
          cs.className = ok ? "mlt-status" : "mlt-status is-warn";
          cs.textContent = ok ? t("Copied!", "已複製！") : t("Clipboard unavailable — select and copy above.", "無法自動複製，請手動選取上方文字。");
        });
      });

      D.getElementById("mlt-d04-print").addEventListener("click", function () {
        if (typeof W.print === "function") W.print();
      });
    }

    buildShell();
    applyValues(PRESETS[0].v);
    render();
  }

  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();
})(window, document);
