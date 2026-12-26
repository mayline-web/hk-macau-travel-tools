/* Tool I08 — Flight-Delay Cascade Re-Sequencer (Bug-fixed, Scoped, EN/繁中/简中)
   Canonical fare names (Standard Direct / Executive Concierge / First Class);
   multiplies reference fare range by carsNeeded; clarifies First Class 60m combined waiting pool
   vs Executive Concierge 60m airport landing wait; catches 6 pax + 4x28" + 4x20" luggage overflow;
   deduplicated readState() in tab switch. */
(function (W, D) {
  "use strict";

  var S = W.MLToolShared;
  var ROOT_ID = "ml-tool-i08";
  var TOOL_ID = "I08";
  var CAMPAIGN = "flight_delay_resequencer";
  var STORAGE_KEY = "mayline_tool_i08_v2";

  var PRESETS = [
    { en: "HKIA → Macau (+2.5h)", zh: "港機場→澳門 (+2.5h)", v: { status: "delayed", airport: "HKIA", target: "MACAU", sched: "19:30", delay: 150, buffer: 60, tier: "executive_concierge", hoursOut: "ge4", adults: 4, kids: 0, bag28: 3, bag20: 2, ferry: true, hotel: true } },
    { en: "Standard Direct Night Trap (+1.5h)", zh: "標準直達夜間風險 (+1.5h)", v: { status: "delayed", airport: "HKIA", target: "HK_URBAN", sched: "21:45", delay: 90, buffer: 45, tier: "standard_direct", hoursOut: "lt4", adults: 2, kids: 0, bag28: 2, bag20: 1, ferry: false, hotel: true } },
    { en: "Airline Cancelled", zh: "航司取消航班", v: { status: "cancelled", airport: "HKIA", target: "MACAU", sched: "18:00", delay: 240, buffer: 60, tier: "executive_concierge", hoursOut: "ge4", adults: 3, kids: 0, bag28: 2, bag20: 2, ferry: false, hotel: true } },
    { en: "7 Pax + CRD Split", zh: "7 人＋兒童座椅拆車", v: { status: "delayed", airport: "HKIA", target: "MACAU", sched: "21:00", delay: 200, buffer: 60, tier: "first_class", hoursOut: "ge4", adults: 5, kids: 2, bag28: 5, bag20: 2, ferry: false, hotel: true } }
  ];

  function parseHHMM(str) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(String(str || "").trim());
    if (!m) return 19 * 60 + 30;
    var h = parseInt(m[1], 10), mn = parseInt(m[2], 10);
    if (h < 0 || h > 23 || mn < 0 || mn > 59) return 19 * 60 + 30;
    return h * 60 + mn;
  }

  function fmtTime(totalMin) {
    var dayOffset = Math.floor(totalMin / 1440);
    var mod = ((totalMin % 1440) + 1440) % 1440;
    var hh = Math.floor(mod / 60), mm = mod % 60;
    var base = (hh < 10 ? "0" : "") + hh + ":" + (mm < 10 ? "0" : "") + mm;
    return dayOffset > 0 ? (base + " (+" + dayOffset + "d)") : base;
  }

  function isNight23_07(totalMin) {
    var mod = ((totalMin % 1440) + 1440) % 1440;
    return mod >= 23 * 60 || mod < 7 * 60;
  }

  function isGoldenNight(totalMin) {
    var mod = ((totalMin % 1440) + 1440) % 1440;
    return mod < 6 * 60;
  }

  // Bag-safe multi-car allocation (catches 6 pax + 4x28" + 4x20" overflow cleanly!)
  function computeCars(st) {
    if (st.totalPax === 0) return { cars: 0, allocations: [], largeTrunkNote: false };
    var cars = Math.max(1, Math.ceil(st.totalPax / 6), st.bag28 > 0 ? Math.ceil(st.bag28 / 4) : 1);
    while (st.bag28 + Math.max(0, st.bag20 - 2 * cars) * 0.5 > 4 * cars) {
      cars++;
      if (cars > 10) break;
    }
    var base = Math.floor(st.totalPax / cars), rem = st.totalPax % cars;
    var allocations = [], adultsLeft = st.adults, kidsLeft = st.kids, b28Left = st.bag28, b20Left = st.bag20;
    var largeTrunkNote = false;
    for (var i = 0; i < cars; i++) {
      var cap = base + (i < rem ? 1 : 0);
      var aTake = Math.min(adultsLeft, cap > 0 ? 1 : 0);
      adultsLeft -= aTake;
      var slotRem = cap - aTake;
      var extraA = Math.min(adultsLeft, slotRem);
      aTake += extraA; adultsLeft -= extraA; slotRem -= extraA;
      var kTake = Math.min(kidsLeft, slotRem);
      kidsLeft -= kTake;
      var carsLeft = cars - i;
      var b28Here = Math.ceil(b28Left / carsLeft);
      var b20Here = Math.ceil(b20Left / carsLeft);
      b28Left -= b28Here; b20Left -= b20Here;
      var needsLarge = (cap >= 5 && (b28Here > 2 || (b28Here + Math.max(0, b20Here - 2) * 0.5 > 2)));
      if (needsLarge) largeTrunkNote = true;
      allocations.push({ idx: i + 1, pax: cap, adults: aTake, kids: kTake, bag28: b28Here, bag20: b20Here, needsLarge: needsLarge });
    }
    return { cars: cars, allocations: allocations, largeTrunkNote: largeTrunkNote };
  }

  function mount() {
    var host = D.getElementById(ROOT_ID);
    if (!host || !S) return;

    var locale = S.detectLocale(host);
    var activePreset = 0;
    var activeMsg = "driver";
    var hasInteracted = false;
    var saveFailed = false;
    var state = {
      status: "delayed", airport: "HKIA", target: "MACAU", sched: "19:30", delay: 150,
      buffer: 60, tier: "executive_concierge", hoursOut: "ge4", adults: 4, kids: 0,
      bag28: 3, bag20: 2, ferry: true, hotel: true, saveOptIn: false
    };

    var saved = S.safeLoad(STORAGE_KEY);
    if (saved) {
      for (var sk in saved) if (Object.prototype.hasOwnProperty.call(state, sk)) state[sk] = saved[sk];
      if (state.tier === "standard_direct" || state.tier === "executive_concierge" || state.tier === "first_class" || state.tier === "none") {
        // valid
      } else {
        state.tier = "executive_concierge";
      }
      state.saveOptIn = true;
    }

    function t(enStr, zhHkStr) { return S.tx(locale, enStr, zhHkStr); }
    function isEn() { return locale === "en"; }

    function tierLabel(code) {
      if (code === "standard_direct") return t("Standard Direct", "標準直達");
      if (code === "executive_concierge") return t("Executive Concierge", "商務禮賓");
      if (code === "first_class") return t("First Class", "頭等尊享");
      return t("Not booked yet", "尚未預訂");
    }

    function readState() {
      var delay = parseInt(D.getElementById("mlt-i08-delay-num").value, 10);
      if (isNaN(delay) || delay < 0) delay = 0;
      if (delay > 480) delay = 480;
      var adults = Math.max(0, Math.min(18, parseInt(D.getElementById("mlt-i08-adults").value, 10) || 0));
      var kids = Math.max(0, Math.min(12, parseInt(D.getElementById("mlt-i08-kids").value, 10) || 0));
      var bag28 = Math.max(0, Math.min(16, parseInt(D.getElementById("mlt-i08-bag28").value, 10) || 0));
      var bag20 = Math.max(0, Math.min(16, parseInt(D.getElementById("mlt-i08-bag20").value, 10) || 0));
      var sched = D.getElementById("mlt-i08-sched").value || "19:30";
      return {
        status: D.getElementById("mlt-i08-status").value,
        airport: D.getElementById("mlt-i08-arrival").value,
        target: D.getElementById("mlt-i08-target").value,
        sched: sched,
        schedMin: parseHHMM(sched),
        delay: delay,
        buffer: parseInt(D.getElementById("mlt-i08-buf").value, 10) || 60,
        tier: D.getElementById("mlt-i08-tier").value,
        hoursOut: D.getElementById("mlt-i08-hrsout").value,
        adults: adults, kids: kids, totalPax: adults + kids,
        bag28: bag28, bag20: bag20,
        ferry: !!D.getElementById("mlt-i08-ferry").checked,
        hotel: !!D.getElementById("mlt-i08-hotel").checked
      };
    }

    function applyToDom(st) {
      D.getElementById("mlt-i08-status").value = st.status;
      D.getElementById("mlt-i08-arrival").value = st.airport;
      D.getElementById("mlt-i08-target").value = st.target;
      D.getElementById("mlt-i08-sched").value = st.sched;
      D.getElementById("mlt-i08-delay-rng").value = String(st.delay);
      D.getElementById("mlt-i08-delay-num").value = String(st.delay);
      D.getElementById("mlt-i08-buf").value = String(st.buffer);
      D.getElementById("mlt-i08-tier").value = st.tier;
      D.getElementById("mlt-i08-hrsout").value = st.hoursOut;
      D.getElementById("mlt-i08-adults").value = String(st.adults);
      D.getElementById("mlt-i08-kids").value = String(st.kids);
      D.getElementById("mlt-i08-bag28").value = String(st.bag28);
      D.getElementById("mlt-i08-bag20").value = String(st.bag20);
      D.getElementById("mlt-i08-ferry").checked = !!st.ferry;
      D.getElementById("mlt-i08-hotel").checked = !!st.hotel;
      D.getElementById("mlt-i08-save").checked = !!state.saveOptIn;
    }

    function getNightInfo(st, schedExit, newExit) {
      var wasNight = isNight23_07(schedExit), nowNight = isNight23_07(newExit);
      var crossed = !wasNight && nowNight;
      if (st.target === "MACAU" || (st.airport === "MFM" && st.target === "HK_URBAN")) {
        return { amount: 0, crossed: false, label: t("HK$0 night surcharge on HK⇄Macau", "港澳跨境夜間附加費 HK$0") };
      }
      if (st.target === "GBA") {
        var nMain = Number(S.fact("night.surcharge.hk-mainland", 100));
        return {
          amount: nowNight ? nMain : 0, crossed: crossed,
          label: nowNight ? t("+HK$" + nMain + " night surcharge (23:00–07:00)", "+HK$" + nMain + " 夜間附加費（23:00–07:00）") : t("HK$0 daytime (23:00–07:00 adds +HK$" + nMain + ")", "日間 HK$0（23:00–07:00 另收 +HK$" + nMain + "）")
        };
      }
      if (st.airport === "HKIA" && (st.target === "HK_URBAN" || st.target === "HK_AIRPORT")) {
        var nLoc = Number(S.fact("night.surcharge.hk-local", 200));
        return {
          amount: nowNight ? nLoc : 0, crossed: crossed,
          label: nowNight ? t("+HK$" + nLoc + " HK local night surcharge (23:00–07:00)", "+HK$" + nLoc + " 香港境內夜間附加費（23:00–07:00）") : t("HK$0 daytime (23:00–07:00 adds +HK$" + nLoc + ")", "日間 HK$0（23:00–07:00 另收 +HK$" + nLoc + "）")
        };
      }
      return { amount: 0, crossed: crossed, label: t("Confirm live checkout quote for after-23:00 local trips", "23:00 後本地行程請以即時報價為準") };
    }

    function buildMsg(st, carInfo, nightInfo, newLand, newExit, kind) {
      var route = st.airport + " → " + st.target;
      var etaHotel = fmtTime(newExit + (st.target === "MACAU" ? 90 : 50));
      var tName = tierLabel(st.tier);
      if (kind === "driver") {
        return isEn()
          ? "[Tool:I08] Flight status update (zero PII)\n" +
            (st.status === "cancelled"
              ? "My flight was cancelled by the airline (" + (st.hoursOut === "ge4" ? "4+ hours" : "under 4 hours") + " before pickup). I have NOT self-cancelled on My order; please advise full-refund / rebooking handling."
              : "Scheduled landing " + st.sched + ", delayed +" + st.delay + " min (est. landing " + fmtTime(newLand) + ", landside exit ~" + fmtTime(newExit) + ").") +
            "\nRoute: " + route + " | Tier: " + tName + " | " + st.adults + "A+" + st.kids + "C CRD | " + st.bag28 + "x28\" " + st.bag20 + "x20\" (" + carInfo.cars + " car(s))"
          : S.tx(locale, "", "[Tool:I08] 航班狀態更新（不含個資）\n" +
            (st.status === "cancelled"
              ? "航班遭航空公司取消（距約定用車" + (st.hoursOut === "ge4" ? " ≥4 小時" : "不足 4 小時") + "），尚未自行取消訂單，請協助確認全額退款或改期安排。"
              : "原定落地 " + st.sched + "，現延誤 +" + st.delay + " 分鐘，預計落地 " + fmtTime(newLand) + "、步出禁區約 " + fmtTime(newExit) + "。") +
            "\n路線：" + route + "｜檔位：" + tName + "｜" + st.adults + "大" + st.kids + "小(安全椅)｜" + st.bag28 + "×28吋 " + st.bag20 + "×20吋（" + carInfo.cars + " 輛）");
      }
      if (kind === "hotel") {
        return isEn()
          ? "Hello Front Desk — my incoming flight is " + (st.status === "cancelled" ? "cancelled by the airline and being rebooked" : "delayed +" + st.delay + " min (revised landing " + fmtTime(newLand) + ")") + ".\nEstimated arrival at check-in is now around " + etaHotel + ". Please hold my room tonight and do not mark as no-show. Thank you!"
          : S.tx(locale, "", "您好，因航班" + (st.status === "cancelled" ? "遭航空公司取消並正改搭後續航班" : "延誤 +" + st.delay + " 分鐘（新預計落地 " + fmtTime(newLand) + "）") + "，預計到達前台約 " + etaHotel + "，煩請協助保留今晚房間勿釋放，謝謝！");
      }
      return isEn()
        ? "[Trip Update] " + (st.status === "cancelled" ? "Flight cancelled — do NOT cancel car online yet; locking new flight + hotel hold first." : "Flight delayed +" + st.delay + " min -> landing " + fmtTime(newLand) + ", exit ~" + fmtTime(newExit) + ".") +
          "\nOnward: " + (st.target === "MACAU" ? "If ferries close, switch to HZMB bridge (MPV HK$0 night fee, or B4 + 24h Golden Bus HK$70 after 00:00)." : "Check night surcharge and Airport Express 00:43 gate cutoff before choosing rail vs car.")
        : S.tx(locale, "", "【行程更新】" + (st.status === "cancelled" ? "航班取消，先別在訂單頁自行退車，等航司新班次＋確認酒店留房。" : "航班延誤 +" + st.delay + " 分鐘，預計 " + fmtTime(newLand) + " 落地、" + fmtTime(newExit) + " 出禁區。") +
          "\n後續：" + (st.target === "MACAU" ? "若錯過船期就改走大橋（專車 HK$0 夜間費，或 B4＋24h 金巴 00:00 後 HK$70）。" : "先核對 00:43 機鐵截閘及 23:00 後本地車夜間費。"));
    }

    function routeEndpoints(st) {
      if (st.airport === "HKIA" && st.target === "MACAU") return { from: t("Hong Kong International Airport", "香港國際機場"), to: t("Macau", "澳門") };
      if (st.airport === "MFM" && st.target === "HK_URBAN") return { from: t("Macau International Airport", "澳門國際機場"), to: t("Hong Kong", "香港") };
      if (st.airport === "HKIA" && st.target === "HK_URBAN") return { from: t("Hong Kong International Airport", "香港國際機場"), to: t("Tsim Sha Tsui, Hong Kong", "香港尖沙咀") };
      if (st.airport === "HKIA" && st.target === "GBA") return { from: t("Hong Kong International Airport", "香港國際機場"), to: t("Shenzhen", "深圳") };
      if (st.airport === "MFM" && st.target === "GBA") return { from: t("Macau International Airport", "澳門國際機場"), to: t("Zhuhai", "珠海") };
      return { from: t("Hong Kong International Airport", "香港國際機場"), to: t("Tung Chung, Hong Kong", "香港東涌") };
    }

    function renderOutput() {
      var st = readState();
      var newLand = st.schedMin + (st.status === "cancelled" ? 0 : st.delay);
      var newExit = newLand + st.buffer;
      var schedExit = st.schedMin + st.buffer;
      var nightInfo = getNightInfo(st, schedExit, newExit);
      var carInfo = computeCars(st);

      // Verdict
      var verdict;
      if (st.status === "cancelled") {
        verdict = st.hoursOut === "ge4"
          ? { code: "airline_cancel_ge4", tone: "is-stop", tag: t("AIRLINE CANCELLED · REFUND RULE", "航司取消 · 關鍵退款動作"), title: t("Do NOT self-cancel on My order! WhatsApp or call Mayline now", "切勿在「我的訂單」自行取消！請立即 WhatsApp／致電客服"), sub: t("4+ hours before pickup: for an airline-cancelled flight, contact support for a full refund — self-cancelling online triggers normal tiers.", "距原定用車 ≥4 小時：航司取消航班請聯絡客服安排全額退款；自行在訂單頁取消將按一般階梯收費。") }
          : { code: "airline_cancel_lt4", tone: "is-stop", tag: t("AIRLINE CANCELLED · UNDER 4H LEFT", "航司取消 · 緊急人工處理"), title: t("Under 4 hours left: contact Mayline + request airline cancellation letter", "不足 4 小時：立即聯繫客服＋索取航司取消證明"), sub: t("Do not self-cancel online. Contact support immediately, obtain your airline cancellation notice, and notify your hotel right away.", "切勿自行取消；立即聯絡客服、索取航司取消證明，並通知酒店保留今晚房間。") };
      } else if (st.tier === "standard_direct" && st.delay >= 30) {
        verdict = { code: "standard_direct_delay_trap", tone: "is-stop", tag: t("STANDARD DIRECT DELAY RISK", "標準直達延誤風險"), title: t("Standard Direct has NO flight tracking — wait clock starts at booked time", "標準直達不跟航班：等候鐘由原定上車時間起計！"), sub: t("With +" + st.delay + " min delay, contact support early to avoid HK$400/hr excess wait (part-hour rounded up) or no-show forfeiture.", "延誤 " + st.delay + " 分鐘時請提早聯繫客服，避免觸發 HK$400/時 超時費（不足 1 小時計 1 小時）或逾時作未到。") };
      } else if (st.airport === "HKIA" && st.target === "HK_URBAN" && st.totalPax > 0 && st.totalPax <= 2 && st.kids === 0 && st.bag28 <= 2 && newExit <= 24 * 60 + 25 && newExit >= 5 * 60 + 44) {
        verdict = { code: "aex_counterexample", tone: "is-ok", tag: t("TRANSIT COUNTEREXAMPLE", "省錢反例 · 可選機場快綫"), title: t("Airport Express beats a late MPV for 1–2 light adults (00:43 gate cutoff)", "輕裝 1–2 位成人趕上尾班機鐵（00:43 截閘）更省錢"), sub: t("If not yet booked and you reach the gate before 00:43, Octopus HK$120 (Kowloon $105) saves heavily vs HK$1,100–1,350 + $200 night car.", "若未訂車且 00:43 前可入閘，八達通 HK$120（九龍 $105）比香港本地專車＋$200 夜間費省逾千元。") };
      } else if (nightInfo.crossed) {
        verdict = { code: "night_cliff_crossed", tone: "is-warn", tag: t("NIGHT CLIFF CROSSED (23:00–07:00)", "跨入 23:00–07:00 夜間時段"), title: t("Revised exit " + fmtTime(newExit) + " crosses 23:00 night surcharge window", "預計 " + fmtTime(newExit) + " 步出禁區——跨入夜間時段"), sub: nightInfo.label };
      } else if (st.target === "MACAU" && newExit >= 21 * 60 + 45 && st.airport === "HKIA") {
        verdict = { code: "ferry_missed_hzmb", tone: "is-warn", tag: t("FERRY CUTOFF RISK", "直航船恐斷鏈"), title: t("Pivot to HZMB Bridge: HK$0 MPV night fee or 24h Golden Bus", "改走陸路過橋：HK⇄MO 專車夜間費 HK$0，或轉 24h 金巴"), sub: t("At " + fmtTime(newExit) + " exit, Sheung Wan 22:30 ferries are tight or gone. Private HK⇄MO MPV keeps HK$0 night fee, or take B4 + 24h Golden Bus ($70 after 00:00).", "預計 " + fmtTime(newExit) + " 步出禁區，上環 22:30 尾班船難趕上；港澳專車維持 HK$0 夜間費，或選 B4＋金巴（00:00 後 $70）。") };
      } else {
        verdict = { code: "on_track_adjust", tone: "is-ok", tag: t("ADJUSTABLE WITH TRACKING", "可按新時間銜接"), title: t("Est. exit " + fmtTime(newExit) + " — hold hotel & confirm tier wait clock", "預計步出禁區 " + fmtTime(newExit) + " — 通知酒店並核對車單"), sub: carInfo.cars >= 2 ? t("Split across " + carInfo.cars + " MPVs (no 6-pax clamp); check Car 1 withhold rule below.", "已自動拆為 " + carInfo.cars + " 輛 MPV（不強塞 6 人上限）；請留意 Car 1 取消扣回規則。") : t("Executive Concierge & First Class track actual landing (60 min airport wait; First Class uses a 60 min combined waiting pool settled at trip end).", "商務禮賓與頭等尊享追蹤實際落地時間（接機含 60 分鐘免費等候；頭等尊享採 60 分鐘合併等候池並於行程結束結算）。") };
      }

      var vc = D.getElementById("mlt-i08-verdict");
      vc.className = "mlt-verdict " + verdict.tone;
      vc.innerHTML =
        '<span class="mlt-verdict-pill">' + S.esc(verdict.tag) + '</span>' +
        '<h3 class="mlt-verdict-title" style="border:0;padding:0;">' + S.esc(verdict.title) + '</h3>' +
        '<p class="mlt-verdict-body">' + S.esc(verdict.sub) + '</p>' +
        '<div class="mlt-kpis">' +
          '<div class="mlt-kpi"><div class="k">' + S.esc(t("Sched → Revised", "原定 → 新落地")) + '</div><div class="v">' + S.esc(st.status === "cancelled" ? t("Cancelled", "已取消") : (st.sched + " → " + fmtTime(newLand))) + '</div></div>' +
          '<div class="mlt-kpi"><div class="k">' + S.esc(t("Est. Exit", "預估出禁區")) + '</div><div class="v">' + S.esc(st.status === "cancelled" ? "—" : fmtTime(newExit)) + '</div></div>' +
          '<div class="mlt-kpi"><div class="k">' + S.esc(t("Night Fee", "夜間附加費")) + '</div><div class="v">' + S.esc(nightInfo.amount > 0 ? "+HK$" + nightInfo.amount : "HK$0") + '</div></div>' +
          '<div class="mlt-kpi"><div class="k">' + S.esc(t("MPVs Needed", "需用 MPV")) + '</div><div class="v">' + S.esc(String(carInfo.cars)) + '</div></div>' +
        '</div>';

      // Alerts
      var alerts = [];
      if (st.totalPax === 0) alerts.push({ c: "is-warn", m: t("Enter at least 1 passenger — this tool never generates a pax=0 booking link.", "請輸入至少 1 位乘客，工具不產生 pax=0 預訂連結。") });
      if (carInfo.cars > 0 && st.adults < carInfo.cars) alerts.push({ c: "is-stop", m: t("Safety alert: " + carInfo.cars + " vehicles needed but only " + st.adults + " adult(s) — at least one car would have 0 accompanying adults.", "安全警示：共需 " + carInfo.cars + " 輛車但僅 " + st.adults + " 位成人，至少一輛車將無成人陪同。") });
      if (st.kids > 0) alerts.push({ c: "is-warn", m: t("HK CRD law (eff. 1 Nov 2025): children under 8 & <1.35 m must use an approved child seat in HK private cars (free to request at booking).", "香港兒童安全座椅法例（2025-11-01 生效）：8 歲以下且不足 1.35 米乘私家車須用安全座椅（下單備註免費提供）。") });
      if (carInfo.cars >= 2) alerts.push({ c: "is-warn", m: t("Multi-car Car 1 rule: cancelling full-fare Car 1 while other cars still run withholds one car's discount (plus meet & greet fee if chosen) from Car 1's refund — never below zero.", "多車取消扣回提醒：若取消正價 Car 1 而其餘車輛繼續行程，退款會扣回 1 車折扣及舉牌費（絕不低於零）。") });
      if (carInfo.largeTrunkNote) alerts.push({ c: "is-info", m: t('5–6 pax standard boot holds 2×28" + 2×20"; declare bags at booking to request a complimentary large-trunk MPV (up to 4×28" + 2×20").', '5–6 人標準尾箱容納 2×28"＋2×20"；請於備註申請免費大尾箱款 MPV（參考上限 4×28"＋2×20"）。') });
      D.getElementById("mlt-i08-alerts").innerHTML = alerts.map(function (a) { return '<div class="mlt-notice ' + a.c + '">' + S.esc(a.m) + '</div>'; }).join("");

      // Priority sequence
      var seq = [];
      if (st.status === "cancelled") {
        seq.push(t("DO FIRST: Do NOT self-cancel on My order. WhatsApp/call +852 9297 6369 with your airline cancellation notice.", "【立刻做】切勿在 My order 自行取消！直接 WhatsApp／致電 +852 9297 6369 並附航司取消通知。"));
        seq.push(t("DO FIRST: Request an official airline cancellation letter (for insurance) and lock your rebooked flight.", "【立刻做】向航空公司索取書面取消證明（供旅遊保險索償），同時確認新班機。"));
        if (st.hotel) seq.push(t("NEXT 15 MIN: Message your hotel front desk so tonight's room is held and not released as no-show.", "【15 分鐘內】通知今晚酒店前台保留房間，避免被標記 No-show。"));
        seq.push(t("CAN WAIT: Ferry/activity ticket changes and insurance filings can wait until your new arrival time is locked.", "【可稍後】船票改簽與保險單據等新航班起飛確認後再處理。"));
      } else {
        if (st.tier === "standard_direct") {
          seq.push(t("DO FIRST: Message Mayline via My order chat or WhatsApp — Standard Direct does NOT track flight delays automatically.", "【立刻做】打開 My order 或 WhatsApp 通知延誤——標準直達不自動追蹤航班。"));
        } else if (st.tier === "executive_concierge" || st.tier === "first_class") {
          seq.push(t("NEXT 10 MIN: Verify your flight number on My order (" + tierLabel(st.tier) + " tracks actual landing per checkout terms).", "【10 分鐘內】核對訂單航班號（" + tierLabel(st.tier) + "依結帳條款追蹤實際落地時間）。"));
        } else {
          seq.push(t("BEFORE BOARDING: Within 3 days of travel, Mayline confirms within ~15 min after payment. Decide MPV vs B4+Golden Bus vs Airport Express now.", "【起飛前決定】3 日內用車付款後約 15 分鐘確認派車；先決定專車 vs B4＋金巴 vs 機場快綫。"));
        }
        if (st.hotel) seq.push(t("BEFORE BOARDING: Notify your hotel front desk you will arrive around " + fmtTime(newExit + (st.target === "MACAU" ? 90 : 50)) + " and ask them to hold the room.", "【登機前發酒店】告知預計 " + fmtTime(newExit + (st.target === "MACAU" ? 90 : 50)) + " 到達前台，請保留房間。"));
        if (nightInfo.crossed) seq.push(t("BUDGET CHECK: Delay crosses 23:00 — " + nightInfo.label + ".", "【預算確認】行程跨過 23:00：" + nightInfo.label + "。"));
        seq.push(t("CAN WAIT: Day-2 dining reservations, ferry refund claims, and insurance receipts can wait until after check-in.", "【可稍後】第 2 日餐飲、船票退款與保險單據留待進房後再整理。"));
      }
      D.getElementById("mlt-i08-seq").innerHTML = seq.map(function (txt, idx) {
        return '<li><span class="mlt-seq-num">' + (idx + 1) + '</span><span>' + S.esc(txt) + '</span></li>';
      }).join("");

      // Cutoffs table
      var nextDay = newExit >= 1440;
      var cuts = [];
      if (st.airport === "HKIA") {
        var aexSt = st.status === "cancelled" ? "info" : ((newExit >= 24 * 60 + 43 || (newExit >= 60 && newExit < 5 * 60 + 44)) ? "miss" : (newExit > 24 * 60 + 18 ? "tight" : "ok"));
        cuts.push({ opt: t("MTR Airport Express (AIR → HK)", "港鐵機場快綫（機場 → 香港站）"), cut: t("Last 00:48; gate closes 00:43", "尾班 00:48；入閘截止 00:43"), fare: t("Octopus HK$120 / Kln $105", "八達通 HK$120／九龍 $105"), st: aexSt });
        if (st.target === "MACAU" || st.ferry) {
          var fSt = st.status === "cancelled" ? "info" : (nextDay || newExit > 21 * 60 + 45 ? "miss" : (newExit > 21 * 60 ? "tight" : "ok"));
          cuts.push({ opt: t("TurboJET / Cotai Water Jet (Sheung Wan)", "噴射飛航／金光飛航（上環）"), cut: t("Last HK→Macau 22:30 (board ≥30m)", "港→澳門尾班 22:30（提早 30 分）"), fare: t("Night HK$242 (+ airport→city leg)", "夜航 HK$242（另加機場出市區）"), st: fSt });
        }
      }
      var isGN = isGoldenNight(newExit + 20);
      cuts.push({ opt: t("24h HZMB Golden Bus (B4 + Bridge)", "24 小時金巴（B4＋大橋）"), cut: t("24h daily; 00:00–05:59 every 15–30m", "全日 24h；00:00–05:59 約 15–30 分一班"), fare: isGN ? t("Night HK$70 / conc. $35", "夜間 HK$70／優惠 $35") : t("Day HK$65 / conc. $33", "日間 HK$65／優惠 $33"), st: "ok" });
      cuts.push({ opt: t("Macau Port Bus 101 / 102 & Taxi", "澳門口岸巴士 101／102 及的士"), cut: t("101 24h; 102 06:00–24:00 (renamed 7 Feb 2026)", "101 全日；102 06:00–24:00（2026-02-07 更名）"), fare: t("Bus MOP 6/3; Taxi MOP 21 + MOP 8 port", "巴士 MOP 6/3；的士 MOP 21＋口岸 MOP 8"), st: "ok" });

      var statusLbl = { ok: t("VIABLE", "可趕上"), tight: t("TIGHT", "偏緊"), miss: t("MISSED", "已錯過"), info: t("CHECK", "請核實") };
      D.getElementById("mlt-i08-cuts").innerHTML = cuts.map(function (r) {
        return '<tr><td><strong>' + S.esc(r.opt) + '</strong></td><td>' + S.esc(r.cut) + '</td><td class="mlt-num">' + S.esc(r.fare) + '</td><td><span class="mlt-pill mlt-pill-' + r.st + '">' + S.esc(statusLbl[r.st]) + '</span></td></tr>';
      }).join("");

      // Multi-car scaled reference fare band!
      var band = st.target === "MACAU" ? [1600, 2500] : (st.target === "HK_URBAN" ? [1100, 1350] : (st.target === "GBA" ? [1950, 2750] : [500, 900]));
      var mult = Math.max(1, carInfo.cars);
      var scaledBand = "HK$" + (band[0] * mult).toLocaleString("en-US") + "–" + (band[1] * mult).toLocaleString("en-US") + (mult > 1 ? t(" (" + mult + " cars × HK$" + band[0].toLocaleString("en-US") + "–" + band[1].toLocaleString("en-US") + ")", "（" + mult + " 車 × HK$" + band[0].toLocaleString("en-US") + "–" + band[1].toLocaleString("en-US") + "）") : "");

      D.getElementById("mlt-i08-costsum").innerHTML =
        '<div style="font-size:13px;">' +
        '<strong>' + S.esc(t("Indicative MPV fare band:", "參考車價區間：")) + '</strong> ' + S.esc(scaledBand) + ' · ' +
        '<strong>' + S.esc(t("Night rule:", "夜間規定：")) + '</strong> ' + S.esc(nightInfo.label) + ' · ' +
        '<strong>' + S.esc(t("Wait rule:", "等候規則：")) + '</strong> ' + S.esc(t(
          "Executive Concierge includes " + S.fact("wait.airport-pickup.free", 60) + " min free airport wait from actual landing; First Class provides a " + S.fact("wait.flexplus.combined-pool", 60) + " min combined waiting pool settled after the trip; Standard Direct does not track flight delays (overtime HK$" + S.fact("wait.overtime.hourly", 400) + "/hr).",
          "商務禮賓含實際落地起免費等候 " + S.fact("wait.airport-pickup.free", 60) + " 分鐘；頭等尊享含 " + S.fact("wait.flexplus.combined-pool", 60) + " 分鐘合併等候池並於行程結束結算；標準直達不追蹤航班延誤（逾時 HK$" + S.fact("wait.overtime.hourly", 400) + "/時）。"
        )) +
        '</div>';

      var ep = routeEndpoints(st);
      var waText = buildMsg(st, carInfo, nightInfo, newLand, newExit, "driver");
      var waHref = S.buildWaUrl(waText);
      var carCards = "";
      for (var ci = 0; ci < Math.min(carInfo.allocations.length, 2); ci++) {
        var ca = carInfo.allocations[ci];
        if (ca.pax === 0) {
          carCards += '<div class="mlt-car-card"><div class="mlt-car-head">' + S.esc(t("Car " + ca.idx + " — Bag Overflow (Adult Required)", "第 " + ca.idx + " 輛 MPV（行李溢出／須配成人）")) + '</div><div class="mlt-car-meta">' + S.esc(ca.bag28 + '×28" · ' + ca.bag20 + '×20"') + '</div><a class="mlt-btn mlt-btn-wa" data-i08-wa="1" href="' + S.esc(waHref) + '" rel="noopener">' + S.esc(t("WhatsApp CS [Tool:I08]", "WhatsApp 客服 [Tool:I08]")) + '</a></div>';
        } else {
          var bUrl = S.buildBookUrl({ locale: locale, toolId: TOOL_ID, campaign: CAMPAIGN, mode: "transfer", from: ep.from, to: ep.to, pax: ca.pax });
          carCards += '<div class="mlt-car-card"><div class="mlt-car-head">' + S.esc(t("Car " + ca.idx + " — 7-Seat MPV (" + ca.pax + " pax)", "第 " + ca.idx + " 輛 MPV（" + ca.pax + " 人）")) + '</div><div class="mlt-car-meta">' + S.esc(ca.adults + t("A + ", " 大 + ") + ca.kids + t("C(CRD) · ", " 小(安全椅) · ") + ca.bag28 + '×28" · ' + ca.bag20 + '×20"') + '</div><a class="mlt-btn mlt-btn-primary" data-i08-book="' + ca.idx + '" href="' + S.esc(bUrl) + '" rel="noopener">' + S.esc(t("Live quote — Car " + ca.idx, "即時報價 — 第 " + ca.idx + " 輛")) + '</a></div>';
        }
      }
      if (carInfo.cars > 2) {
        carCards += '<div class="mlt-car-card"><div class="mlt-car-head">' + S.esc(t("Car 3–" + carInfo.cars + " Coordination", "第 3–" + carInfo.cars + " 輛車協調")) + '</div><div class="mlt-car-meta">' + S.esc(t("Confirm multi-car plates together via WhatsApp.", "多車同時調度請經 WhatsApp 一次配齊。")) + '</div><a class="mlt-btn mlt-btn-wa" data-i08-wa="1" href="' + S.esc(waHref) + '" rel="noopener">' + S.esc(t("WhatsApp CS [Tool:I08]", "WhatsApp 客服 [Tool:I08]")) + '</a></div>';
      }
      D.getElementById("mlt-i08-cars").innerHTML = carCards;
      D.getElementById("mlt-i08-wa-main").setAttribute("href", waHref);

      // Wire dynamic CTA telemetry
      var bkLinks = host.querySelectorAll("[data-i08-book]");
      for (var bi = 0; bi < bkLinks.length; bi++) {
        bkLinks[bi].addEventListener("click", function () {
          S.emit(TOOL_ID, "ml_tool_cta_book", { mode: "transfer", verdict: verdict.code, tier: st.tier, cars: carInfo.cars });
        });
      }
      var waLinks = host.querySelectorAll("[data-i08-wa]");
      for (var wi = 0; wi < waLinks.length; wi++) {
        waLinks[wi].addEventListener("click", function () {
          S.emit(TOOL_ID, "ml_tool_cta_whatsapp", { verdict: verdict.code, tier: st.tier, cars: carInfo.cars });
        });
      }

      D.getElementById("mlt-i08-msgbox").value = buildMsg(st, carInfo, nightInfo, newLand, newExit, activeMsg);

      var sm = D.getElementById("mlt-i08-smsg");
      if (sm) {
        sm.className = saveFailed ? "mlt-status is-warn" : "mlt-status";
        sm.textContent = saveFailed
          ? t("Browser storage blocked; values stay in memory only.", "瀏覽器封鎖本機儲存，資料僅留於當前頁面。")
          : (state.saveOptIn ? t("Saved locally in this browser only.", "已僅儲存於此瀏覽器。") : t("Not saved. Zero personal data sent.", "未儲存；不傳送任何個人資料。"));
      }

      if (hasInteracted) {
        S.emit(TOOL_ID, "ml_tool_interact", { verdict: verdict.code, tier: st.tier, cars: carInfo.cars, crossed_night: nightInfo.crossed });
      }
    }

    function maybeSave() {
      if (!state.saveOptIn) return;
      var st = readState();
      var ok = S.safeSave(STORAGE_KEY, st);
      saveFailed = !ok;
    }

    function buildShell() {
      var pHtml = PRESETS.map(function (p, idx) {
        return '<button type="button" class="mlt-preset-btn' + (idx === activePreset ? " is-active" : "") + '" data-i08-preset="' + idx + '">' + S.esc(t(p.en, p.zh)) + '</button>';
      }).join("");

      host.innerHTML =
        '<div class="mlt-shell">' +
          '<div class="mlt-header">' +
            '<div>' +
              '<div class="mlt-eyebrow">' + S.esc(t("HKIA / Macau Flight Disruption Planner · Tool I08", "香港／澳門航班延誤連鎖重排器 · I08")) + '</div>' +
              '<h2 class="mlt-title">' + S.esc(t("Flight-Delay Cascade Re-Sequencer", "航班延誤連鎖重排器")) + '</h2>' +
              '<p class="mlt-lead">' + S.esc(t("When your flight slips or gets cancelled, see which connection breaks first, how your service tier wait clock reacts, and what to message your hotel, driver, and family right now.", "航班延誤或取消時，立即看清哪一程先斷鏈、所選服務檔位等候鐘怎麼算，以及現在該發給酒店、司機和家人的通知。")) + '</p>' +
            '</div>' +
            '<div class="mlt-head-actions mlt-no-print"><div class="mlt-lang-switch mlt-hidden" id="mlt-i08-lang"></div><button type="button" class="mlt-btn mlt-btn-sm" id="mlt-i08-print">' + S.esc(t("Print / PDF", "列印／PDF")) + '</button></div>' +
          '</div>' +
          '<div class="mlt-presets mlt-no-print"><span class="mlt-preset-lbl">' + S.esc(t("Scenarios:", "常見情境：")) + '</span>' + pHtml + '</div>' +
          '<div class="mlt-grid">' +
            '<div class="mlt-card">' +
              '<h3>' + S.esc(t("1. Your Flight & Group", "1. 航班與同行人數")) + '</h3>' +
              '<div class="mlt-field"><label for="mlt-i08-status">' + S.esc(t("Flight status", "航班狀態")) + '</label>' +
                '<select id="mlt-i08-status"><option value="delayed">' + S.esc(t("Delayed (new landing time)", "延誤（落地時間順延）")) + '</option><option value="cancelled">' + S.esc(t("Airline cancelled flight", "航空公司取消航班")) + '</option></select></div>' +
              '<div class="mlt-row2">' +
                '<div class="mlt-field"><label for="mlt-i08-arrival">' + S.esc(t("Arrival airport", "抵達機場")) + '</label><select id="mlt-i08-arrival"><option value="HKIA">HKIA</option><option value="MFM">MFM</option></select></div>' +
                '<div class="mlt-field"><label for="mlt-i08-target">' + S.esc(t("Onward zone", "後續目的地")) + '</label><select id="mlt-i08-target"><option value="MACAU">' + S.esc(t("Macau / Cotai", "澳門／路氹")) + '</option><option value="HK_URBAN">' + S.esc(t("HK urban", "香港市區")) + '</option><option value="HK_AIRPORT">' + S.esc(t("Airport / Tung Chung", "機場／東涌")) + '</option><option value="GBA">' + S.esc(t("Mainland GBA", "大灣區內地")) + '</option></select></div>' +
              '</div>' +
              '<div class="mlt-row2">' +
                '<div class="mlt-field"><label for="mlt-i08-sched">' + S.esc(t("Scheduled landing", "原定落地時間")) + '</label><input type="time" id="mlt-i08-sched" value="19:30"></div>' +
                '<div class="mlt-field"><label for="mlt-i08-hrsout">' + S.esc(t("Notice before pickup", "距約定用車")) + '</label><select id="mlt-i08-hrsout"><option value="ge4">' + S.esc(t("4+ hours left", "≥4 小時")) + '</option><option value="lt4">' + S.esc(t("Under 4 hours", "不足 4 小時")) + '</option></select></div>' +
              '</div>' +
              '<div class="mlt-field"><label for="mlt-i08-delay-num">' + S.esc(t("Flight delay (minutes)", "延誤分鐘數")) + '</label><div class="mlt-delay-row"><input type="range" id="mlt-i08-delay-rng" min="0" max="480" step="15" value="150"><input type="number" id="mlt-i08-delay-num" min="0" max="480" step="15" value="150"></div></div>' +
              '<div class="mlt-field"><label for="mlt-i08-buf">' + S.esc(t("Immigration + bags buffer [Est.]", "入境與取行李預估")) + '</label><select id="mlt-i08-buf"><option value="30">30 min</option><option value="45">45 min</option><option value="60" selected>60 min</option><option value="90">90 min</option></select></div>' +
              '<div class="mlt-field"><label for="mlt-i08-tier">' + S.esc(t("Pickup service tier", "接機服務檔位")) + '</label>' +
                '<select id="mlt-i08-tier">' +
                  '<option value="none">' + S.esc(t("Not booked yet (comparing)", "尚未預訂（比價中）")) + '</option>' +
                  '<option value="standard_direct">' + S.esc(t("Standard Direct", "標準直達")) + '</option>' +
                  '<option value="executive_concierge" selected>' + S.esc(t("Executive Concierge", "商務禮賓")) + '</option>' +
                  '<option value="first_class">' + S.esc(t("First Class", "頭等尊享")) + '</option>' +
                '</select>' +
                '<div class="mlt-hint">' + S.esc(t("Standard Direct does not track flight delays; Executive Concierge & First Class track actual landing.", "標準直達不含航班追蹤；商務禮賓與頭等尊享依結帳條款追蹤實際落地。")) + '</div>' +
              '</div>' +
              '<div class="mlt-row2">' +
                '<div class="mlt-field"><label for="mlt-i08-adults">' + S.esc(t("Adults (18+)", "成人（18+）")) + '</label><input type="number" id="mlt-i08-adults" min="0" max="18" value="4"></div>' +
                '<div class="mlt-field"><label for="mlt-i08-kids">' + S.esc(t("Kids <8 & <1.35m", "兒童安全椅")) + '</label><input type="number" id="mlt-i08-kids" min="0" max="12" value="0"></div>' +
              '</div>' +
              '<div class="mlt-row2">' +
                '<div class="mlt-field"><label for="mlt-i08-bag28">' + S.esc(t('28" suitcases', "28 吋大箱")) + '</label><input type="number" id="mlt-i08-bag28" min="0" max="16" value="3"></div>' +
                '<div class="mlt-field"><label for="mlt-i08-bag20">' + S.esc(t('20" carry-ons', "20 吋登機箱")) + '</label><input type="number" id="mlt-i08-bag20" min="0" max="16" value="2"></div>' +
              '</div>' +
              '<label class="mlt-check"><input type="checkbox" id="mlt-i08-ferry"><span>' + S.esc(t("Also holding a ferry ticket / planning ferry hop", "另持船票／原計劃轉船")) + '</span></label>' +
              '<label class="mlt-check"><input type="checkbox" id="mlt-i08-hotel" checked><span>' + S.esc(t("Checking into hotel tonight (late-arrival hold)", "今晚須辦理酒店入住（留房通知）")) + '</span></label>' +
              '<div class="mlt-storage-bar mlt-no-print">' +
                '<label><input type="checkbox" id="mlt-i08-save"><span>' + S.esc(t("Save locally (off by default)", "僅存本機瀏覽器（預設關閉）")) + '</span></label>' +
                '<button type="button" class="mlt-btn mlt-btn-sm" id="mlt-i08-clear">' + S.esc(t("Clear", "清除")) + '</button>' +
              '</div>' +
              '<div id="mlt-i08-smsg" class="mlt-status"></div>' +
            '</div>' +
            '<div>' +
              '<div id="mlt-i08-verdict" class="mlt-verdict is-warn" aria-live="polite"></div>' +
              '<div id="mlt-i08-alerts"></div>' +
              '<div class="mlt-card"><h3>' + S.esc(t("2. Re-Sequenced Priority Order", "2. 重排優先順序（先做 → 可稍後）")) + '</h3><ol class="mlt-seq" id="mlt-i08-seq"></ol></div>' +
              '<div class="mlt-card"><h3>' + S.esc(t("3. Connection & Cutoff Cascade", "3. 接駁與尾班連鎖表")) + '</h3><div class="mlt-table-wrap"><table class="mlt-table"><thead><tr><th>' + S.esc(t("Option", "交通／閘口")) + '</th><th>' + S.esc(t("Cutoff / Window", "截止／營運時段")) + '</th><th class="mlt-num">' + S.esc(t("Fare", "參考收費")) + '</th><th>' + S.esc(t("Status", "狀態")) + '</th></tr></thead><tbody id="mlt-i08-cuts"></tbody></table></div></div>' +
              '<div class="mlt-card"><h3>' + S.esc(t("4. Surcharges, Wait Clock & Vehicle Split", "4. 附加費、等候鐘與拆車試算")) + '</h3><div id="mlt-i08-costsum"></div><div class="mlt-cars" id="mlt-i08-cars"></div><div class="mlt-cta-row mlt-no-print"><a class="mlt-btn mlt-btn-wa" id="mlt-i08-wa-main" data-i08-wa="1" href="#" rel="noopener">' + S.esc(t("WhatsApp CS [Tool:I08]", "WhatsApp 客服 [Tool:I08]")) + '</a></div><div class="mlt-rule18">' + S.esc(S.rule18Copy(locale)) + '</div></div>' +
              '<div class="mlt-card"><h3>' + S.esc(t("5. Zero-PII Copy-Paste Alert Card", "5. 零個資可複製通知卡")) + '</h3>' +
                '<div class="mlt-tabs mlt-no-print">' +
                  '<button type="button" class="mlt-btn mlt-btn-sm mlt-tab is-active" data-i08-msg="driver">' + S.esc(t("Driver / CS", "司機／客服")) + '</button>' +
                  '<button type="button" class="mlt-btn mlt-btn-sm mlt-tab" data-i08-msg="hotel">' + S.esc(t("Hotel Front Desk", "酒店前台")) + '</button>' +
                  '<button type="button" class="mlt-btn mlt-btn-sm mlt-tab" data-i08-msg="family">' + S.esc(t("Family Group", "親友群組")) + '</button>' +
                '</div>' +
                '<textarea id="mlt-i08-msgbox" class="mlt-share-box" readonly></textarea>' +
                '<div class="mlt-cta-row mlt-no-print"><button type="button" class="mlt-btn mlt-btn-sm" id="mlt-i08-copy">' + S.esc(t("Copy message", "複製訊息")) + '</button><span id="mlt-i08-cstatus" class="mlt-status" style="margin:0;"></span></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div id="ml-tool-debug-i08" class="mlt-debug mlt-hidden"><strong>Telemetry Debug · I08</strong><pre id="ml-tool-debug-pre-i08">[]</pre></div>' +
        '</div>';

      S.renderLangButtons(D.getElementById("mlt-i08-lang"), locale, function (next) {
        locale = next;
        var cur = readState();
        for (var k in cur) if (Object.prototype.hasOwnProperty.call(state, k)) state[k] = cur[k];
        buildShell();
        applyToDom(state);
        renderOutput();
      });

      // Wire events
      var pBtns = host.querySelectorAll("[data-i08-preset]");
      for (var i = 0; i < pBtns.length; i++) {
        pBtns[i].addEventListener("click", function () {
          hasInteracted = true;
          var idx = parseInt(this.getAttribute("data-i08-preset"), 10);
          activePreset = idx;
          var p = PRESETS[idx];
          if (p) {
            for (var pk in p.v) state[pk] = p.v[pk];
            applyToDom(state);
            for (var k = 0; k < pBtns.length; k++) pBtns[k].classList.toggle("is-active", k === idx);
            maybeSave();
            renderOutput();
          }
        });
      }

      D.getElementById("mlt-i08-delay-rng").addEventListener("input", function () {
        hasInteracted = true;
        D.getElementById("mlt-i08-delay-num").value = this.value;
        maybeSave();
        renderOutput();
      });
      D.getElementById("mlt-i08-delay-num").addEventListener("input", function () {
        hasInteracted = true;
        var v = Math.max(0, Math.min(480, parseInt(this.value, 10) || 0));
        D.getElementById("mlt-i08-delay-rng").value = String(v);
        maybeSave();
        renderOutput();
      });

      var ids = ["mlt-i08-status", "mlt-i08-arrival", "mlt-i08-target", "mlt-i08-sched", "mlt-i08-hrsout", "mlt-i08-buf", "mlt-i08-tier", "mlt-i08-adults", "mlt-i08-kids", "mlt-i08-bag28", "mlt-i08-bag20", "mlt-i08-ferry", "mlt-i08-hotel"];
      for (var j = 0; j < ids.length; j++) {
        var nd = D.getElementById(ids[j]);
        if (!nd) continue;
        nd.addEventListener("change", function () { hasInteracted = true; maybeSave(); renderOutput(); });
        nd.addEventListener("input", function () { hasInteracted = true; maybeSave(); renderOutput(); });
      }

      D.getElementById("mlt-i08-save").addEventListener("change", function () {
        state.saveOptIn = !!this.checked;
        if (state.saveOptIn) maybeSave();
        else { saveFailed = false; S.safeClear(STORAGE_KEY); }
        renderOutput();
      });
      D.getElementById("mlt-i08-clear").addEventListener("click", function () {
        state.saveOptIn = false;
        saveFailed = false;
        D.getElementById("mlt-i08-save").checked = false;
        S.safeClear(STORAGE_KEY);
        renderOutput();
      });

      var tabs = host.querySelectorAll("[data-i08-msg]");
      for (var m = 0; m < tabs.length; m++) {
        tabs[m].addEventListener("click", function () {
          activeMsg = this.getAttribute("data-i08-msg") || "driver";
          for (var n = 0; n < tabs.length; n++) tabs[n].classList.toggle("is-active", tabs[n] === this);
          var st = readState();
          var newLand = st.schedMin + (st.status === "cancelled" ? 0 : st.delay);
          var newExit = newLand + st.buffer;
          D.getElementById("mlt-i08-msgbox").value = buildMsg(st, computeCars(st), getNightInfo(st, st.schedMin + st.buffer, newExit), newLand, newExit, activeMsg);
          D.getElementById("mlt-i08-cstatus").textContent = "";
        });
      }

      D.getElementById("mlt-i08-copy").addEventListener("click", function () {
        var box = D.getElementById("mlt-i08-msgbox");
        S.copyText(box.value, box, function (ok) {
          var cs = D.getElementById("mlt-i08-cstatus");
          cs.className = ok ? "mlt-status" : "mlt-status is-warn";
          cs.textContent = ok ? t("Copied to clipboard.", "已複製到剪貼簿。") : t("Clipboard unavailable — select and copy above.", "此環境無法自動複製，請手動複製上方文字。");
        });
      });
      D.getElementById("mlt-i08-print").addEventListener("click", function () {
        if (typeof W.print === "function") W.print();
      });
    }

    buildShell();
    applyToDom(state);
    renderOutput();
  }

  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();
})(window, document);
