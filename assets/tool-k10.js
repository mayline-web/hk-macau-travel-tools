/* Tool K10 — HK–Macau Door-to-Door Hidden-Cost Unpacker (Bug-fixed, Scoped, EN/繁中/简中)
   Canonical fare names; decoupled Golden Bus night window (00:00–05:59 = $70/$35
   vs 23:00–23:59 & 06:00–06:59 = $65/$33 while MPV HK<->MO night stays HK$0); added Car 2 /book
   CTA link when carsNeeded >= 2. */
(function (W, D) {
  "use strict";

  var S = W.MLToolShared;
  var ROOT_ID = "ml-tool-k10";
  var TOOL_ID = "K10";
  var CAMPAIGN = "hidden_cost_unpacker";
  var STORAGE_KEY = "mayline_k10_state_v2";

  var ROUTES = {
    HKI_MO: {
      faqRef: 2800,
      bookFromEn: "Central, Hong Kong",
      bookFromZh: "香港中環",
      mtrOct: 120,
      crossHarbourDefault: true,
      hkTaxiDefault: 95,
      moTaxiDefault: 65,
      labelEn: "HK Island ⇄ Macau",
      labelZh: "港島 ⇄ 澳門",
      busAdult: 41.9,
      busLabelEn: "A11 HK$41.9",
      busLabelZh: "A11 HK$41.9"
    },
    KLN_MO: {
      faqRef: 2600,
      bookFromEn: "Tsim Sha Tsui, Hong Kong",
      bookFromZh: "香港尖沙咀",
      mtrOct: 105,
      crossHarbourDefault: false,
      hkTaxiDefault: 85,
      moTaxiDefault: 65,
      labelEn: "Kowloon ⇄ Macau",
      labelZh: "九龍 ⇄ 澳門",
      busAdult: 34.6,
      busLabelEn: "A21 HK$34.6",
      busLabelZh: "A21 HK$34.6"
    },
    NTW_MO: {
      faqRef: 2400,
      bookFromEn: "Tuen Mun, Hong Kong",
      bookFromZh: "香港屯門",
      mtrOct: 73,
      crossHarbourDefault: false,
      hkTaxiDefault: 120,
      moTaxiDefault: 65,
      labelEn: "NT West ⇄ Macau",
      labelZh: "新界西 ⇄ 澳門",
      busAdult: 19.8,
      busLabelEn: "A31 HK$19.8",
      busLabelZh: "A31 HK$19.8"
    },
    HKIA_MO: {
      faqRef: 2200,
      bookFromEn: "Hong Kong International Airport",
      bookFromZh: "香港國際機場",
      mtrOct: 120,
      crossHarbourDefault: false,
      hkTaxiDefault: 50,
      moTaxiDefault: 65,
      labelEn: "HKIA ⇄ Macau",
      labelZh: "香港機場 ⇄ 澳門",
      busAdult: 10,
      busLabelEn: "B4 ~HK$10 est.",
      busLabelZh: "B4 約 HK$10 估"
    }
  };

  var BAG_FEE = {
    w20: { cwj: 25, tj: 35, en: "≤20 kg", zh: "≤20 公斤" },
    w30: { cwj: 35, tj: 45, en: "20–30 kg", zh: "20–30 公斤" },
    w40: { cwj: 45, tj: 55, en: "30–40 kg", zh: "30–40 公斤" }
  };

  var PRESETS = {
    solo_day_transit: {
      en: "1 Adult · Light · Day", zh: "1 成人 · 輕裝 · 日間",
      v: { route: "HKI_MO", adults: 1, children: 0, crdKids: 0, largeBags: 0, timeBand: "day", dayType: "weekday", bagWeight: "w20", useCrossHarbour: false, useMtrAe: false, needMacauPass: true, hkTaxiEst: 45, moTaxiEst: 45 }
    },
    duo_night_ferry: {
      en: "2 Adults · 2×28\" · 00:00–05:59", zh: "2 成人 · 2×28\" · 凌晨",
      v: { route: "KLN_MO", adults: 2, children: 0, crdKids: 0, largeBags: 2, timeBand: "overnight", dayType: "weekend", bagWeight: "w20", useCrossHarbour: true, useMtrAe: false, needMacauPass: false, hkTaxiEst: 90, moTaxiEst: 65 }
    },
    family_5_crd: {
      en: "5 Pax (1 <1.35m) · 4×28\"", zh: "5 人（1 名 <1.35m）· 4×28\"",
      v: { route: "HKI_MO", adults: 4, children: 1, crdKids: 1, largeBags: 4, timeBand: "day", dayType: "weekend", bagWeight: "w20", useCrossHarbour: true, useMtrAe: false, needMacauPass: false, hkTaxiEst: 95, moTaxiEst: 65 }
    },
    hkia_night_4p: {
      en: "4 Adults · HKIA 23:00–23:59", zh: "4 成人 · 機場 23:00–23:59",
      v: { route: "HKIA_MO", adults: 4, children: 0, crdKids: 0, largeBags: 4, timeBand: "late_evening", dayType: "weekday", bagWeight: "w20", useCrossHarbour: false, useMtrAe: false, needMacauPass: false, hkTaxiEst: 50, moTaxiEst: 65 }
    },
    split_7p_2cars: {
      en: "7 Pax · 6×28\" (4+3 Split)", zh: "7 人 · 6×28\"（拆 4+3）",
      v: { route: "KLN_MO", adults: 5, children: 2, crdKids: 2, largeBags: 6, timeBand: "day", dayType: "weekend", bagWeight: "w20", useCrossHarbour: false, useMtrAe: false, needMacauPass: false, hkTaxiEst: 90, moTaxiEst: 65 }
    },
    low_adults_warn: {
      en: "1 Adult + 6 Kids", zh: "1 成人＋6 兒童",
      v: { route: "HKI_MO", adults: 1, children: 6, crdKids: 3, largeBags: 2, timeBand: "day", dayType: "weekday", bagWeight: "w20", useCrossHarbour: false, useMtrAe: false, needMacauPass: false, hkTaxiEst: 90, moTaxiEst: 65 }
    }
  };

  function compute(st) {
    var r = ROUTES[st.route] || ROUTES.HKI_MO;
    var totalPax = st.adults + st.children;
    var crdClamped = Math.min(st.crdKids, totalPax);
    // Exact time windows:
    // Golden Bus night ($70/$35) = 00:00–05:59 ONLY (overnight)
    // Ferries closed/night = late_evening (23:00–23:59) or overnight (00:00–05:59)
    // Mayline HK<->MO night window = 23:00–07:00 (HK$0 surcharge)
    var isGoldenNight = st.timeBand === "overnight";
    var isMpvNightWindow = st.timeBand !== "day";
    var isFerryClosed = st.timeBand === "overnight" || st.timeBand === "late_evening";
    var isFerryNightRate = st.timeBand !== "day";
    var isWeekend = st.dayType === "weekend";
    var bw = BAG_FEE[st.bagWeight] || BAG_FEE.w20;

    var sp = S.splitCars(totalPax, st.largeBags);
    var carsNeeded = sp.cars;
    var splits = sp.splits;
    var canSplit = sp.canSplit;
    var routeRef = st.route === "HKI_MO"
      ? Number(S.fact("price.hk-island-macau.day", r.faqRef))
      : (st.route === "KLN_MO"
        ? Number(S.fact("price.kowloon-macau.day", r.faqRef))
        : (st.route === "HKIA_MO" ? Number(S.fact("price.hk-airport-macau.day", r.faqRef)) : r.faqRef));
    var nightHkMo = Number(S.fact("night.surcharge.hk-macau", 0)) || 0;
    var bagWarn = (carsNeeded === 1 && totalPax >= 5 && st.largeBags >= 3 && st.largeBags <= 4) ||
                  (carsNeeded > 1 && st.largeBags > carsNeeded * 2 && splits[0] >= 5);

    var hkTaxis = totalPax > 0 ? Math.max(Math.ceil(totalPax / 4), Math.ceil(st.largeBags / 3)) : 0;
    var moTaxis = hkTaxis;
    var harbourToll = st.useCrossHarbour ? 50 : 0;
    var hkBagFee = st.largeBags * 6;
    var moBagFee = st.largeBags * 3;
    var moHubFee = moTaxis * 8;

    var gbAdult = isGoldenNight ? 70 : 65;
    var gbChild = isGoldenNight ? 35 : 33;
    var gbTicket = st.adults * gbAdult + st.children * gbChild;
    var dsatFare = st.needMacauPass ? 3 : 6;
    var dsatTotal = totalPax * dsatFare;
    var hkFeederBusOrMtr = st.useMtrAe
      ? (totalPax * r.mtrOct)
      : Math.round(st.adults * r.busAdult + st.children * (r.busAdult / 2));
    var goldenBusTotal = totalPax > 0 ? (gbTicket + dsatTotal + hkFeederBusOrMtr) : 0;

    var gbWithTaxis = totalPax > 0
      ? (gbTicket + hkTaxis * (st.hkTaxiEst + harbourToll) + hkBagFee + moTaxis * st.moTaxiEst + moHubFee + moBagFee)
      : 0;

    var cwjTicketEach = isFerryNightRate ? 242 : (isWeekend ? 209 : 192);
    var cwjBags = st.largeBags * bw.cwj;
    var cwjTotal = totalPax > 0
      ? (totalPax * cwjTicketEach + cwjBags + hkTaxis * (st.hkTaxiEst + harbourToll) + hkBagFee + moTaxis * st.moTaxiEst + moHubFee + moBagFee)
      : 0;

    var tjTicketEach = isFerryNightRate ? 242 : (isWeekend ? 212 : 194);
    var tjBags = st.largeBags * bw.tj;
    var tjTotal = totalPax > 0
      ? (totalPax * tjTicketEach + tjBags + hkTaxis * (st.hkTaxiEst + harbourToll) + hkBagFee + moTaxis * st.moTaxiEst + moHubFee + moBagFee)
      : 0;

    var mpvTotal = totalPax > 0 ? (carsNeeded * (routeRef + (isMpvNightWindow ? nightHkMo : 0))) : 0;
    var gapVsGbTaxi = mpvTotal - gbWithTaxis;

    var verdictKey = "close";
    if (totalPax === 0) verdictKey = "warn";
    else if (totalPax <= 3 && st.largeBags <= 2 && !isMpvNightWindow && crdClamped === 0) verdictKey = "transit";
    else if (mpvTotal <= gbWithTaxis || (isMpvNightWindow && totalPax >= 3) || (totalPax >= 4 && st.largeBags >= 3) || (crdClamped > 0 && carsNeeded === 1)) verdictKey = "mpv";
    else if (gapVsGbTaxi <= 550) verdictKey = "close";
    else verdictKey = "transit";

    return {
      route: r,
      totalPax: totalPax,
      crdClamped: crdClamped,
      isGoldenNight: isGoldenNight,
      isMpvNightWindow: isMpvNightWindow,
      isFerryClosed: isFerryClosed,
      isFerryNightRate: isFerryNightRate,
      isWeekend: isWeekend,
      bw: bw,
      carsNeeded: carsNeeded,
      splits: splits,
      canSplit: canSplit,
      bagWarn: bagWarn,
      lowAdults: carsNeeded > 0 && st.adults < carsNeeded,
      hkTaxis: hkTaxis,
      moTaxis: moTaxis,
      harbourToll: harbourToll,
      hkBagFee: hkBagFee,
      moBagFee: moBagFee,
      moHubFee: moHubFee,
      gbAdult: gbAdult,
      gbChild: gbChild,
      gbTicket: gbTicket,
      dsatFare: dsatFare,
      dsatTotal: dsatTotal,
      hkFeederBusOrMtr: hkFeederBusOrMtr,
      goldenBusTotal: goldenBusTotal,
      gbWithTaxis: gbWithTaxis,
      cwjTicketEach: cwjTicketEach,
      cwjBags: cwjBags,
      cwjTotal: cwjTotal,
      tjTicketEach: tjTicketEach,
      tjBags: tjBags,
      tjTotal: tjTotal,
      mpvTotal: mpvTotal,
      gapVsGbTaxi: gapVsGbTaxi,
      verdictKey: verdictKey
    };
  }

  function mount() {
    var host = D.getElementById(ROOT_ID);
    if (!host || !S) return;

    var state = {
      locale: S.detectLocale(host),
      route: "HKI_MO",
      adults: 2,
      children: 0,
      crdKids: 0,
      largeBags: 2,
      timeBand: "day",
      dayType: "weekday",
      bagWeight: "w20",
      useCrossHarbour: true,
      useMtrAe: false,
      needMacauPass: false,
      hkTaxiEst: 95,
      moTaxiEst: 65,
      saveOptIn: false,
      saveErr: "",
      activePreset: ""
    };

    var saved = S.safeLoad(STORAGE_KEY);
    if (saved) {
      if (ROUTES[saved.route]) state.route = saved.route;
      if (typeof saved.adults === "number") state.adults = Math.max(0, Math.min(20, Math.round(saved.adults)));
      if (typeof saved.children === "number") state.children = Math.max(0, Math.min(20, Math.round(saved.children)));
      if (typeof saved.crdKids === "number") state.crdKids = Math.max(0, Math.min(20, Math.round(saved.crdKids)));
      if (typeof saved.largeBags === "number") state.largeBags = Math.max(0, Math.min(24, Math.round(saved.largeBags)));
      if (["day", "late_evening", "overnight", "early_morning"].indexOf(saved.timeBand) !== -1) state.timeBand = saved.timeBand;
      if (saved.dayType === "weekday" || saved.dayType === "weekend") state.dayType = saved.dayType;
      if (BAG_FEE[saved.bagWeight]) state.bagWeight = saved.bagWeight;
      state.useCrossHarbour = !!saved.useCrossHarbour;
      state.useMtrAe = !!saved.useMtrAe;
      state.needMacauPass = !!saved.needMacauPass;
      if (typeof saved.hkTaxiEst === "number") state.hkTaxiEst = Math.max(0, Math.min(1500, Math.round(saved.hkTaxiEst)));
      if (typeof saved.moTaxiEst === "number") state.moTaxiEst = Math.max(0, Math.min(600, Math.round(saved.moTaxiEst)));
      state.saveOptIn = true;
    }

    function t(enStr, zhHkStr) { return S.tx(state.locale, enStr, zhHkStr); }
    function isEn() { return state.locale === "en"; }

    function persist() {
      if (!state.saveOptIn) return;
      var ok = S.safeSave(STORAGE_KEY, {
        route: state.route, adults: state.adults, children: state.children, crdKids: state.crdKids,
        largeBags: state.largeBags, timeBand: state.timeBand, dayType: state.dayType, bagWeight: state.bagWeight,
        useCrossHarbour: state.useCrossHarbour, useMtrAe: state.useMtrAe, needMacauPass: state.needMacauPass,
        hkTaxiEst: state.hkTaxiEst, moTaxiEst: state.moTaxiEst
      });
      state.saveErr = ok ? "" : "save";
    }

    function buildShell() {
      var presetHtml = Object.keys(PRESETS).map(function (k) {
        return '<button type="button" class="mlt-preset-btn" data-k10-preset="' + k + '">' + S.esc(t(PRESETS[k].en, PRESETS[k].zh)) + '</button>';
      }).join("");

      host.innerHTML =
        '<div class="mlt-shell">' +
          '<div class="mlt-header">' +
            '<div>' +
              '<div class="mlt-eyebrow">' + S.esc(t("Interactive Door-to-Door Cost Unpacker · Tool K10", "港澳門到門隱藏成本拆解器 · K10")) + '</div>' +
              '<h2 class="mlt-title">' + S.esc(t('"Too Expensive Compared to What?" — HK–Macau Total Cost Unpacker', "「覺得太貴，是跟什麼比？」港澳門到門總成本對比")) + '</h2>' +
              '<p class="mlt-lead">' + S.esc(t("Compare Golden Bus + Macau 101/102, Cotai Water Jet, TurboJET, MTR Airport Express, taxis, luggage check-in fees, and private cross-border MPV side by side. Solo daytime travellers save on transit — this tool shows plainly when.", "同屏對比金巴＋澳門 101/102 巴士、金光飛航、噴射飛航、機場快綫接駁、兩端的士附加費、寄艙行李費與港澳跨境專車。單人日間輕裝搭公共交通更省錢，本工具會直接顯示。")) + '</p>' +
            '</div>' +
            '<div class="mlt-head-actions mlt-no-print"><div class="mlt-lang-switch mlt-hidden" id="mlt-k10-lang"></div></div>' +
          '</div>' +
          '<div class="mlt-presets mlt-no-print"><span class="mlt-preset-lbl">' + S.esc(t("Quick Scenarios:", "快速情境：")) + '</span>' + presetHtml + '</div>' +
          '<div class="mlt-grid">' +
            '<div class="mlt-card">' +
              '<h3>' + S.esc(t("1. Trip Inputs", "1. 行程條件")) + '</h3>' +
              '<div class="mlt-field"><label for="mlt-k10-route">' + S.esc(t("Route Pair (Daytime FAQ Reference)", "路線組（日間參考價取自 FAQ）")) + '</label>' +
                '<select id="mlt-k10-route">' +
                  '<option value="HKI_MO">' + S.esc(t("HK Island ⇄ Macau (HK$2,800 ref.)", "港島 ⇄ 澳門（參考 HK$2,800）")) + '</option>' +
                  '<option value="KLN_MO">' + S.esc(t("Kowloon ⇄ Macau (HK$2,600 ref.)", "九龍 ⇄ 澳門（參考 HK$2,600）")) + '</option>' +
                  '<option value="NTW_MO">' + S.esc(t("NT West ⇄ Macau (HK$2,400 ref.)", "新界西 ⇄ 澳門（參考 HK$2,400）")) + '</option>' +
                  '<option value="HKIA_MO">' + S.esc(t("HKIA ⇄ Macau (HK$2,200 ref.)", "香港機場 ⇄ 澳門（參考 HK$2,200）")) + '</option>' +
                '</select>' +
                '<div class="mlt-hint">' + S.esc(t("Urban HK⇄MO typically HK$1,900–2,900; HKIA⇄MO HK$1,600–2,500.", "市區港澳區間通常為 HK$1,900–2,900；機場往返澳門 HK$1,600–2,500。")) + '</div>' +
              '</div>' +
              '<div class="mlt-row2">' +
                '<div class="mlt-field"><label for="mlt-k10-adults">' + S.esc(t("Adults (12+)", "成人（12 歲起）")) + '</label><input type="number" id="mlt-k10-adults" min="0" max="20" value="2"></div>' +
                '<div class="mlt-field"><label for="mlt-k10-children">' + S.esc(t("Children (<12)", "兒童（未滿 12 歲）")) + '</label><input type="number" id="mlt-k10-children" min="0" max="20" value="0"></div>' +
              '</div>' +
              '<div class="mlt-row2">' +
                '<div class="mlt-field"><label for="mlt-k10-crd">' + S.esc(t("Under 8 & <1.35 m", "8 歲以下且 <1.35 米")) + '</label><input type="number" id="mlt-k10-crd" min="0" max="20" value="0"></div>' +
                '<div class="mlt-field"><label for="mlt-k10-bags">' + S.esc(t('Large Bags (28")', "大行李（28 吋／寄艙）")) + '</label><input type="number" id="mlt-k10-bags" min="0" max="24" value="2"></div>' +
              '</div>' +
              '<div class="mlt-row2">' +
                '<div class="mlt-field"><label for="mlt-k10-time">' + S.esc(t("Departure Window", "出發時段")) + '</label>' +
                  '<select id="mlt-k10-time">' +
                    '<option value="day">' + S.esc(t("Daytime (07:00–22:59)", "日間（07:00–22:59）")) + '</option>' +
                    '<option value="late_evening">' + S.esc(t("Late Evening (23:00–23:59 · Bus Day)", "深夜前（23:00–23:59 · 金巴日間價）")) + '</option>' +
                    '<option value="overnight">' + S.esc(t("Overnight (00:00–05:59 · Bus $70)", "凌晨（00:00–05:59 · 金巴夜間 $70）")) + '</option>' +
                    '<option value="early_morning">' + S.esc(t("Early Morning (06:00–06:59 · Bus Day)", "清晨（06:00–06:59 · 金巴日間價）")) + '</option>' +
                  '</select>' +
                '</div>' +
                '<div class="mlt-field"><label for="mlt-k10-daytype">' + S.esc(t("Day Type (Ferries)", "日期類型（渡輪）")) + '</label>' +
                  '<select id="mlt-k10-daytype">' +
                    '<option value="weekday">' + S.esc(t("Weekday", "平日")) + '</option>' +
                    '<option value="weekend">' + S.esc(t("Weekend / Holiday", "週末／公眾假期")) + '</option>' +
                  '</select>' +
                '</div>' +
              '</div>' +
              '<div class="mlt-field"><label for="mlt-k10-bw">' + S.esc(t("Check-in Bag Weight Tier (Ferry)", "渡輪寄艙行李重量級別")) + '</label>' +
                '<select id="mlt-k10-bw">' +
                  '<option value="w20">' + S.esc(t("≤20 kg (CWJ $25 / TJ $35 per bag)", "≤20 公斤（金光 $25／噴射 $35 每件）")) + '</option>' +
                  '<option value="w30">' + S.esc(t("20–30 kg (CWJ $35 / TJ $45 per bag)", "20–30 公斤（金光 $35／噴射 $45 每件）")) + '</option>' +
                  '<option value="w40">' + S.esc(t("30–40 kg (CWJ $45 / TJ $55 per bag)", "30–40 公斤（金光 $45／噴射 $55 每件）")) + '</option>' +
                '</select>' +
              '</div>' +
              '<label class="mlt-check"><input type="checkbox" id="mlt-k10-harbour"><span>' + S.esc(t("HK feeder taxi crosses Victoria Harbour (+$50 return toll/taxi unless at cross-harbour stand)", "香港接駁的士需過海（每架 +$50 雙程隧道費，過海的士站除外）")) + '</span></label>' +
              '<label class="mlt-check"><input type="checkbox" id="mlt-k10-mtr"><span>' + S.esc(t("Use MTR Airport Express feeder (Octopus HK$120 HK / $105 Kln / $73 Tsing Yi)", "搭港鐵機場快綫接駁（八達通香港站 $120／九龍 $105／青衣 $73）")) + '</span></label>' +
              '<label class="mlt-check"><input type="checkbox" id="mlt-k10-pass"><span>' + S.esc(t("Hold Macau stored-value card for DSAT 101/102/103 (MOP 3 vs MOP 6 cash)", "持有澳門儲值卡搭 101/102/103 巴士（MOP 3，現金 MOP 6）")) + '</span></label>' +
              '<div class="mlt-row2">' +
                '<div class="mlt-field"><label for="mlt-k10-hktaxi">' + S.esc(t("HK Taxi Est. (HK$/cab)", "香港的士估價（HK$/架）")) + '</label><input type="number" id="mlt-k10-hktaxi" min="0" max="1500" step="10" value="95"></div>' +
                '<div class="mlt-field"><label for="mlt-k10-motaxi">' + S.esc(t("MO Taxi Est. (MOP/cab)", "澳門的士估價（MOP/架）")) + '</label><input type="number" id="mlt-k10-motaxi" min="0" max="600" step="5" value="65"></div>' +
              '</div>' +
              '<div class="mlt-hint">' + S.esc(t("Feeder taxi estimates are [Simulated] starting values (base HK$29 / MOP 21); adjust to match your hotel distance.", "接駁的士金額為 [模擬估價]（起跳 HK$29／MOP 21），請按酒店距離微調。")) + '</div>' +
              '<div class="mlt-storage-bar mlt-no-print">' +
                '<label><input type="checkbox" id="mlt-k10-save"><span>' + S.esc(t("Remember inputs on this device", "記住本頁輸入（預設關閉）")) + '</span></label>' +
                '<button type="button" class="mlt-btn mlt-btn-sm" id="mlt-k10-clear">' + S.esc(t("Clear", "清除")) + '</button>' +
              '</div>' +
              '<div id="mlt-k10-salert" class="mlt-notice is-warn mlt-hidden"></div>' +
            '</div>' +
            '<div>' +
              '<div id="mlt-k10-verdict" class="mlt-verdict is-warn" aria-live="polite"></div>' +
              '<div id="mlt-k10-warns"></div>' +
              '<div class="mlt-card">' +
                '<h3>' + S.esc(t("2. Door-to-Door Cost Breakdown (One-Way · HKD Nominal)", "2. 門到門成本對比表（單程 · 港幣名義估算）")) + '</h3>' +
                '<div class="mlt-table-wrap"><table class="mlt-table"><thead><tr>' +
                  '<th>' + S.esc(t("Option", "方案")) + '</th>' +
                  '<th>' + S.esc(t("Included / Friction", "實際包含項目與轉乘")) + '</th>' +
                  '<th class="mlt-num">' + S.esc(t("Est. Total", "預估總額")) + '</th>' +
                  '<th class="mlt-num">' + S.esc(t("Per Pax", "人均")) + '</th>' +
                '</tr></thead><tbody id="mlt-k10-tbody"></tbody></table></div>' +
                '<div class="mlt-hint" style="margin-top:10px;">' + S.esc(t(
                  "Golden Bus night rate ($70/$35) applies 00:00–05:59; daytime rate ($65/$33) runs 06:00–23:59. Macau DSAT routes 101 (24h Peninsula) and 102 (Cotai) serve HZMB Macau Port. Golden Bus child half-fare wording differs: HK TD prints OR (<12 or <1.2m), Macau DSAT prints AND. Fare tiers: Standard Direct, Executive Concierge, and First Class. [Simulated] marks adjustable taxi meter estimates.",
                  "金巴夜間票價（$70/$35）僅適用 00:00–05:59，06:00–23:59 均為日間票價（$65/$33）。澳門口岸由 DSAT 101（24h 往半島）及 102（往路氹）巴士接駁。金巴小童半價香港寫「或」、澳門寫「及」，請以現場為準。服務檔位：標準直達、商務禮賓、頭等尊享。[模擬] 為可調之的士估價。"
                )) + '</div>' +
              '</div>' +
              '<div class="mlt-card">' +
                '<h3>' + S.esc(t("3. Copy Summary & Quote Links", "3. 群組摘要與即時查價")) + '</h3>' +
                '<textarea id="mlt-k10-share" class="mlt-share-box" readonly></textarea>' +
                '<div class="mlt-cta-row mlt-no-print" id="mlt-k10-ctas"></div>' +
                '<div id="mlt-k10-cstatus" class="mlt-status"></div>' +
                '<div class="mlt-rule18">' + S.esc(S.rule18Copy(state.locale)) + '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div id="ml-tool-debug-k10" class="mlt-debug mlt-hidden"><strong>Telemetry Debug · K10</strong><pre id="ml-tool-debug-pre-k10">[]</pre></div>' +
        '</div>';

      S.renderLangButtons(D.getElementById("mlt-k10-lang"), state.locale, function (next) {
        state.locale = next;
        buildShell();
        syncControls();
        renderOutput();
      });

      bindControls();
    }

    function syncControls() {
      D.getElementById("mlt-k10-route").value = state.route;
      D.getElementById("mlt-k10-adults").value = String(state.adults);
      D.getElementById("mlt-k10-children").value = String(state.children);
      D.getElementById("mlt-k10-crd").value = String(state.crdKids);
      D.getElementById("mlt-k10-bags").value = String(state.largeBags);
      D.getElementById("mlt-k10-time").value = state.timeBand;
      D.getElementById("mlt-k10-daytype").value = state.dayType;
      D.getElementById("mlt-k10-bw").value = state.bagWeight;
      D.getElementById("mlt-k10-harbour").checked = !!state.useCrossHarbour;
      D.getElementById("mlt-k10-mtr").checked = !!state.useMtrAe;
      D.getElementById("mlt-k10-pass").checked = !!state.needMacauPass;
      D.getElementById("mlt-k10-hktaxi").value = String(state.hkTaxiEst);
      D.getElementById("mlt-k10-motaxi").value = String(state.moTaxiEst);
      D.getElementById("mlt-k10-save").checked = !!state.saveOptIn;
      var pBtns = host.querySelectorAll("[data-k10-preset]");
      for (var i = 0; i < pBtns.length; i++) {
        pBtns[i].classList.toggle("is-active", pBtns[i].getAttribute("data-k10-preset") === state.activePreset);
      }
    }

    function renderOutput() {
      var c = compute(state);
      var en = isEn();
      var tone = c.verdictKey === "transit" ? "is-ok" : (c.verdictKey === "mpv" ? "is-info" : (c.verdictKey === "warn" ? "is-stop" : "is-warn"));
      var pill = "", title = "", body = "";

      if (c.totalPax === 0) {
        pill = t("INPUT NEEDED", "輸入未完成");
        title = t("Add at least 1 passenger to unpack door-to-door totals", "請輸入最少 1 位乘客以計算門到門費用");
        body = t("Booking link is held while passenger count is 0. WhatsApp remains active.", "人數為 0 時暫停預訂查價連結，仍可點 WhatsApp 查詢。");
      } else if (c.verdictKey === "transit") {
        pill = t("TRANSIT WINS", "公共交通更省錢");
        title = t(
          "Public transit saves ~" + S.fmtHkd(c.mpvTotal - c.goldenBusTotal) + " (" + S.fmtHkd(c.goldenBusTotal / c.totalPax) + "/pax)",
          "搭金巴＋巴士可省約 " + S.fmtHkd(c.mpvTotal - c.goldenBusTotal) + "（人均約 " + S.fmtHkd(c.goldenBusTotal / c.totalPax) + "）"
        );
        body = t(
          "For a small daytime group, Golden Bus ($" + c.gbAdult + ") + DSAT 101/102/103 beats a private MPV on cash outlay. Re-run for a late-night or bag-heavy return leg.",
          "日間少人數輕裝時，金巴（$" + c.gbAdult + "）配澳門 101/102/103 巴士支出明顯較低；若回程改深夜或大箱增加再重算。"
        );
      } else if (c.verdictKey === "mpv") {
        pill = t("MPV MAKES SENSE", "專車價值浮現");
        var diffTxt = c.gapVsGbTaxi <= 0
          ? t("Total beats Golden Bus + taxis by " + S.fmtHkd(-c.gapVsGbTaxi), "總額比「金巴＋兩端的士」省 " + S.fmtHkd(-c.gapVsGbTaxi))
          : t("Spread vs Golden Bus + taxis is ~" + S.fmtHkd(c.gapVsGbTaxi) + " (+" + S.fmtHkd(c.gapVsGbTaxi / c.totalPax) + "/pax)", "對比「金巴＋兩端的士」差額約 " + S.fmtHkd(c.gapVsGbTaxi) + "（人均多 " + S.fmtHkd(c.gapVsGbTaxi / c.totalPax) + "）");
        title = t("Direct MPV removes transfers & bag hauls · ", "跨境專車免去多段轉乘與搬箱｜") + diffTxt;
        body = t(
          "HK⇄MO night surcharge (23:00–07:00) is HK$0. Requiring " + c.carsNeeded + " MPV(s) (split " + c.splits.join("+") + ") is priced honestly above, with free child seats for HK private-car law.",
          "HK⇄MO 深夜 23:00–07:00 夜間附加費為 HK$0；共需 " + c.carsNeeded + " 架車（拆為 " + c.splits.join("+") + "），已按車數實算並含免費兒童座椅。"
        );
      } else {
        pill = t("CLOSE CALL · TRADE-OFF", "接近打和 · 看取捨");
        title = t(
          "MPV vs Golden Bus + feeder taxis differs by ~" + S.fmtHkd(c.gapVsGbTaxi) + " (~" + S.fmtHkd(c.gapVsGbTaxi / c.totalPax) + "/pax)",
          "專車與「金巴＋兩端的士」相差約 " + S.fmtHkd(c.gapVsGbTaxi) + "（人均約 " + S.fmtHkd(c.gapVsGbTaxi / c.totalPax) + "）"
        );
        body = t(
          "That spread buys zero bag reloads, zero pier queues, and direct lobby drop-off. To keep cash outlay lower, use Golden Bus + DSAT 101/102/103.",
          "這筆差額換取免兩次搬箱、免口岸排隊與直達酒店大堂；如重視省錢，可選金巴＋101/102/103 巴士。"
        );
      }

      var vb = D.getElementById("mlt-k10-verdict");
      vb.className = "mlt-verdict " + tone;
      vb.innerHTML = '<span class="mlt-verdict-pill">' + S.esc(pill) + '</span><h3 class="mlt-verdict-title" style="border:0;padding:0;">' + S.esc(title) + '</h3><p class="mlt-verdict-body">' + S.esc(body) + '</p>';

      var warns = [];
      if (c.totalPax > 0 && c.carsNeeded >= 2) {
        warns.push({
          cls: "is-warn",
          txt: t(
            "Multi-Car Split: " + c.totalPax + " pax / " + state.largeBags + " large bag(s) require " + c.carsNeeded + " MPVs (split " + c.splits.join(" + ") + "). Cancelling full-fare Car 1 while keeping other cars withholds one car's discount (plus meet & greet fee if chosen) from Car 1's refund — never below zero.",
            "多車拆單提示：" + c.totalPax + " 人／" + state.largeBags + " 件大箱須安排 " + c.carsNeeded + " 架 7 座 MPV（建議分配：" + c.splits.join(" + ") + "）。若取消原價車（Car 1）而保留其餘車輛，Car 1 退款會扣減一架車折扣（及已選舉牌費），最低扣至零。"
          )
        });
      }
      if (c.lowAdults) {
        warns.push({
          cls: "is-stop",
          txt: t(
            "Low-Adult Warning: Only " + state.adults + " adult(s) for " + c.carsNeeded + " vehicle(s). Ensure at least one responsible adult rides in every vehicle.",
            "成人人數不足警示：目前僅 " + state.adults + " 位成人但需 " + c.carsNeeded + " 架車，請確認每架車均有一位負責陪同的成人。"
          )
        });
      }
      if (c.crdClamped > 0) {
        warns.push({
          cls: "is-warn",
          txt: t(
            "HK CRD Law (eff. 1 Nov 2025): " + c.crdClamped + " child(ren) under 8 & <1.35 m must use an approved CRD in HK private cars (HK$230 fixed penalty / up to HK$2,000 court). Mayline supplies child seats free — note ages & heights at booking.",
            "香港兒童安全座椅法例（2025-11-01 生效）：" + c.crdClamped + " 名未滿 8 歲且不足 1.35 米兒童在私家車前後座均須使用合規安全座椅（定額罰款 HK$230／法院上限 HK$2,000）。Mayline 免費提供座椅，請於備註寫明年齡與身高。"
          )
        });
      }
      if (c.bagWarn) {
        warns.push({
          cls: "is-warn",
          txt: t(
            'Boot Note: 5–6 pax standard boot fits 2×28" + 2×20". Declare 3–4×28" in booking notes to request a complimentary large-trunk MPV.',
            '尾箱提示：5–6 人豎立第三排標準尾箱放 2×28"＋2×20"；需放 3–4×28" 請於備註申請免費大尾箱 MPV。'
          )
        });
      }
      if (c.isFerryClosed) {
        warns.push({
          cls: "is-warn",
          txt: t(
            "Late-Night Ferry Cutoff: HK→Macau ferries stop after 22:30 (Taipa→HK last 23:59). HZMB Golden Bus ($" + c.gbAdult + " in this window) and direct MPV (HK$0 night fee) run 24h.",
            "深夜渡輪截班：香港→澳門尾班 22:30（氹仔→香港尾班 23:59）。港珠澳大橋金巴（此時段 HK$" + c.gbAdult + "）與專車（HK$0 夜間費）均為 24 小時營運。"
          )
        });
      }
      D.getElementById("mlt-k10-warns").innerHTML = warns.map(function (w) {
        return '<div class="mlt-notice ' + w.cls + '">' + S.esc(w.txt) + '</div>';
      }).join("");

      var rows = [
        {
          name: t("Golden Bus + Bus/MTR + DSAT 101/102/103", "金巴＋港鐵／巴士＋101/102/103"),
          desc: t(
            "Golden Bus HK$" + c.gbTicket + " ($" + c.gbAdult + "/$" + c.gbChild + ") + HK feeder HK$" + c.hkFeederBusOrMtr + (state.useMtrAe ? " (MTR AE)" : " (" + c.route.busLabelEn + ")") + " + DSAT MOP " + c.dsatTotal + " · 2 transfers",
            "金巴 HK$" + c.gbTicket + "（$" + c.gbAdult + "/$" + c.gbChild + "）＋香港接駁 HK$" + c.hkFeederBusOrMtr + (state.useMtrAe ? "（機快）" : "（" + c.route.busLabelZh + "）") + "＋澳門巴士 MOP " + c.dsatTotal + "｜2 次轉乘"
          ),
          total: c.goldenBusTotal
        },
        {
          name: t("Golden Bus + HK & MO Feeder Taxis", "金巴＋香港及澳門兩端的士"),
          desc: t(
            "Golden Bus HK$" + c.gbTicket + " + " + c.hkTaxis + " HK taxi(s) (toll $" + c.harbourToll + ", bags $" + c.hkBagFee + ") + " + c.moTaxis + " MO taxi(s) (hub MOP " + c.moHubFee + ", bags MOP " + c.moBagFee + ") [Sim.]",
            "金巴 HK$" + c.gbTicket + "＋香港 " + c.hkTaxis + " 架的士（隧道 $" + c.harbourToll + "、行李 $" + c.hkBagFee + "）＋澳門 " + c.moTaxis + " 架的士（口岸 MOP " + c.moHubFee + "、行李 MOP " + c.moBagFee + "）[模擬]"
          ),
          total: c.gbWithTaxis
        },
        {
          name: t(
            "Cotai Water Jet (SW⇄Taipa · " + (c.isFerryClosed ? "Closed 23:00+" : (c.isFerryNightRate ? "Night" : (c.isWeekend ? "Wknd" : "Wkdy"))) + ")",
            "金光飛航（上環⇄氹仔 · " + (c.isFerryClosed ? "23:00 後停航" : (c.isFerryNightRate ? "夜航" : (c.isWeekend ? "週末" : "平日"))) + "）"
          ),
          desc: t(
            "Tickets $" + c.cwjTicketEach + "×" + c.totalPax + " + bags $" + c.cwjBags + " (" + c.bw.en + ", cash, book by 16:00 day prior) + feeder taxis [Sim.]",
            "船票 $" + c.cwjTicketEach + "×" + c.totalPax + "＋寄艙 $" + c.cwjBags + "（" + c.bw.zh + "，現金且須前一日 16:00 預約）＋兩端的士 [模擬]"
          ),
          total: c.cwjTotal,
          closed: c.isFerryClosed
        },
        {
          name: t(
            "TurboJET (SW⇄OH/Taipa · " + (c.isFerryClosed ? "Closed 23:00+" : (c.isFerryNightRate ? "Night" : (c.isWeekend ? "Wknd" : "Wkdy"))) + ")",
            "噴射飛航（上環⇄外港／氹仔 · " + (c.isFerryClosed ? "23:00 後停航" : (c.isFerryNightRate ? "夜航" : (c.isWeekend ? "週末" : "平日"))) + "）"
          ),
          desc: t(
            "Tickets $" + c.tjTicketEach + "×" + c.totalPax + " + bags $" + c.tjBags + " (" + c.bw.en + ") + feeder taxis [Sim.]",
            "船票 $" + c.tjTicketEach + "×" + c.totalPax + "＋寄艙 $" + c.tjBags + "（" + c.bw.zh + "）＋兩端的士 [模擬]"
          ),
          total: c.tjTotal,
          closed: c.isFerryClosed
        },
        {
          name: t("Mayline Direct MPV (" + c.carsNeeded + " car" + (c.carsNeeded > 1 ? "s" : "") + " · FAQ ref)", "Mayline 跨境專車（" + c.carsNeeded + " 架 · FAQ 參考）"),
          desc: t(
            "HK$" + c.route.faqRef.toLocaleString("en-US") + "×" + c.carsNeeded + " (split " + (c.splits.length ? c.splits.join("+") : "0") + ") · HK$0 night fee HK⇄MO · Tolls & free CRD incl.",
            "HK$" + c.route.faqRef.toLocaleString("en-US") + "×" + c.carsNeeded + "（拆分 " + (c.splits.length ? c.splits.join("+") : "0") + "）｜HK⇄MO 夜間 HK$0｜含橋費及免費兒童座椅"
          ),
          total: c.mpvTotal
        }
      ];

      D.getElementById("mlt-k10-tbody").innerHTML = rows.map(function (row) {
        var tot = c.totalPax === 0 ? "—" : (row.closed ? t("Closed", "停航") : S.fmtHkd(row.total));
        var per = c.totalPax === 0 || row.closed ? "—" : S.fmtHkd(row.total / c.totalPax);
        return '<tr><td><strong>' + S.esc(row.name) + '</strong></td><td>' + S.esc(row.desc) + '</td><td class="mlt-num"><strong>' + S.esc(tot) + '</strong></td><td class="mlt-num">' + S.esc(per) + '</td></tr>';
      }).join("");

      var routeName = t(c.route.labelEn, c.route.labelZh);
      var summary = en
        ? "[HK-Macau Door-to-Door Cost Unpacker · Tool:K10]\n" +
          "Route: " + routeName + " | " + state.timeBand + " | " + c.totalPax + " pax (" + state.adults + "A+" + state.children + "C) | " + state.largeBags + " large bags\n" +
          "- Golden Bus + DSAT 101/102/103: " + (c.totalPax > 0 ? S.fmtHkd(c.goldenBusTotal) + " (" + S.fmtHkd(c.goldenBusTotal / c.totalPax) + "/pax)" : "-") + "\n" +
          "- Golden Bus + feeder taxis [Sim.]: " + (c.totalPax > 0 ? S.fmtHkd(c.gbWithTaxis) : "-") + "\n" +
          "- Cotai Water Jet + bags + taxis: " + (c.isFerryClosed ? "Closed" : (c.totalPax > 0 ? S.fmtHkd(c.cwjTotal) : "-")) + "\n" +
          "- Mayline MPV (" + c.carsNeeded + " car(s), FAQ ref): " + (c.totalPax > 0 ? S.fmtHkd(c.mpvTotal) + " (" + S.fmtHkd(c.mpvTotal / c.totalPax) + "/pax, HK$0 night)" : "-") + "\n" +
          "Readout: " + pill
        : S.tx(state.locale, "", "【港澳門到門成本拆解 · Tool:K10】\n" +
          "路線：" + routeName + "｜" + c.totalPax + " 人（" + state.adults + "大" + state.children + "小）｜" + state.largeBags + " 件大箱\n" +
          "• 金巴＋巴士（101/102/103）：" + (c.totalPax > 0 ? S.fmtHkd(c.goldenBusTotal) + "（人均 " + S.fmtHkd(c.goldenBusTotal / c.totalPax) + "）" : "—") + "\n" +
          "• 金巴＋兩端的士 [模擬]：" + (c.totalPax > 0 ? S.fmtHkd(c.gbWithTaxis) : "—") + "\n" +
          "• 金光飛航＋寄艙＋兩端的士：" + (c.isFerryClosed ? "此時段停航" : (c.totalPax > 0 ? S.fmtHkd(c.cwjTotal) : "—")) + "\n" +
          "• Mayline 專車（" + c.carsNeeded + " 架 FAQ 參考）：" + (c.totalPax > 0 ? S.fmtHkd(c.mpvTotal) + "（人均 " + S.fmtHkd(c.mpvTotal / c.totalPax) + "，夜間 HK$0）" : "—") + "\n" +
          "結論：" + pill);
      D.getElementById("mlt-k10-share").value = summary;

      // Dynamic CTAs (including Car 2 when carsNeeded >= 2)
      var fromBook = t(c.route.bookFromEn, c.route.bookFromZh);
      var toBook = t("Macau", "澳門");
      var waText = t(
        "[Tool:K10] Route: " + c.route.labelEn + " | Window: " + state.timeBand + " | " + c.totalPax + " pax (" + state.adults + "A+" + state.children + "C, CRD:" + c.crdClamped + ") | Large bags: " + state.largeBags + " | Cars: " + c.carsNeeded + (c.carsNeeded > 1 ? " (" + c.splits.join("+") + ")" : ""),
        "[Tool:K10] 路線：" + c.route.labelZh + "｜時段：" + state.timeBand + "｜" + c.totalPax + "人（" + state.adults + "大" + state.children + "小，安全椅:" + c.crdClamped + "）｜大箱：" + state.largeBags + "｜需車數：" + c.carsNeeded + (c.carsNeeded > 1 ? "（" + c.splits.join("+") + "）" : "")
      );

      var ctaHtml =
        '<button type="button" class="mlt-btn mlt-btn-secondary" id="mlt-k10-copy">' + S.esc(t("Copy Summary", "複製摘要")) + '</button>' +
        '<button type="button" class="mlt-btn mlt-btn-secondary" id="mlt-k10-print">' + S.esc(t("Print / PDF", "列印／PDF")) + '</button>';

      if (c.totalPax === 0) {
        ctaHtml += '<span class="mlt-btn mlt-btn-primary mlt-btn-disabled" aria-disabled="true">' + S.esc(t("Add ≥1 passenger to quote", "請先輸入最少 1 位乘客")) + '</span>';
      } else if (c.carsNeeded === 1) {
        var u1 = S.buildBookUrl({ locale: state.locale, toolId: TOOL_ID, campaign: CAMPAIGN, mode: "transfer", from: fromBook, to: toBook, pax: c.splits[0] });
        ctaHtml += '<a class="mlt-btn mlt-btn-primary" data-k10-book="single" href="' + S.esc(u1) + '" rel="noopener">' + S.esc(t("Check Live Quote (" + S.bookLabel(state.locale) + ")", "前往即時查價（" + S.bookLabel(state.locale) + "）")) + '</a>';
      } else if (c.canSplit && c.splits.length > 1) {
        var uC1 = S.buildBookUrl({ locale: state.locale, toolId: TOOL_ID, campaign: CAMPAIGN, mode: "transfer", from: fromBook, to: toBook, pax: Math.min(6, c.splits[0]) });
        var uC2 = S.buildBookUrl({ locale: state.locale, toolId: TOOL_ID, campaign: CAMPAIGN, mode: "transfer", from: fromBook, to: toBook, pax: Math.min(6, c.splits[1]) });
        ctaHtml += '<a class="mlt-btn mlt-btn-primary" data-k10-book="car1" href="' + S.esc(uC1) + '" rel="noopener">' + S.esc(t("Quote Car 1 (" + c.splits[0] + " pax)", "查價 Car 1（" + c.splits[0] + " 人）")) + '</a>';
        ctaHtml += '<a class="mlt-btn mlt-btn-secondary" data-k10-book="car2" href="' + S.esc(uC2) + '" rel="noopener">' + S.esc(t("Quote Car 2 (" + c.splits[1] + " pax)", "查價 Car 2（" + c.splits[1] + " 人）")) + '</a>';
      } else {
        ctaHtml += '<span class="mlt-hint">' + S.esc(t("Luggage exceeds 1 MPV for a solo/small party — confirm large-trunk or extra luggage car via WhatsApp.", "行李超出單車上限且人數不足分車，請先透過 WhatsApp 確認大尾箱或行李車方案。")) + '</span>';
      }
      ctaHtml += '<a class="mlt-btn mlt-btn-wa" id="mlt-k10-wa" href="' + S.esc(S.buildWaUrl(waText)) + '" rel="noopener">' + S.esc(t("WhatsApp [Tool:K10]", "WhatsApp 查詢 [Tool:K10]")) + '</a>';

      var ctaBox = D.getElementById("mlt-k10-ctas");
      ctaBox.innerHTML = ctaHtml;

      D.getElementById("mlt-k10-copy").addEventListener("click", function () {
        var ta = D.getElementById("mlt-k10-share");
        S.copyText(ta.value, ta, function (ok) {
          var stEl = D.getElementById("mlt-k10-cstatus");
          stEl.className = ok ? "mlt-status" : "mlt-status is-warn";
          stEl.textContent = ok
            ? t("Summary copied to clipboard.", "已複製摘要到剪貼簿。")
            : t("Auto-copy unavailable — select the summary box above and press Ctrl/Cmd+C.", "無法自動複製，請選取上方文字框手動複製。");
        });
        S.emit(TOOL_ID, "ml_tool_interact", { action: "copy_summary", verdict: c.verdictKey });
      });
      D.getElementById("mlt-k10-print").addEventListener("click", function () {
        S.emit(TOOL_ID, "ml_tool_interact", { action: "print_summary", verdict: c.verdictKey });
        if (typeof W.print === "function") W.print();
      });
      var bLinks = ctaBox.querySelectorAll("[data-k10-book]");
      for (var bi = 0; bi < bLinks.length; bi++) {
        bLinks[bi].addEventListener("click", function () {
          S.emit(TOOL_ID, "ml_tool_cta_book", { mode: "transfer", car: this.getAttribute("data-k10-book"), verdict: c.verdictKey, route: state.route, pax: c.totalPax, cars: c.carsNeeded });
        });
      }
      D.getElementById("mlt-k10-wa").addEventListener("click", function () {
        S.emit(TOOL_ID, "ml_tool_cta_whatsapp", { verdict: c.verdictKey, route: state.route, pax: c.totalPax, cars: c.carsNeeded });
      });

      var salert = D.getElementById("mlt-k10-salert");
      if (state.saveErr === "save") {
        salert.classList.remove("mlt-hidden");
        salert.textContent = t("Browser blocked saving inputs (active for this session only).", "瀏覽器封鎖本機儲存，本次輸入僅於當前頁面有效。");
      } else {
        salert.classList.add("mlt-hidden");
        salert.textContent = "";
      }
    }

    function readInputs(actionName) {
      function num(id, max) {
        var n = parseInt(D.getElementById(id).value, 10);
        if (isNaN(n) || n < 0) n = 0;
        return Math.min(max, n);
      }
      state.route = D.getElementById("mlt-k10-route").value;
      state.adults = num("mlt-k10-adults", 20);
      state.children = num("mlt-k10-children", 20);
      state.crdKids = num("mlt-k10-crd", 20);
      state.largeBags = num("mlt-k10-bags", 24);
      state.timeBand = D.getElementById("mlt-k10-time").value;
      state.dayType = D.getElementById("mlt-k10-daytype").value;
      state.bagWeight = D.getElementById("mlt-k10-bw").value;
      state.useCrossHarbour = !!D.getElementById("mlt-k10-harbour").checked;
      state.useMtrAe = !!D.getElementById("mlt-k10-mtr").checked;
      state.needMacauPass = !!D.getElementById("mlt-k10-pass").checked;
      state.hkTaxiEst = num("mlt-k10-hktaxi", 1500);
      state.moTaxiEst = num("mlt-k10-motaxi", 600);
      state.activePreset = "";
      persist();
      renderOutput();
      var c = compute(state);
      S.emit(TOOL_ID, "ml_tool_interact", { action: actionName, verdict: c.verdictKey, route: state.route, pax: c.totalPax, cars: c.carsNeeded });
    }

    function bindControls() {
      var ids = ["mlt-k10-route", "mlt-k10-adults", "mlt-k10-children", "mlt-k10-crd", "mlt-k10-bags", "mlt-k10-time", "mlt-k10-daytype", "mlt-k10-bw", "mlt-k10-harbour", "mlt-k10-mtr", "mlt-k10-pass", "mlt-k10-hktaxi", "mlt-k10-motaxi"];
      for (var i = 0; i < ids.length; i++) {
        (function (id) {
          var el = D.getElementById(id);
          if (!el) return;
          var ev = el.tagName === "INPUT" && el.type === "number" ? "input" : "change";
          el.addEventListener(ev, function () {
            if (id === "mlt-k10-route") {
              var rt = ROUTES[el.value];
              if (rt) {
                D.getElementById("mlt-k10-harbour").checked = rt.crossHarbourDefault;
                D.getElementById("mlt-k10-hktaxi").value = String(rt.hkTaxiDefault);
                D.getElementById("mlt-k10-motaxi").value = String(rt.moTaxiDefault);
              }
            }
            readInputs("change_" + id.replace("mlt-k10-", ""));
          });
        })(ids[i]);
      }

      var pBtns = host.querySelectorAll("[data-k10-preset]");
      for (var j = 0; j < pBtns.length; j++) {
        pBtns[j].addEventListener("click", function () {
          var pk = this.getAttribute("data-k10-preset");
          var p = PRESETS[pk];
          if (!p) return;
          for (var k in p.v) if (Object.prototype.hasOwnProperty.call(p.v, k)) state[k] = p.v[k];
          state.activePreset = pk;
          syncControls();
          persist();
          renderOutput();
          var c = compute(state);
          S.emit(TOOL_ID, "ml_tool_interact", { action: "preset_" + pk, verdict: c.verdictKey, pax: c.totalPax, cars: c.carsNeeded });
        });
      }

      D.getElementById("mlt-k10-save").addEventListener("change", function () {
        state.saveOptIn = !!this.checked;
        if (state.saveOptIn) persist();
        else { S.safeClear(STORAGE_KEY); state.saveErr = ""; }
        renderOutput();
      });
      D.getElementById("mlt-k10-clear").addEventListener("click", function () {
        state.saveOptIn = false;
        state.saveErr = "";
        S.safeClear(STORAGE_KEY);
        syncControls();
        renderOutput();
        var stEl = D.getElementById("mlt-k10-cstatus");
        if (stEl) { stEl.className = "mlt-status"; stEl.textContent = t("Saved inputs cleared.", "已清除本機紀錄。"); }
      });
    }

    buildShell();
    syncControls();
    renderOutput();
  }

  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();
})(window, document);
