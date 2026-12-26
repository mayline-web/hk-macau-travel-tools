/* Tool D01 — Ferry Wins vs Golden Bus vs Private Car Comparator (Scoped)
   Uses compliant labels, optional HK$200 arrival-hall sign disclosure, Macau DSAT 101/102,
   multi-vehicle luggage scaling, adult-supervision safety guard, reactive CTA bar, EN/繁中/简中. */
(function (W, D) {
  "use strict";

  var S = W.MLToolShared;
  var ROOT_ID = "ml-tool-d01";
  var TOOL_ID = "D01";
  var CAMPAIGN = "ferry_vs_bridge_vs_car";

  var PRESETS = [
    { id: "couple_sw", en: "2 Pax · Sheung Wan → Grand Lisboa (Ferry)", zh: "2 人 · 上環 → 新葡京（渡輪勝）", v: { start: "sw", target: "peninsula", slot: "wkdy_day", season: "oct_jan", adults: 2, kids: 0, infants: 0, sen60: 0, sen65: 0, bagCabin: 2, bagLarge: 0, bagGolf: 0, bag23cm: false, seasick: false, t8: false, useTaxi: false, missedPrevDay: false } },
    { id: "fam_tst", en: "4A+2C · TST → Venetian 18:00 (MPV Flips)", zh: "4 大 2 小 · 尖沙咀 → 威尼斯人（專車反超）", v: { start: "tst", target: "cotai_east", slot: "eve_1710", season: "oct_jan", adults: 4, kids: 2, infants: 0, sen60: 0, sen65: 0, bagCabin: 0, bagLarge: 6, bagGolf: 0, bag23cm: false, seasick: false, t8: false, useTaxi: false, missedPrevDay: false } },
    { id: "seasick", en: "2 Pax · Seasick · Sheung Wan → Cotai (Bus)", zh: "2 人 · 易暈船 · 上環 → 路氹（金巴勝）", v: { start: "sw", target: "cotai_east", slot: "wkdy_day", season: "oct_jan", adults: 2, kids: 0, infants: 0, sen60: 0, sen65: 0, bagCabin: 2, bagLarge: 0, bagGolf: 0, bag23cm: false, seasick: true, t8: false, useTaxi: false, missedPrevDay: false } },
    { id: "shekou", en: "2 Pax · Shekou → Outer Harbour (Wknd)", zh: "2 人 · 蛇口 → 外港碼頭（週末）", v: { start: "shekou", target: "peninsula", slot: "wknd_day", season: "oct_jan", adults: 2, kids: 0, infants: 0, sen60: 0, sen65: 0, bagCabin: 2, bagLarge: 0, bagGolf: 0, bag23cm: false, seasick: false, t8: false, useTaxi: true, missedPrevDay: false } },
    { id: "hkia_late", en: "4 Pax · HKIA Late 23:30 → Cotai", zh: "4 人 · 港機場 23:30 深夜 → 路氹", v: { start: "hkia", target: "cotai_east", slot: "late_night", season: "oct_jan", adults: 4, kids: 0, infants: 0, sen60: 0, sen65: 0, bagCabin: 2, bagLarge: 2, bagGolf: 0, bag23cm: false, seasick: false, t8: false, useTaxi: true, missedPrevDay: false } }
  ];

  var PIER_DATA = [
    { id: "outer", nameEn: "Outer Harbour (TurboJET / Shekou)", nameZh: "外港碼頭（噴射飛航／蛇口）", peninsula: "~2.3–3 km · ~MOP 30–40", cotai_east: "~8–10 km · ~MOP 65–80", cotai_west: "~8–10 km · ~MOP 65–85", noteEn: "Resort shuttles 09:30–22:00", noteZh: "發財車約 09:30–22:00" },
    { id: "taipa", nameEn: "Taipa Ferry Terminal (CWJ)", nameZh: "氹仔碼頭（金光飛航）", peninsula: "~8–9 km · ~MOP 65–80 (+8)", cotai_east: "~4–7 km · ~MOP 45–60 (+8)", cotai_west: "~4–7 km · ~MOP 50–65 (+8)", noteEn: "Resort shuttles 09:00–23:00", noteZh: "發財車約 09:00–23:00" },
    { id: "hzmb", nameEn: "HZMB Macau Port (Golden Bus)", nameZh: "港珠澳大橋澳門口岸（金巴）", peninsula: "~6–8 km · ~MOP 55–70 (+8)", cotai_east: "~10–12 km · ~MOP 85–105 (+8)", cotai_west: "~10–12 km · ~MOP 85–110 (+8)", noteEn: "Zone C shuttles + DSAT 101 (24h) / 102 MOP 6", noteZh: "C 區發財車＋DSAT 101（24h）／102（MOP 6）" }
  ];

  var MO_TAXI_BASE = {
    outer: { peninsula: 35, cotai_east: 72, cotai_west: 75, old_taipa: 68 },
    taipa: { peninsula: 72, cotai_east: 52, cotai_west: 56, old_taipa: 48 },
    hzmb: { peninsula: 62, cotai_east: 95, cotai_west: 98, old_taipa: 90 }
  };

  function computeTaxiMacau(port, target, totalPax, totalBags) {
    var cars = Math.max(1, Math.ceil(totalPax / 4), totalBags > 0 ? Math.ceil(totalBags / 3) : 1);
    var surcharge = (port === "taipa" || port === "hzmb") ? 8 : 0;
    return { cars: cars, total: cars * (MO_TAXI_BASE[port][target] + surcharge) + totalBags * 3 };
  }

  function fmtDec(v) {
    var r = Math.round(v * 10) / 10;
    return "HK$" + (r % 1 === 0 ? r.toLocaleString("en-US") : r.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 }));
  }

  function mount() {
    var host = D.getElementById(ROOT_ID);
    if (!host || !S) return;

    var locale = S.detectLocale(host);
    var activePreset = "couple_sw";
    var hasInteracted = false;

    function t(enStr, zhHkStr) { return S.tx(locale, enStr, zhHkStr); }

    function num(id) { return Math.max(0, parseInt(D.getElementById(id).value, 10) || 0); }

    function readState() {
      var adults = num("mlt-d01-adults"), kids = num("mlt-d01-kids"), infants = num("mlt-d01-infants");
      var sen60 = num("mlt-d01-sen60"), sen65 = num("mlt-d01-sen65");
      if (adults + kids + infants + sen60 + sen65 === 0) {
        adults = 1;
        D.getElementById("mlt-d01-adults").value = "1";
      }
      return {
        start: D.getElementById("mlt-d01-start").value,
        target: D.getElementById("mlt-d01-target").value,
        slot: D.getElementById("mlt-d01-slot").value,
        season: D.getElementById("mlt-d01-season").value,
        adults: adults, kids: kids, infants: infants, sen60: sen60, sen65: sen65,
        bagCabin: num("mlt-d01-bcabin"), bagLarge: num("mlt-d01-blarge"), bagGolf: num("mlt-d01-bgolf"),
        bag23cm: !!D.getElementById("mlt-d01-b23").checked,
        seasick: !!D.getElementById("mlt-d01-seasick").checked,
        t8: !!D.getElementById("mlt-d01-t8").checked,
        useTaxi: !!D.getElementById("mlt-d01-taxi").checked,
        missedPrevDay: !!D.getElementById("mlt-d01-missed").checked
      };
    }

    function applyValues(v) {
      D.getElementById("mlt-d01-start").value = v.start;
      D.getElementById("mlt-d01-target").value = v.target;
      D.getElementById("mlt-d01-slot").value = v.slot;
      D.getElementById("mlt-d01-season").value = v.season;
      D.getElementById("mlt-d01-adults").value = String(v.adults);
      D.getElementById("mlt-d01-kids").value = String(v.kids);
      D.getElementById("mlt-d01-infants").value = String(v.infants);
      D.getElementById("mlt-d01-sen60").value = String(v.sen60);
      D.getElementById("mlt-d01-sen65").value = String(v.sen65);
      D.getElementById("mlt-d01-bcabin").value = String(v.bagCabin);
      D.getElementById("mlt-d01-blarge").value = String(v.bagLarge);
      D.getElementById("mlt-d01-bgolf").value = String(v.bagGolf);
      D.getElementById("mlt-d01-b23").checked = !!v.bag23cm;
      D.getElementById("mlt-d01-seasick").checked = !!v.seasick;
      D.getElementById("mlt-d01-t8").checked = !!v.t8;
      D.getElementById("mlt-d01-taxi").checked = !!v.useTaxi;
      D.getElementById("mlt-d01-missed").checked = !!v.missedPrevDay;
    }

    function calculate(s) {
      var totalPax = s.adults + s.kids + s.infants + s.sen60 + s.sen65;
      var adultsTotal = s.adults + s.sen60 + s.sen65;
      var paidFerryPax = s.adults + s.kids + s.sen60 + s.sen65;
      var totalBags = s.bagCabin + s.bagLarge + s.bagGolf;
      var tstCars = Math.max(1, Math.ceil(totalPax / 4), totalBags > 0 ? Math.ceil(totalBags / 3) : 1);
      var tstToSwTaxi = tstCars * 190 + (s.bagLarge + s.bagGolf + Math.max(0, s.bagCabin - totalPax)) * 6;
      var tstToSwMtr = adultsTotal * 10.6 + s.kids * 5.3;

      var tj = { id: "tj", name: s.start === "shekou" ? t("Macau–Shekou Ferry", "蛇口↔澳門渡輪") : t("TurboJET (Outer Harbour)", "噴射飛航（外港碼頭）"), available: true, total: 0, lines: [], flags: [], duration: "", unavailableReason: "" };
      var cwj = { id: "cwj", name: t("Cotai Water Jet (Taipa)", "金光飛航（氹仔碼頭）"), available: true, total: 0, lines: [], flags: [], duration: "", unavailableReason: "" };
      var bus = { id: "bus", name: t("HZMB Golden Bus + Feeders", "港珠澳金巴＋公共交通"), available: true, total: 0, lines: [], flags: [], duration: "", unavailableReason: "" };
      var car = { id: "car", name: t("Private Cross-Border MPV", "跨境七座 MPV 專車"), available: true, totalLow: 0, totalHigh: 0, lines: [], flags: [], duration: "" };

      if (s.t8) {
        tj.flags.push({ t: "is-stop", txt: t("SUSPENDED under Typhoon Signal No. 8+.", "八號或以上風球停航。") });
        cwj.flags.push({ t: "is-stop", txt: t("SUSPENDED under Typhoon Signal No. 8+.", "八號或以上風球停航。") });
        bus.flags.push({ t: "is-stop", txt: t("SUSPENDED / bridge closed under Signal No. 8+.", "八號風球大橋封閉停駛，並非避風替代。") });
        car.flags.push({ t: "is-stop", txt: t("Road bridge subject to closure under Signal No. 8+. Wait for official reopening.", "八號風球大橋封閉，專車亦須待官方重開後方可出車。") });
      }

      // 1. TurboJET / Shekou
      if (s.start === "hkia") {
        tj.available = false;
        tj.unavailableReason = t("HKIA–Macau direct boat is not scheduled.", "香港機場直達外港渡輪無常規班次。");
        tj.flags.push({ t: "is-stop", txt: tj.unavailableReason });
      } else if (s.start === "shekou") {
        var isWknd = s.slot === "wknd_day";
        if (s.slot === "late_night") {
          tj.available = false;
          tj.unavailableReason = t("Only 2 sailings/day (11:00 & 16:30).", "每日僅兩班（11:00／16:30），無夜航。");
          tj.flags.push({ t: "is-stop", txt: tj.unavailableReason });
        } else {
          var adSk = isWknd ? 275 : 215, kdSk = isWknd ? 135 : 130;
          var tktSk = adultsTotal * adSk + s.kids * kdSk;
          var bagSk = (s.bagLarge + s.bagGolf) * 35;
          tj.lines.push([t("Shekou→Outer Harbour", "蛇口→外港船票"), S.fmtHkd(tktSk)]);
          if (bagSk > 0) tj.lines.push([t("Checked bags est.", "託運行李估算"), S.fmtHkd(bagSk)]);
          var moTxSk = s.useTaxi ? computeTaxiMacau("outer", s.target, totalPax, totalBags) : { cars: 0, total: 0 };
          tj.lines.push([s.useTaxi ? t("Macau taxi (" + moTxSk.cars + " car)", "澳門的士（" + moTxSk.cars + "車）") : t("Macau resort shuttle", "澳門酒店發財車"), S.fmtHkd(moTxSk.total)]);
          tj.total = tktSk + bagSk + moTxSk.total;
          tj.duration = t("~1h 45m–2h 15m [Sim.]", "約 1h45–2h15 [估算]");
        }
      } else if (s.slot === "late_night") {
        tj.available = false;
        tj.unavailableReason = t("Last Sheung Wan sailing is 22:30.", "上環尾班船 22:30，深夜無船。");
        tj.flags.push({ t: "is-stop", txt: tj.unavailableReason });
      } else {
        var tjBase = s.slot === "wkdy_night" ? 242 : (s.slot === "wknd_day" ? 212 : 194);
        var tjConc = s.kids + s.sen65;
        var tjTicket = paidFerryPax * tjBase - tjConc * 18;
        if (s.start === "tst") {
          if (totalBags > paidFerryPax || s.kids > 0 || s.sen65 > 0) {
            tj.lines.push([t("TST→Sheung Wan taxi (" + tstCars + "×)", "尖沙咀→上環的士（" + tstCars + "車）"), S.fmtHkd(tstToSwTaxi)]);
            tj.total += tstToSwTaxi;
            tj.flags.push({ t: "is-stop", txt: t("NO Macau ferry from TST China Ferry Terminal! Must cross harbour to Sheung Wan.", "尖沙咀中港城已無常規往澳門渡輪，必須過海到上環信德中心登船！") });
          } else {
            tj.lines.push([t("TST→Sheung Wan MTR", "尖沙咀→上環港鐵"), fmtDec(tstToSwMtr)]);
            tj.total += tstToSwMtr;
          }
        }
        tj.lines.push([t("Ferry tickets", "船票總計"), S.fmtHkd(tjTicket)]);
        if (s.slot === "eve_1710") tj.flags.push({ t: "is-ok", txt: t("TurboJET night fare starts 18:30 — saves HK$48/pax vs CWJ at 18:00.", "噴射飛航夜航 18:30 起計，18:00 班次每人比金光飛航省 HK$48。") });
        var excessCab = Math.max(0, s.bagCabin - paidFerryPax);
        var forced23 = s.bag23cm ? Math.min(s.bagCabin, paidFerryPax) : 0;
        var tjBag = (excessCab + forced23) * 35 + s.bagLarge * 45 + s.bagGolf * 35;
        if (tjBag > 0) tj.lines.push([t("Checked bags ($35/$45)", "託運行李（$35/$45）"), S.fmtHkd(tjBag)]);
        var moTx = s.useTaxi ? computeTaxiMacau("outer", s.target, totalPax, totalBags) : { cars: 0, total: 0 };
        tj.lines.push([s.useTaxi ? t("Macau taxi (" + moTx.cars + " car)", "澳門的士（" + moTx.cars + "車）") : t("Resort shuttle", "酒店發財車"), S.fmtHkd(moTx.total)]);
        tj.total += tjTicket + tjBag + moTx.total;
        tj.duration = s.start === "tst" ? t("~2h 15m–2h 40m [Sim.]", "約 2h15–2h40 [估算]") : t("~1h 35m–1h 55m [Sim.]", "約 1h35–1h55 [估算]");
      }

      // 2. Cotai Water Jet
      if (s.start === "hkia" || s.start === "shekou" || s.slot === "late_night") {
        cwj.available = false;
        cwj.unavailableReason = s.start === "hkia"
          ? t("SkyPier Taipa boat unavailable.", "香港機場直達氹仔船暫停。")
          : (s.start === "shekou" ? t("CWJ does not serve Shekou.", "金光飛航不營運蛇口航線。") : t("Last Sheung Wan→Taipa sailing is 22:30.", "上環往氹仔尾班 22:30。"));
        cwj.flags.push({ t: "is-stop", txt: cwj.unavailableReason });
      } else {
        var cwjNight = s.slot === "wkdy_night" || s.slot === "eve_1710";
        var cwjBase = cwjNight ? 242 : (s.slot === "wknd_day" ? 209 : 192);
        var cwjConc = s.kids + s.sen60 + s.sen65;
        var cwjTicket = paidFerryPax * cwjBase - cwjConc * 20;
        if (s.start === "tst") {
          if (totalBags > paidFerryPax || s.kids > 0 || s.sen65 > 0) {
            cwj.lines.push([t("TST→Sheung Wan taxi (" + tstCars + "×)", "尖沙咀→上環的士（" + tstCars + "車）"), S.fmtHkd(tstToSwTaxi)]);
            cwj.total += tstToSwTaxi;
            cwj.flags.push({ t: "is-stop", txt: t("NO Macau ferry from TST — haul bags to Sheung Wan.", "中港城無船，須搬箱過海上環。") });
          } else {
            cwj.lines.push([t("TST→Sheung Wan MTR", "尖沙咀→上環港鐵"), fmtDec(tstToSwMtr)]);
            cwj.total += tstToSwMtr;
          }
        }
        cwj.lines.push([t("Ferry tickets", "船票總計"), S.fmtHkd(cwjTicket)]);
        if (s.slot === "eve_1710") {
          cwj.flags.push({ t: "is-stop", txt: t("Seasonal night cutoff hits earlier (17:10–18:00) → HK$242 night rate.", "金光飛航按季節提早進夜航價（17:10–18:00 即收 HK$242）。") });
        }
        var cwjBag = Math.max(0, s.bagCabin - paidFerryPax) * 25 + (s.bagLarge + s.bagGolf) * 35;
        if (cwjBag > 0) {
          cwj.lines.push([t("Checked bags ($25/$35)", "託運行李（$25/$35）"), S.fmtHkd(cwjBag)]);
          cwj.flags.push({ t: s.missedPrevDay ? "is-stop" : "is-warn", txt: s.missedPrevDay ? t("Missed day-before 16:00 check-in reservation cutoff!", "已過前一日 16:00 託運預約截止！") : t("Reserve CWJ checked bags by 16:00 the day before.", "金光飛航託運行李須於前一日 16:00 前預約。") });
        }
        var moTxC = s.useTaxi ? computeTaxiMacau("taipa", s.target, totalPax, totalBags) : { cars: 0, total: 0 };
        cwj.lines.push([s.useTaxi ? t("Macau taxi (" + moTxC.cars + " car, +MOP 8)", "澳門的士（＋MOP 8）") : t("Resort shuttle", "酒店發財車"), S.fmtHkd(moTxC.total)]);
        cwj.total += cwjTicket + cwjBag + moTxC.total;
        cwj.duration = s.start === "tst" ? t("~2h 15m–2h 40m [Sim.]", "約 2h15–2h40 [估算]") : t("~1h 30m–1h 50m [Sim.]", "約 1h30–1h50 [估算]");
      }

      // 3. HZMB Golden Bus (Macau DSAT routes 101/102)
      if (s.start === "shekou") {
        bus.available = false;
        bus.unavailableReason = t("No direct Golden Bus feeder from Shekou.", "蛇口無直達金巴接駁，須先過境香港或經珠海。");
        bus.flags.push({ t: "is-warn", txt: bus.unavailableReason });
      } else {
        var gbDay = s.slot !== "late_night";
        var gbFare = (s.adults + s.sen60) * (gbDay ? 65 : 70) + (s.kids + s.sen65) * (gbDay ? 33 : 35);
        var hkFeeder = s.start === "sw" ? (adultsTotal * 41.9 + s.kids * 20.95)
          : (s.start === "tst" ? (adultsTotal * 34.6 + s.kids * 17.3) : (adultsTotal * 9.8 + s.kids * 4.9));
        var hkFeedLbl = s.start === "sw" ? "Citybus A11 → HZMB" : (s.start === "tst" ? "Citybus A21 → HZMB" : "HKIA B4 → HZMB");
        var extraBusBags = Math.max(0, totalBags - paidFerryPax);
        var busBagCost = extraBusBags * 33;
        var moLastMile = 0, moLastLbl = t("Free Zone C shuttle (or DSAT 101/102 MOP 6)", "免費 C 區發財車（或 101／102 巴士 MOP 6）");
        if (s.useTaxi) {
          var moTxB = computeTaxiMacau("hzmb", s.target, totalPax, totalBags);
          moLastMile = moTxB.total;
          moLastLbl = t("Macau taxi (" + moTxB.cars + " car, +MOP 8)", "澳門的士（" + moTxB.cars + "車＋MOP 8）");
        } else if (s.slot === "late_night") {
          moLastMile = paidFerryPax * 6;
          moLastLbl = t("DSAT 101 24h bus (MOP 6; shuttles closed)", "DSAT 101 通宵巴士（MOP 6；發財車已收）");
          bus.flags.push({ t: "is-warn", txt: t("Free hotel shuttles close ~22:00–23:00. After midnight use DSAT 101 (Peninsula) or Macau taxi to Cotai.", "酒店發財車約 22:00–23:00 收車；午夜後僅 101 通宵往半島，往路氹須搭的士。") });
        }
        bus.lines.push([hkFeedLbl, fmtDec(hkFeeder)]);
        bus.lines.push([t("Golden Bus (" + (gbDay ? "day $65/$33" : "night $70/$35") + ")", "金巴（" + (gbDay ? "日間 $65/$33" : "深夜 $70/$35") + "）"), S.fmtHkd(gbFare)]);
        if (busBagCost > 0) bus.lines.push([t("Extra bags (" + extraBusBags + "×HK$33)", "超件行李（" + extraBusBags + "×$33）"), S.fmtHkd(busBagCost)]);
        bus.lines.push([moLastLbl, S.fmtHkd(moLastMile)]);
        bus.total = hkFeeder + gbFare + busBagCost + moLastMile;
        bus.duration = s.start === "hkia" ? t("~1h 25m–1h 55m [Sim.]", "約 1h25–1h55 [估算]") : t("~2h 15m–2h 55m [Sim.]", "約 2h15–2h55 [估算]");
        if (s.bagLarge > 0) bus.flags.push({ t: "is-stop", txt: t("Weight check: 20–30 kg bags exceed Golden Bus 20 kg cap (76×51×32 cm).", "限重風險：20–30 kg 大箱超金巴 20 kg 上限，現場可能拒載。") });
        bus.flags.push({ t: "is-ok", txt: t("24/7 smooth road via HZMB bridge — zero seasickness.", "24 小時大橋陸路，完全不暈船。") });
      }

      // 4. Private Cross-Border MPV (FIXED: bagLarge > 4 scales carsNeeded; NO false meet-and-greet inside $1,600 floor; adults < cars check!)
      var sp = S.splitCars(totalPax, s.bagLarge);
      var carsNeeded = sp.cars;
      var adultShortage = adultsTotal < carsNeeded;
      if (s.start === "shekou") {
        car.totalLow = carsNeeded * 1550;
        car.totalHigh = carsNeeded * 1900;
        car.lines.push([t("Mayline ref. (Shenzhen⇄Macau ×" + carsNeeded + ")", "深圳⇄澳門參考（" + carsNeeded + " 車）"), S.fmtHkd(car.totalLow) + "–" + S.fmtHkd(car.totalHigh) + "+"]);
        car.flags.push({ t: "is-warn", txt: t("Mainland leg uses partner dispatch. Confirm live quote & plate rules.", "內地段由合規合作車隊調度，請先核實實時報價。") });
      } else if (s.start === "hkia") {
        var mgFee = Number(S.fact("meet-greet.hk", 200)) || 200;
        var nHkMo = Number(S.fact("night.surcharge.hk-macau", 0)) || 0;
        car.totalLow = carsNeeded * Number(S.fact("price.hk-airport-macau.dynamic.from", 1600));
        car.totalHigh = carsNeeded * Number(S.fact("price.hk-airport-macau.dynamic.to", 2500));
        car.lines.push([t("Mayline ref. (HKIA⇄Macau ×" + carsNeeded + ")", "香港機場⇄澳門參考（" + carsNeeded + " 車）"), S.fmtHkd(car.totalLow) + "–" + S.fmtHkd(car.totalHigh)]);
        car.lines.push([t("Optional arrival-hall sign meet", "可選接機大堂舉牌服務"), t("+HK$" + mgFee + "/car", "另加 HK$" + mgFee + "／車")]);
        car.flags.push({ t: "is-ok", txt: t("HK⇄MO night surcharge: HK$" + nHkMo + ". Flat per car incl. bridge tolls (optional arrival-hall meet-and-greet sign HK$" + mgFee + " add-on).", "港澳線深夜附加費 HK$" + nHkMo + "；每車一口價含大橋路費，接機大堂舉牌另加 HK$" + mgFee + " 可選。") });
      } else {
        var nHkMoCity = Number(S.fact("night.surcharge.hk-macau", 0)) || 0;
        car.totalLow = carsNeeded * Number(S.fact("price.hk-city-macau.dynamic.from", 1900));
        car.totalHigh = carsNeeded * Number(S.fact("price.hk-city-macau.dynamic.to", 2900));
        car.lines.push([t("Mayline ref. (Urban HK⇄Macau ×" + carsNeeded + ")", "香港市區⇄澳門參考（" + carsNeeded + " 車）"), S.fmtHkd(car.totalLow) + "–" + S.fmtHkd(car.totalHigh)]);
        car.flags.push({ t: "is-ok", txt: t("HK⇄MO night surcharge: HK$" + nHkMoCity + ". Flat per car (max 6 pax & max 4×28\" bags/car) incl. HZMB & tunnel tolls.", "港澳線深夜附加費 HK$" + nHkMoCity + "，每車限 6 人／大尾箱上限 4×28 吋箱，含大橋及隧道費。") });
      }
      car.duration = s.start === "hkia" ? t("~55–85 min door-to-door [Sim.]", "約 55–85 分鐘點對點 [估算]") : t("~1h 15m–1h 45m [Sim.]", "約 1h15–1h45 [估算]");
      if (carsNeeded > 1) {
        car.flags.push({ t: "is-stop", txt: t("Requires " + carsNeeded + " MPVs (" + totalPax + " pax, " + s.bagLarge + "×28\" bags). Book Car 1 (" + sp.splits[0] + " pax) & Car 2 (" + sp.splits[1] + " pax) separately.", "須派 " + carsNeeded + " 架 MPV（" + totalPax + " 人、" + s.bagLarge + " 件大箱），請分別預訂 Car 1（" + sp.splits[0] + " 人）與 Car 2（" + sp.splits[1] + " 人）。") });
      }
      if (adultShortage) {
        car.flags.push({ t: "is-stop", txt: t("Supervision check: Only " + adultsTotal + " adult(s) across " + carsNeeded + " vehicles — confirm adult supervision per vehicle via WhatsApp before booking.", "成人陪同警示：僅 " + adultsTotal + " 位成人分乘 " + carsNeeded + " 架車，下單前請先經 WhatsApp 確認每車成人陪同或調整行李。") });
      }
      car.flags.push({ t: "is-warn", txt: t("Border wait times & stay-in-car eligibility vary by passport/visa and day-of-travel port control.", "通關時間與能否隨車過關視護照簽證及當日口岸安排而定。") });

      // Honest verdict (Zero-car first!)
      var publicOpts = [tj, cwj, bus].filter(function (o) { return o.available; });
      var lowestPublic = publicOpts.length ? publicOpts.reduce(function (a, b) { return a.total <= b.total ? a : b; }) : null;
      var ferries = [tj, cwj].filter(function (o) { return o.available; });
      var pickedFerry = ferries.length ? ferries.reduce(function (a, b) {
        if (Math.abs(a.total - b.total) <= 25 && s.target === "peninsula") return a.id === "tj" ? a : b;
        if (Math.abs(a.total - b.total) <= 25 && s.target !== "peninsula") return a.id === "cwj" ? a : b;
        return a.total <= b.total ? a : b;
      }) : null;

      var verdict = { cls: "is-ok", tag: "", title: "", body: "", winnerId: "" };
      if (s.t8) {
        verdict.cls = "is-stop";
        verdict.tag = t("SIGNAL NO. 8+ STOP", "八號風球停運警示");
        verdict.title = t("Stop — Both Ferries and HZMB Bridge Are Suspended", "暫停出發——渡輪與港珠澳大橋均封閉停駛");
        verdict.body = t("Do not head to Shun Tak, Taipa, or the HZMB Port. Wait for official observatory downgrade and reopening notices.", "切勿前往碼頭或大橋口岸，請等待官方降級與重開公告。");
      } else if (s.seasick) {
        if (bus.available && bus.total * 1.4 < car.totalLow) {
          verdict.cls = "is-warn";
          verdict.tag = t("SKIP PRIVATE CAR · GOLDEN BUS", "免包車 · 金巴勝出");
          verdict.title = t("Take the HZMB Golden Bus (~" + S.fmtHkd(bus.total) + ") — Skip Boat & Car", "改搭港珠澳金巴（約 " + S.fmtHkd(bus.total) + "）——既不暈船也省車資");
          verdict.body = t("Golden Bus uses the exact same smooth bridge for " + S.fmtHkd(car.totalLow - bus.total) + "+ less than a private MPV's floor price.", "金巴走同一條平穩大橋，比專車底價省至少 " + S.fmtHkd(car.totalLow - bus.total) + "。");
          verdict.winnerId = "bus";
        } else {
          verdict.cls = "is-info";
          verdict.tag = t("ONE-WAY MPV MAKES SENSE", "單程專車值得考慮");
          verdict.title = t("Consider One-Way Private MPV (" + S.fmtHkd(car.totalLow) + "–" + S.fmtHkd(car.totalHigh) + ")", "可考慮單程跨境 MPV（" + S.fmtHkd(car.totalLow) + "–" + S.fmtHkd(car.totalHigh) + "）");
          verdict.body = t("Seasickness rules out ferries and your group/bag setup narrows public options. Confirm a live quote for the hard leg only.", "易暈船排除渡輪且同行人數／行李較多，建議僅就最辛苦一程查專車報價。");
          verdict.winnerId = "car";
        }
      } else if (s.slot === "late_night") {
        if (bus.available && bus.total * 1.6 < car.totalLow && totalPax <= 4 && s.bagLarge <= 2) {
          verdict.cls = "is-warn";
          verdict.tag = t("SKIP PRIVATE CAR · 24/7 GOLDEN BUS", "免包車 · 24/7 金巴");
          verdict.title = t("Ferries Closed — Golden Bus (~" + S.fmtHkd(bus.total) + ") Saves " + S.fmtHkd(car.totalLow - bus.total) + "+", "深夜無船——24 小時金巴（約 " + S.fmtHkd(bus.total) + "）省 " + S.fmtHkd(car.totalLow - bus.total) + "+");
          verdict.body = t("Passenger ferries stop after 22:30. Light groups can cross legally 24/7 via Golden Bus + DSAT 101 or taxi.", "港澳渡輪 22:30 後停航；輕裝小團走金巴＋101 巴士或澳門的士最省錢。");
          verdict.winnerId = "bus";
        } else {
          verdict.cls = "is-info";
          verdict.tag = t("LATE-NIGHT MPV FIT", "深夜直達專車優勢");
          verdict.title = t("One-Way Private MPV (" + S.fmtHkd(car.totalLow) + "–" + S.fmtHkd(car.totalHigh) + ") — Ferries Closed", "深夜無船——單程跨境 MPV（" + S.fmtHkd(car.totalLow) + "–" + S.fmtHkd(car.totalHigh) + "）");
          verdict.body = t("With no ferries after 22:30 and zero HK⇄MO night surcharge on MPVs, larger groups or heavy luggage hit the sweet spot.", "22:30 後已無船，港澳專車深夜免加價，多人或重箱直達酒店最省心。");
          verdict.winnerId = "car";
        }
      } else if (pickedFerry && pickedFerry.total >= car.totalLow - 120) {
        verdict.cls = "is-info";
        verdict.tag = t("MPV MATCHES FERRY COST", "專車與船票總價接近");
        verdict.title = t("Don't Pay ~" + S.fmtHkd(pickedFerry.total) + " for 3 Ferry Legs — MPV Starts at " + S.fmtHkd(car.totalLow), "渡輪三段接駁已達約 " + S.fmtHkd(pickedFerry.total) + "——專車底價 " + S.fmtHkd(car.totalLow));
        verdict.body = t("Cross-harbour taxis, night pricing, and checked bags push the ferry close to or past a flat-rate MPV (" + carsNeeded + " car" + (carsNeeded > 1 ? "s" : "") + "). Golden Bus (~" + S.fmtHkd(bus.total) + ") stays lower-cost if all bags are <=20 kg.", "過海的士、夜航票與託運費令渡輪總額逼近甚至超過專車（" + carsNeeded + " 車）；若追求最低現金價且箱重 <=20 kg 則看金巴（約 " + S.fmtHkd(bus.total) + "）。");
        verdict.winnerId = "car";
      } else if (pickedFerry && (s.start === "sw" || s.start === "shekou")) {
        verdict.cls = "is-ok";
        verdict.tag = t("SKIP PRIVATE CAR · FERRY WINS", "免包車 · 渡輪勝出");
        verdict.title = t("Take " + pickedFerry.name + " (~" + S.fmtHkd(pickedFerry.total) + ")", "直接搭 " + pickedFerry.name + "（約 " + S.fmtHkd(pickedFerry.total) + "）");
        verdict.body = t("Direct pier-to-pier beats paying " + S.fmtHkd(car.totalLow) + "–" + S.fmtHkd(car.totalHigh) + " for a private car.", "碼頭直達性價比高於專車（" + S.fmtHkd(car.totalLow) + "–" + S.fmtHkd(car.totalHigh) + "）。");
        verdict.winnerId = pickedFerry.id;
      } else if (lowestPublic) {
        verdict.cls = lowestPublic.id === "bus" ? "is-warn" : "is-ok";
        verdict.tag = t("SKIP PRIVATE CAR · PUBLIC TRANSIT", "免包車 · 公共交通勝出");
        verdict.title = t("Lowest-Fare Public Option: " + lowestPublic.name + " (~" + S.fmtHkd(lowestPublic.total) + ")", "最低預算公共方案：" + lowestPublic.name + "（約 " + S.fmtHkd(lowestPublic.total) + "）");
        verdict.body = t("Public transit undercuts the MPV floor (" + S.fmtHkd(car.totalLow) + ") by " + S.fmtHkd(Math.max(0, car.totalLow - lowestPublic.total)) + "+.", "公共交通較專車底價（" + S.fmtHkd(car.totalLow) + "）省至少 " + S.fmtHkd(Math.max(0, car.totalLow - lowestPublic.total)) + "。");
        verdict.winnerId = lowestPublic.id;
      } else {
        verdict.cls = "is-info";
        verdict.tag = t("MPV OPTION", "專車方案");
        verdict.title = t("No Scheduled Ferry Fits — Compare Private MPV (" + S.fmtHkd(car.totalLow) + "–" + S.fmtHkd(car.totalHigh) + ")", "無合適渡輪班次——對比跨境 MPV（" + S.fmtHkd(car.totalLow) + "–" + S.fmtHkd(car.totalHigh) + "）");
        verdict.body = t("Compare Golden Bus first if available; use a one-way car only when door-to-door comfort justifies the gap.", "先比較金巴，再視行李與體力決定是否僅單程預約專車。");
        verdict.winnerId = "car";
      }

      return { tj: tj, cwj: cwj, bus: bus, car: car, verdict: verdict, totalPax: totalPax, totalBags: totalBags, carsNeeded: carsNeeded, splits: sp.splits, adultShortage: adultShortage };
    }

    function renderCard(opt, isWin, pickCls, badgeCls, isCar) {
      var cls = "mlt-d01-opt" + (opt.available === false ? " is-dim" : "") + (isWin ? " " + pickCls : "");
      var badge = "";
      if (opt.available === false) badge = '<span class="mlt-d01-badge is-warn">' + S.esc(t("Unavailable", "停運／無班次")) + '</span>';
      else if (isWin) badge = '<span class="mlt-d01-badge ' + badgeCls + '">' + S.esc(t("Recommended", "推薦方案")) + '</span>';
      else if (isCar) badge = '<span class="mlt-d01-badge">' + S.esc(t("Pub. Ref.", "公開參考")) + '</span>';

      var priceHtml = opt.available === false
        ? '<div class="mlt-d01-price" style="font-size:15px;color:var(--mlt-stop);">N/A<small>' + S.esc(opt.unavailableReason) + '</small></div>'
        : (isCar
            ? '<div class="mlt-d01-price">' + S.esc(S.fmtHkd(opt.totalLow) + "–" + S.fmtHkd(opt.totalHigh)) + '<small>' + S.esc(opt.duration) + '</small></div>'
            : '<div class="mlt-d01-price">' + S.esc(S.fmtHkd(opt.total)) + '<small>' + S.esc(opt.duration) + '</small></div>');

      var linesHtml = opt.lines.map(function (p) { return '<li><span>' + S.esc(p[0]) + '</span><strong>' + S.esc(p[1]) + '</strong></li>'; }).join("");
      var flagsHtml = opt.flags.map(function (f) { return '<div class="mlt-d01-flag ' + f.t + '">' + S.esc(f.txt) + '</div>'; }).join("");
      return '<article class="' + cls + '"><div class="mlt-d01-opt-head"><div class="mlt-d01-opt-title">' + S.esc(opt.name) + '</div>' + badge + '</div>' + priceHtml + (linesHtml ? '<ul class="mlt-d01-lines">' + linesHtml + '</ul>' : '') + '<div class="mlt-d01-flags">' + flagsHtml + '</div></article>';
    }

    function update() {
      var s = readState();
      var r = calculate(s);

      var vb = D.getElementById("mlt-d01-verdict");
      vb.className = "mlt-verdict " + r.verdict.cls;
      vb.innerHTML = '<span class="mlt-verdict-pill">' + S.esc(r.verdict.tag) + '</span><h3 class="mlt-verdict-title" style="border:0;padding:0;">' + S.esc(r.verdict.title) + '</h3><p class="mlt-verdict-body">' + S.esc(r.verdict.body) + '</p>';

      D.getElementById("mlt-d01-cards").innerHTML =
        renderCard(r.tj, r.verdict.winnerId === "tj", "is-picked", "is-ferry", false) +
        renderCard(r.cwj, r.verdict.winnerId === "cwj", "is-picked", "is-ferry", false) +
        renderCard(r.bus, r.verdict.winnerId === "bus", "is-picked-bus", "is-bus", false) +
        renderCard(r.car, r.verdict.winnerId === "car", "is-picked-car", "is-car", true);

      var closestPort = s.target === "peninsula" ? "outer" : "taipa";
      D.getElementById("mlt-d01-piers").innerHTML = PIER_DATA.map(function (p) {
        return '<tr class="' + (p.id === closestPort ? "is-hl" : "") + '"><td>' + S.esc(t(p.nameEn, p.nameZh)) + '</td><td>' + S.esc(p.peninsula) + '</td><td>' + S.esc(p.cotai_east) + '</td><td>' + S.esc(p.cotai_west) + '</td><td>' + S.esc(t(p.noteEn, p.noteZh)) + '</td></tr>';
      }).join("");

      var summary = [
        t("[Tool:D01] HK/Shekou ↔ Macau Check (" + r.totalPax + " pax, " + r.totalBags + " bags):", "[Tool:D01] 港澳／蛇口船、金巴與專車比對（" + r.totalPax + " 人，" + r.totalBags + " 件箱）："),
        t("Verdict: ", "結論：") + r.verdict.title,
        "- TurboJET / Shekou: " + (r.tj.available ? S.fmtHkd(r.tj.total) : t("Unavailable", "無班次")),
        "- Cotai Water Jet: " + (r.cwj.available ? S.fmtHkd(r.cwj.total) : t("Unavailable", "無班次")),
        "- HZMB Golden Bus: " + (r.bus.available ? S.fmtHkd(r.bus.total) : t("Unavailable", "無直達")),
        "- Private MPV (" + r.carsNeeded + "x): " + S.fmtHkd(r.car.totalLow) + "–" + S.fmtHkd(r.car.totalHigh)
      ].join("\n");
      D.getElementById("mlt-d01-share").value = summary;

      // Reactive CTA bar with Car-1/Car-2 split & adult-shortage withhold guard
      var fromMap = { sw: ["Sheung Wan, Hong Kong", "香港上環"], tst: ["Tsim Sha Tsui, Hong Kong", "香港尖沙咀"], hkia: ["Hong Kong International Airport", "香港國際機場"], shekou: ["Shekou Cruise Home Port, Shenzhen", "深圳蛇口郵輪母港"] }[s.start];
      var toMap = { peninsula: ["Macau Peninsula", "澳門半島"], cotai_east: ["Cotai, Macau", "澳門路氹"], cotai_west: ["Cotai, Macau", "澳門路氹"], old_taipa: ["Taipa, Macau", "澳門氹仔"] }[s.target];
      var fromStr = t(fromMap[0], fromMap[1]);
      var toStr = t(toMap[0], toMap[1]);
      var waTxt = t(
        "[Tool:D01] HK-Macau backup quote: " + fromStr + " -> " + toStr + " | " + r.totalPax + " pax | " + s.bagLarge + " large bags | " + r.carsNeeded + " MPV(s)",
        "[Tool:D01] 港澳備案專車查詢：" + fromStr + " → " + toStr + "｜" + r.totalPax + " 人｜" + s.bagLarge + " 件大箱｜需 " + r.carsNeeded + " 架 MPV"
      );

      var ctaHtml = "";
      if (r.adultShortage) {
        ctaHtml += '<span class="mlt-btn mlt-btn-gold-outline mlt-btn-disabled" aria-disabled="true">' + S.esc(t("Confirm adult split on WhatsApp first", "成人人數少於車輛數——請先 WhatsApp 確認")) + '</span>';
      } else if (r.carsNeeded === 1) {
        var u1 = S.buildBookUrl({ locale: locale, toolId: TOOL_ID, campaign: CAMPAIGN, mode: "transfer", from: fromStr, to: toStr, pax: r.totalPax });
        ctaHtml += '<a class="mlt-btn mlt-btn-gold" data-d01-book="single" href="' + S.esc(u1) + '" rel="noopener">' + S.esc(t("Save backup MPV quote (" + r.totalPax + " pax) →", "查港澳備案專車價（" + r.totalPax + " 人）→")) + '</a>';
      } else {
        var uC1 = S.buildBookUrl({ locale: locale, toolId: TOOL_ID, campaign: CAMPAIGN, mode: "transfer", from: fromStr, to: toStr, pax: r.splits[0] });
        var uC2 = S.buildBookUrl({ locale: locale, toolId: TOOL_ID, campaign: CAMPAIGN, mode: "transfer", from: fromStr, to: toStr, pax: r.splits[1] });
        ctaHtml += '<a class="mlt-btn mlt-btn-gold" data-d01-book="car1" href="' + S.esc(uC1) + '" rel="noopener">' + S.esc(t("Quote Car 1 (" + r.splits[0] + " pax) →", "查價 Car 1（" + r.splits[0] + " 人）→")) + '</a>';
        ctaHtml += '<a class="mlt-btn mlt-btn-gold-outline" data-d01-book="car2" href="' + S.esc(uC2) + '" rel="noopener">' + S.esc(t("Quote Car 2 (" + r.splits[1] + " pax) →", "查價 Car 2（" + r.splits[1] + " 人）→")) + '</a>';
      }
      ctaHtml += '<a class="mlt-btn mlt-btn-wa-dark" data-d01-wa="1" href="' + S.esc(S.buildWaUrl(waTxt)) + '" rel="noopener">' + S.esc(t("WhatsApp backup leg", "WhatsApp 詢問備案程")) + '</a>';

      var ctaBox = D.getElementById("mlt-d01-cta-actions");
      ctaBox.innerHTML = ctaHtml;
      var bl = ctaBox.querySelectorAll("[data-d01-book]");
      for (var bi = 0; bi < bl.length; bi++) {
        bl[bi].addEventListener("click", function () { S.emit(TOOL_ID, "ml_tool_cta_book", { mode: "transfer", verdict: r.verdict.winnerId || "stop", pax: r.totalPax, cars: r.carsNeeded }); });
      }
      var wl = ctaBox.querySelector("[data-d01-wa]");
      if (wl) wl.addEventListener("click", function () { S.emit(TOOL_ID, "ml_tool_cta_whatsapp", { verdict: r.verdict.winnerId || "stop", pax: r.totalPax, cars: r.carsNeeded }); });

      if (hasInteracted) S.emit(TOOL_ID, "ml_tool_interact", { verdict: r.verdict.winnerId || "stop", start: s.start, pax: r.totalPax, cars: r.carsNeeded });
    }

    function buildShell() {
      var pHtml = PRESETS.map(function (p) {
        return '<button type="button" class="mlt-preset-btn' + (p.id === activePreset ? " is-active" : "") + '" data-d01-preset="' + p.id + '">' + S.esc(t(p.en, p.zh)) + '</button>';
      }).join("");

      host.innerHTML =
        '<div class="mlt-shell">' +
          '<div class="mlt-header">' +
            '<div>' +
              '<div class="mlt-eyebrow">' + S.esc(t("Zero-Private-Car-First Comparator · Tool D01", "先試公共交通再比專車 · 港澳／蛇口交通誠實對比 · D01")) + '</div>' +
              '<h2 class="mlt-title">' + S.esc(t("Ferry Wins vs. Golden Bus vs. Private Car", "港澳／蛇口渡輪 vs 金巴 vs 專車誠實比價器")) + '</h2>' +
              '<p class="mlt-lead">' + S.esc(t("Start with TurboJET, Cotai Water Jet, or the 24/7 HZMB Golden Bus. Only spend on a private cross-border MPV on the leg where pier, cutoff clock, luggage, or motion sickness breaks the math.", "先看噴射飛航、金光飛航或 24 小時港珠澳金巴，只有當碼頭折騰、夜航時段、重箱或暈船令總價反轉時，才考慮單程專車。")) + '</p>' +
            '</div>' +
            '<div class="mlt-head-actions mlt-no-print"><div class="mlt-lang-switch mlt-hidden" id="mlt-d01-lang"></div></div>' +
          '</div>' +
          '<div class="mlt-presets mlt-no-print"><span class="mlt-preset-lbl">' + S.esc(t("Scenarios:", "典型情境：")) + '</span>' + pHtml + '</div>' +
          '<div class="mlt-grid">' +
            '<div class="mlt-card">' +
              '<h3>' + S.esc(t("1. Your Trip Inputs", "1. 行程與行李條件")) + '</h3>' +
              '<div class="mlt-field"><label for="mlt-d01-start">' + S.esc(t("Starting Point", "出發地")) + '</label><select id="mlt-d01-start"><option value="sw">' + S.esc(t("HK Island — Sheung Wan (Shun Tak)", "香港島 — 上環信德中心")) + '</option><option value="tst">' + S.esc(t("Kowloon — Tsim Sha Tsui", "九龍 — 尖沙咀")) + '</option><option value="hkia">' + S.esc(t("HKIA Airport (Landside)", "香港國際機場（入境大堂）")) + '</option><option value="shekou">' + S.esc(t("Shenzhen — Shekou Port", "深圳 — 蛇口郵輪母港")) + '</option></select></div>' +
              '<div class="mlt-field"><label for="mlt-d01-target">' + S.esc(t("Macau Area", "澳門區域")) + '</label><select id="mlt-d01-target"><option value="peninsula">' + S.esc(t("Peninsula (Grand Lisboa / Wynn)", "澳門半島（新葡京／永利）")) + '</option><option value="cotai_east">' + S.esc(t("Cotai East (Venetian / Londoner)", "路氹東（威尼斯人／倫敦人）")) + '</option><option value="cotai_west">' + S.esc(t("Cotai West (Galaxy / Broadway)", "路氹西（銀河／百老匯）")) + '</option><option value="old_taipa">' + S.esc(t("Old Taipa Village", "氹仔舊城區")) + '</option></select></div>' +
              '<div class="mlt-field"><label for="mlt-d01-slot">' + S.esc(t("Departure Window", "出發時段")) + '</label><select id="mlt-d01-slot"><option value="wkdy_day">' + S.esc(t("Weekday Day (<17:10)", "平日日間（17:10 前）")) + '</option><option value="eve_1710">' + S.esc(t("Weekday 18:00–18:29 (17:10+ winter)", "平日 18:00–18:29（秋冬 17:10+）")) + '</option><option value="wkdy_night">' + S.esc(t("Weekday Night (18:30–22:29)", "平日晚間（18:30–22:29）")) + '</option><option value="wknd_day">' + S.esc(t("Weekend / Holiday Day", "週末／公眾假期日間")) + '</option><option value="late_night">' + S.esc(t("Late Night (23:00–05:59)", "深夜（23:00–05:59）")) + '</option></select></div>' +
              '<div class="mlt-field"><label for="mlt-d01-season">' + S.esc(t("Season (CWJ Night Cutoff)", "季節（金光飛航夜航線）")) + '</label><select id="mlt-d01-season"><option value="oct_jan">Oct–Jan (≥17:10)</option><option value="feb_mar_sep">Feb–Mar &amp; Sep (≥17:40)</option><option value="apr_aug">Apr–Aug (≥18:00)</option></select></div>' +
              '<div class="mlt-row3">' +
                '<div class="mlt-field"><label for="mlt-d01-adults">' + S.esc(t("Adults 12–59", "成人")) + '</label><input type="number" id="mlt-d01-adults" min="0" max="12" value="2"></div>' +
                '<div class="mlt-field"><label for="mlt-d01-kids">' + S.esc(t("Kids 1–11", "小童 1–11")) + '</label><input type="number" id="mlt-d01-kids" min="0" max="8" value="0"></div>' +
                '<div class="mlt-field"><label for="mlt-d01-infants">' + S.esc(t("Infants <1", "嬰兒 <1")) + '</label><input type="number" id="mlt-d01-infants" min="0" max="4" value="0"></div>' +
              '</div>' +
              '<div class="mlt-row2">' +
                '<div class="mlt-field"><label for="mlt-d01-sen60">' + S.esc(t("Seniors 60–64", "長者 60–64")) + '</label><input type="number" id="mlt-d01-sen60" min="0" max="6" value="0"></div>' +
                '<div class="mlt-field"><label for="mlt-d01-sen65">' + S.esc(t("Seniors 65+", "長者 65+")) + '</label><input type="number" id="mlt-d01-sen65" min="0" max="6" value="0"></div>' +
              '</div>' +
              '<div class="mlt-row3">' +
                '<div class="mlt-field"><label for="mlt-d01-bcabin">' + S.esc(t("Cabin <=20kg", "登機箱")) + '</label><input type="number" id="mlt-d01-bcabin" min="0" max="12" value="2"></div>' +
                '<div class="mlt-field"><label for="mlt-d01-blarge">' + S.esc(t("Large 20–30kg", "大箱 28\"")) + '</label><input type="number" id="mlt-d01-blarge" min="0" max="12" value="0"></div>' +
                '<div class="mlt-field"><label for="mlt-d01-bgolf">' + S.esc(t("Golf/Bike", "球包／單車")) + '</label><input type="number" id="mlt-d01-bgolf" min="0" max="6" value="0"></div>' +
              '</div>' +
              '<label class="mlt-check"><input type="checkbox" id="mlt-d01-b23"><span>' + S.esc(t("Cabin rollers are 23 cm thick (exceeds TurboJET 20 cm limit)", "登機箱厚 23 cm（超噴射飛航 20 cm 限制）")) + '</span></label>' +
              '<label class="mlt-check"><input type="checkbox" id="mlt-d01-seasick"><span>' + S.esc(t("Prone to seasickness / choppy sea", "容易暈船／風浪較大")) + '</span></label>' +
              '<label class="mlt-check"><input type="checkbox" id="mlt-d01-t8"><span>' + S.esc(t("Typhoon Signal No. 8+ hoisted", "懸掛八號或以上風球")) + '</span></label>' +
              '<label class="mlt-check"><input type="checkbox" id="mlt-d01-taxi"><span>' + S.esc(t("Use Macau taxis instead of free shuttles [Sim.]", "澳門端搭的士而非免費發財車 [估算]")) + '</span></label>' +
              '<label class="mlt-check"><input type="checkbox" id="mlt-d01-missed"><span>' + S.esc(t("Missed CWJ day-before 16:00 check-in reservation", "錯過金光飛航前一日 16:00 託運預約")) + '</span></label>' +
            '</div>' +
            '<div>' +
              '<div id="mlt-d01-verdict" class="mlt-verdict is-ok" aria-live="polite"></div>' +
              '<div class="mlt-d01-cards" id="mlt-d01-cards"></div>' +
              '<div class="mlt-card">' +
                '<h3>' + S.esc(t("2. Pier-to-Hotel Distance & Last-Mile Guide", "2. 澳門各碼頭／口岸距離與最後一程")) + '</h3>' +
                '<div class="mlt-table-wrap"><table class="mlt-table"><thead><tr><th>' + S.esc(t("Terminal", "抵達口岸／碼頭")) + '</th><th>' + S.esc(t("Peninsula", "半島")) + '</th><th>' + S.esc(t("Cotai East", "路氹東")) + '</th><th>' + S.esc(t("Cotai West", "路氹西")) + '</th><th>' + S.esc(t("Shuttle / Bus", "接駁提醒")) + '</th></tr></thead><tbody id="mlt-d01-piers"></tbody></table></div>' +
                '<textarea id="mlt-d01-share" class="mlt-share-box" style="margin-top:12px;" readonly></textarea>' +
                '<div class="mlt-cta-row mlt-no-print">' +
                  '<button type="button" class="mlt-btn mlt-btn-sm mlt-btn-primary" id="mlt-d01-copy">' + S.esc(t("Copy Summary", "複製對比摘要")) + '</button>' +
                  '<button type="button" class="mlt-btn mlt-btn-sm mlt-btn-quiet" id="mlt-d01-print">' + S.esc(t("Print / Save PDF", "列印／存 PDF")) + '</button>' +
                  '<span id="mlt-d01-cstatus" class="mlt-status" style="margin:0;"></span>' +
                '</div>' +
              '</div>' +
              '<div class="mlt-cta-bar mlt-no-print"><div class="mlt-cta-bar-inner">' +
                '<div class="mlt-cta-bar-copy">' +
                  '<div class="mlt-cta-bar-eyebrow">' + S.esc(t("Honest Return-Leg Backup", "誠實回程備案")) + '</div>' +
                  '<div class="mlt-cta-bar-headline">' + S.esc(t("Ferry or bus winning today? Save a private MPV backup for return leg, heavy bags, or rain", "去程搭船或金巴更省？為回程重箱、雨天或夜機先存一份專車報價")) + '</div>' +
                  '<p class="mlt-cta-bar-note">' + S.esc(S.rule18Copy(locale)) + '</p>' +
                '</div>' +
                '<div class="mlt-cta-bar-actions" id="mlt-d01-cta-actions"></div>' +
              '</div></div>' +
            '</div>' +
          '</div>' +
          '<div id="ml-tool-debug-d01" class="mlt-debug mlt-hidden"><strong>Telemetry Debug · D01</strong><pre id="ml-tool-debug-pre-d01">[]</pre></div>' +
        '</div>';

      S.renderLangButtons(D.getElementById("mlt-d01-lang"), locale, function (next) {
        var cur = readState();
        locale = next;
        buildShell();
        applyValues(cur);
        update();
      });

      var pBtns = host.querySelectorAll("[data-d01-preset]");
      for (var i = 0; i < pBtns.length; i++) {
        pBtns[i].addEventListener("click", function () {
          hasInteracted = true;
          var pid = this.getAttribute("data-d01-preset");
          var found = PRESETS.filter(function (x) { return x.id === pid; })[0];
          if (!found) return;
          activePreset = pid;
          for (var j = 0; j < pBtns.length; j++) pBtns[j].classList.toggle("is-active", pBtns[j] === this);
          applyValues(found.v);
          update();
        });
      }

      var inputs = host.querySelectorAll("input, select");
      for (var k = 0; k < inputs.length; k++) {
        inputs[k].addEventListener("input", function () { hasInteracted = true; update(); });
        inputs[k].addEventListener("change", function () { hasInteracted = true; update(); });
      }

      D.getElementById("mlt-d01-copy").addEventListener("click", function () {
        var ta = D.getElementById("mlt-d01-share");
        S.copyText(ta.value, ta, function (ok) {
          var cs = D.getElementById("mlt-d01-cstatus");
          cs.className = ok ? "mlt-status" : "mlt-status is-warn";
          cs.textContent = ok ? t("Copied!", "已複製！") : t("Clipboard unavailable — select and copy above.", "無法自動複製，請手動選取上方文字。");
        });
      });

      D.getElementById("mlt-d01-print").addEventListener("click", function () {
        if (typeof W.print === "function") W.print();
      });
    }

    buildShell();
    applyValues(PRESETS[0].v);
    update();
  }

  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();
})(window, document);
