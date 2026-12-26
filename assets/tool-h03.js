/* Tool H03 — 7th Person vs 5th 28" Suitcase: Alphard Seat-Flip & Multi-Car Triage (Bug-fixed, Scoped)
   Fixes: honest QuotaExceededError reporting (never claims Saved on failure); uncapped cars calculation
   for 19–20 pax (ceil(totalPax/6) = 4 cars); explicit s.adults < cars safety alert for multi-car splits
   including 1 adult + child + 5 bags. */
(function (W, D) {
  "use strict";

  var S = W.MLToolShared;
  var ROOT_ID = "ml-tool-h03";
  var TOOL_ID = "H03";
  var CAMPAIGN = "seat_flip_triage";
  var STORAGE_KEY = "ml_h03_triage_v2";

  var ROUTES = {
    hkia_mo: { fromEn: "Hong Kong International Airport", toEn: "Macau", fromZh: "香港國際機場", toZh: "澳門", labelEn: "HK Airport ⇄ Macau (HK$1,600–2,500 / car)", labelZh: "香港機場 ⇄ 澳門（HK$1,600–2,500／車）", nightEn: "HK$0 night fee on HK⇄MO", nightZh: "港澳夜間附加費 HK$0" },
    urban_mo: { fromEn: "Tsim Sha Tsui, Hong Kong", toEn: "Macau", fromZh: "香港尖沙咀", toZh: "澳門", labelEn: "Kowloon / HK Island ⇄ Macau (HK$1,900–2,900 / car)", labelZh: "九龍／港島 ⇄ 澳門（HK$1,900–2,900／車）", nightEn: "HK$0 night fee on HK⇄MO", nightZh: "港澳夜間附加費 HK$0" },
    hk_local: { fromEn: "Hong Kong International Airport", toEn: "Tsim Sha Tsui, Hong Kong", fromZh: "香港國際機場", toZh: "香港尖沙咀", labelEn: "Within Hong Kong (from HK$500; HKIA–TST ~HK$1,100–1,150)", labelZh: "香港本地（HK$500 起；機場至尖沙咀約 HK$1,100–1,150）", nightEn: "+HK$200 night fee within HK", nightZh: "香港本地夜間 +HK$200" },
    mo_local: { fromEn: "Taipa Ferry Terminal, Macau", toEn: "Studio City Macau", fromZh: "澳門氹仔客運碼頭", toZh: "澳門新濠影滙", labelEn: "Within Macau (from HK$300 / car)", labelZh: "澳門本地（HK$300 起／車）", nightEn: "Confirm live quote on booking page", nightZh: "以預訂頁即時報價為準" }
  };

  var LIMITS = {
    adults: [0, 20],
    crd: [0, 8],
    infants: [0, 6],
    bag28: [0, 16],
    bag20: [0, 16]
  };

  var PRESETS = {
    "4p4b": { en: '4 pax + 4×28"', zh: '4 人 + 4×28"', v: { adults: 4, crd: 0, infants: 0, bag28: 4, bag20: 2, stroller: false, golf: false, odd: false, dispatchMode: "standard" } },
    "5p3b": { en: '5 pax + 3×28" (seat-flip)', zh: '5 人 + 3×28"（摺椅翻轉）', v: { adults: 5, crd: 0, infants: 0, bag28: 3, bag20: 2, stroller: false, golf: false, odd: false, dispatchMode: "standard" } },
    "6p5b": { en: '6 pax + 5×28" (5th bag)', zh: '6 人 + 5×28"（第 5 個大箱）', v: { adults: 6, crd: 0, infants: 0, bag28: 5, bag20: 2, stroller: false, golf: false, odd: false, dispatchMode: "large_trunk_req" } },
    "7p2b": { en: '7 pax + 2×28" (7th person)', zh: '7 人 + 2×28"（第 7 個人）', v: { adults: 7, crd: 0, infants: 0, bag28: 2, bag20: 2, stroller: false, golf: false, odd: false, dispatchMode: "standard" } },
    "familyCrd": { en: "4 adults + 2 CRD + stroller", zh: "4 成人 + 2 安全椅 + 嬰兒車", v: { adults: 4, crd: 2, infants: 0, bag28: 3, bag20: 2, stroller: true, golf: false, odd: false, dispatchMode: "standard" } }
  };

  function clamp(val, min, max) {
    var n = parseInt(val, 10);
    if (isNaN(n)) n = min;
    return Math.max(min, Math.min(max, n));
  }

  function calcUnits(s) {
    var extra20 = Math.max(0, s.bag20 - 2);
    var u = s.bag28 + extra20 * 0.5 + (s.stroller ? 1.0 : 0) + (s.golf ? 1.5 : 0) + (s.odd ? 1.5 : 0);
    return Math.round(u * 10) / 10;
  }

  function evaluate(s) {
    var totalPax = s.adults + s.crd + s.infants;
    var units = calcUnits(s);
    var hasOdd = !!(s.stroller || s.golf || s.odd);
    var overPaxLegal = totalPax > 6;
    var hardBagOverflow = s.bag28 > 4 || units > 4.0;
    var stdRowUprightOverflow = totalPax >= 5 && totalPax <= 6 && (s.bag28 > 2 || units > 2.0);
    var largeReqUsed = totalPax >= 5 && totalPax <= 6 && s.dispatchMode === "large_trunk_req";

    // Uncapped legal + luggage car count (supports up to 20+ pax cleanly, e.g., 19–20 pax => 4 cars!)
    var carsByPax = totalPax > 0 ? Math.ceil(totalPax / 6) : 0;
    var carsByBag = totalPax > 0 ? Math.max(1, Math.ceil(s.bag28 / 4), Math.ceil(units / 4.0)) : 0;
    var cars = totalPax === 0 ? 0 : Math.max(carsByPax, carsByBag);

    var verdict = "single_ok_folded", tone = "is-ok", trigger = "none";
    if (totalPax === 0) {
      verdict = "invalid_zero"; tone = "is-warn"; trigger = "zero_pax";
    } else if (overPaxLegal && hardBagOverflow) {
      verdict = "two_cars_both"; tone = "is-stop"; trigger = "both_legal_and_bag";
    } else if (overPaxLegal) {
      verdict = "two_cars_legal_pax"; tone = "is-stop"; trigger = "legal_seat_wall";
    } else if (hardBagOverflow) {
      verdict = "two_cars_bag_overflow"; tone = "is-stop"; trigger = "bag_overflow";
    } else if (stdRowUprightOverflow && !largeReqUsed) {
      verdict = "needs_large_trunk_mpv"; tone = "is-warn"; trigger = "seat_flip_3rd_row";
    } else if (stdRowUprightOverflow && largeReqUsed) {
      verdict = "single_ok_large_trunk_req"; tone = "is-warn"; trigger = "large_trunk_confirm";
    } else if (totalPax >= 5) {
      verdict = "single_ok_upright"; tone = hasOdd ? "is-warn" : "is-ok"; trigger = hasOdd ? "odd_item_confirm" : "none";
    } else {
      verdict = "single_ok_folded"; tone = hasOdd ? "is-warn" : "is-ok"; trigger = hasOdd ? "odd_item_confirm" : "none";
    }

    var split = null;
    if (cars >= 2) {
      var perCar = [];
      var remP = totalPax;
      for (var i = 0; i < cars; i++) {
        var take = Math.ceil(remP / (cars - i));
        perCar.push(take);
        remP -= take;
      }
      var car1Pax = perCar[0];
      var car2Pax = perCar[1] || 0;
      var extraPax = totalPax - car1Pax - car2Pax;
      var car1Bag28 = Math.ceil(s.bag28 / cars);
      var remB28 = s.bag28 - car1Bag28;
      var car2Bag28 = Math.ceil(remB28 / (cars - 1));
      var extraBag28 = Math.max(0, remB28 - car2Bag28);
      split = {
        perCar: perCar,
        car1Pax: car1Pax,
        car2Pax: car2Pax,
        extraPax: extraPax,
        car1Bag28: car1Bag28,
        car2Bag28: car2Bag28,
        extraBag28: extraBag28,
        soloPassengerCargoCar: totalPax === 1
      };
    }

    return {
      totalPax: totalPax,
      units: units,
      hasOdd: hasOdd,
      verdict: verdict,
      tone: tone,
      cars: cars,
      trigger: trigger,
      rowUpright: totalPax >= 5,
      lowAdults: cars >= 2 && s.adults < cars,
      split: split
    };
  }

  function mount() {
    var host = D.getElementById(ROOT_ID);
    if (!host || !S) return;

    var state = {
      locale: S.detectLocale(host),
      route: "hkia_mo",
      adults: 4,
      crd: 0,
      infants: 0,
      bag28: 4,
      bag20: 2,
      stroller: false,
      golf: false,
      odd: false,
      dispatchMode: "standard",
      persist: false,
      storageMsg: "",
      storageWarn: false
    };

    var saved = S.safeLoad(STORAGE_KEY);
    if (saved) {
      if (ROUTES[saved.route]) state.route = saved.route;
      state.adults = clamp(saved.adults, LIMITS.adults[0], LIMITS.adults[1]);
      state.crd = clamp(saved.crd, LIMITS.crd[0], LIMITS.crd[1]);
      state.infants = clamp(saved.infants, LIMITS.infants[0], LIMITS.infants[1]);
      state.bag28 = clamp(saved.bag28, LIMITS.bag28[0], LIMITS.bag28[1]);
      state.bag20 = clamp(saved.bag20, LIMITS.bag20[0], LIMITS.bag20[1]);
      state.stroller = !!saved.stroller;
      state.golf = !!saved.golf;
      state.odd = !!saved.odd;
      state.dispatchMode = saved.dispatchMode === "large_trunk_req" ? "large_trunk_req" : "standard";
      state.persist = true;
    }

    function t(enStr, zhHkStr) { return S.tx(state.locale, enStr, zhHkStr); }
    function isEn() { return state.locale === "en"; }

    function saveIfOptIn() {
      if (!state.persist) return true;
      var ok = S.safeSave(STORAGE_KEY, {
        route: state.route, adults: state.adults, crd: state.crd, infants: state.infants,
        bag28: state.bag28, bag20: state.bag20, stroller: state.stroller, golf: state.golf,
        odd: state.odd, dispatchMode: state.dispatchMode
      });
      if (!ok) {
        state.storageWarn = true;
        state.storageMsg = t("Browser blocked or ran out of storage — counts stay active for this session only.", "瀏覽器封鎖或儲存空間不足——目前輸入僅保留於本次瀏覽。");
      }
      return ok;
    }

    function describe(res) {
      var m = {
        invalid_zero: [
          t("Select Passengers", "請輸入人數"),
          t("Add at least 1 passenger to calculate", "至少須有 1 位乘客才能試算"),
          t("This tool never fabricates a fallback passenger count. Add adults, CRD children, or infants above.", "本工具不會在 0 人時假設人數，請調整上方人數。"),
          t("Not set", "未選擇"),
          t("Zero passengers", "未輸入人數")
        ],
        single_ok_folded: [
          t("1 MPV · 3rd Row Stowed", "1 架 MPV · 第三排收起"),
          res.hasOdd ? t("Seats fit — confirm odd item dimensions before pickup", "座位合規，但特殊物件須提前確認") : t("Within /en/fleet 1–4 pax baseline reference", "符合 /fleet 1–4 人基準參考"),
          t("At 1–4 pax the 3rd row stays stowed (4×28\" + 2×20\" reference — not a fit promise)." + (res.hasOdd ? " Note odd items in booking remarks." : ""), "1–4 人可收起第三排，參考裝載為 4×28\"＋2×20\"（非保證；視實箱而異）。" + (res.hasOdd ? " 特殊物件請於備註寫明尺寸。" : "")),
          t("Stowed (1–4 pax)", "收起（1–4 人）"),
          res.hasOdd ? t("Odd-item check", "異形件待核實") : t("None", "無")
        ],
        single_ok_upright: [
          t("1 MPV · 3rd Row Upright", "1 架 MPV · 第三排立起"),
          res.hasOdd ? t("Tight upright boot — confirm odd items first", "標準尾箱偏緊，特殊物件須先確認") : t("Fits standard 5–6 pax baseline (2×28\" + 2×20\")", "符合標準 5–6 人基準（2×28\"＋2×20\"）"),
          t("At 5–6 pax row 3 stays upright, halving standard 28\" space from 4 to 2. Current bags fit standard reference.", "5–6 人時第三排須立起，標準 28 吋位由 4 個減至 2 個；目前行李在標準基準內。"),
          t("Upright (5–6 pax)", "立起（5–6 人）"),
          res.hasOdd ? t("Odd-item check", "異形件待核實") : t("None", "無")
        ],
        needs_large_trunk_mpv: [
          t("Seat-Flip Zone · Confirm Large-Trunk MPV", "第三排翻轉 · 須申大尾箱或雙車"),
          t("The 5th/6th seat cut standard 28\" trunk space in half", "第 5/6 個人把標準尾箱砍半（僅 2×28\"）"),
          t("Sitting 5–6 upright cuts standard 28\" space from 4 to 2. Request a complimentary large-trunk MPV at booking (4×28\" + 2×20\" ref — subject to dispatch confirmation) or split into 2 cars.", "5–6 人立起第三排後，標準 Alphard 僅參考 2×28\"＋2×20\"。請於下單備註申請免費大尾箱 MPV（須待派車確認，非保證）或分 2 架車。"),
          t("Upright (compressed)", "立起（壓縮尾箱）"),
          t("3rd-row flip (4→2)", "5–6 人立椅減半")
        ],
        single_ok_large_trunk_req: [
          t("1 MPV · Subject to Large-Trunk Confirm", "1 架 MPV · 須確認大尾箱"),
          t("Fits reference only if large-trunk MPV is confirmed", "僅在獲派大尾箱 MPV 時符合參考基準"),
          t("Assumes complimentary large-trunk MPV assignment noted at booking (up to 4×28\" + 2×20\"). Treat as provisional until dispatch confirms.", "按備註申請免費大尾箱 MPV 評估（參考上限 4×28\"＋2×20\"），派車確認前請勿當作保證。"),
          t("Upright (large trunk TBC)", "立起（大尾箱待核）"),
          t("Large-trunk TBC", "大尾箱待確認")
        ],
        two_cars_legal_pax: [
          t(res.cars + " Cars Required · Hard Legal Seat Wall", "須 " + res.cars + " 架車 · 法定座位硬牆"),
          t(res.totalPax + " passengers exceeds the legal 6-pax MPV cap", "共 " + res.totalPax + " 人，已超出單車 6 位法定上限"),
          t("A 7-seat MPV carries max 6 passengers plus driver — lap infants and HK CRD child seats each count as 1 legal seat. Split cleanly across " + res.cars + " cars below.", "七座 MPV 含司機，乘客法定上限 6 人（嬰兒及安全座椅各佔 1 座）。請按下方分拆 " + res.cars + " 架車預訂。"),
          t("Over 1-car legal limit", "單車超載（須分車）"),
          t("7th+ person legal cap", "第 7+ 人法定硬牆")
        ],
        two_cars_bag_overflow: [
          t(res.cars + " Cars Suggested · Boot Overflow", "建議 " + res.cars + " 架車 · 大箱超限"),
          t(state.bag28 > 4 ? (state.bag28 + "×28\" suitcases exceed single-MPV 4×28\" cap") : ("Load (~" + res.units + " units) exceeds 4×28\" single-MPV cap"), state.bag28 > 4 ? ("共 " + state.bag28 + " 個 28\" 大箱，超出單車 4×28\" 上限") : ("折算約 " + res.units + " 單位行李，超出單車 4 單位參考上限")),
          t("Even with ≤6 passengers, the large-trunk MPV reference stops at 4×28\" + 2×20\". Split into " + res.cars + " cars, ship/drop 1 bag, or confirm via WhatsApp.", "即使人數 ≤6，連大尾箱參考上限亦只到 4×28\"＋2×20\"。建議分 " + res.cars + " 架車、減箱或聯絡 WhatsApp 核實。"),
          res.rowUpright ? t("Upright (overflow)", "立起（裝不下）") : t("Stowed (still over)", "已收起（仍超箱）"),
          t("5th+ 28\" / load cap", "第 5+ 箱／超載")
        ],
        two_cars_both: [
          t(res.cars + " Cars Required · Seats & Bags Both Over", "須 " + res.cars + " 架車 · 人數與行李雙重超標"),
          t(res.totalPax + " pax + " + state.bag28 + "×28\" both exceed 1 MPV", res.totalPax + " 人＋" + state.bag28 + "×28\" 同時超出單車上限"),
          t("Both the legal 6-passenger cap and 4×28\" boot reference are exceeded. Use the multi-car split links below and review the Car 1 cancellation rule.", "法定 6 人上限與 4×28\" 尾箱基準同時超標，請依下方分車連結預訂並留意多車取消規則。"),
          t("Dual overflow", "雙重超標"),
          t("Both legal & boot caps", "第 7+ 人＋第 5+ 箱")
        ]
      };
      return m[res.verdict];
    }

    function buildShell() {
      var presetBtns = Object.keys(PRESETS).map(function (k) {
        return '<button type="button" class="mlt-preset-btn" data-h03-preset="' + k + '">' + S.esc(t(PRESETS[k].en, PRESETS[k].zh)) + '</button>';
      }).join("");
      var routeOpts = Object.keys(ROUTES).map(function (k) {
        return '<option value="' + k + '">' + S.esc(t(ROUTES[k].labelEn, ROUTES[k].labelZh)) + '</option>';
      }).join("");

      host.innerHTML =
        '<div class="mlt-shell">' +
          '<div class="mlt-header">' +
            '<div>' +
              '<div class="mlt-eyebrow">' + S.esc(t("Mayline Fleet Capacity Planner · Tool H03", "Mayline 車隊座位與尾箱試算 · H03")) + '</div>' +
              '<h2 class="mlt-title">' + S.esc(t('7th Person vs 5th 28" Suitcase: Alphard Seat-Flip & Multi-Car Triage', "第 7 個人 vs 第 5 個 28 吋喼：Alphard 摺椅與多車分流試算")) + '</h2>' +
              '<p class="mlt-lead">' + S.esc(t('Check whether adding one more passenger (including lap infants or HK child seats) or one more 28" suitcase flips a single 7-seat MPV into 2+ cars.', "一鍵看清多加一位乘客（含手抱嬰兒與香港兒童安全座椅）或多加一個 28 吋寄艙箱，哪一樣先觸發 2 架車以上。")) + '</p>' +
            '</div>' +
            '<div class="mlt-head-actions mlt-no-print"><div class="mlt-lang-switch mlt-hidden" id="mlt-h03-lang"></div></div>' +
          '</div>' +
          '<div class="mlt-presets mlt-no-print"><span class="mlt-preset-lbl">' + S.esc(t("Scenarios:", "常見情境：")) + '</span>' + presetBtns + '</div>' +
          '<div class="mlt-grid">' +
            '<div class="mlt-card">' +
              '<h3>' + S.esc(t("1. Trip, Seats & Bags", "1. 路線、座位與行李")) + '</h3>' +
              '<div class="mlt-field"><label for="mlt-h03-route">' + S.esc(t("Route & Indicative Fare Band", "路線與參考價區間")) + '</label><select id="mlt-h03-route">' + routeOpts + '</select></div>' +
              '<div class="mlt-counter"><div><strong>' + S.esc(t("Adults & older kids (8+ or ≥1.35m)", "成人及較大小童（8 歲起或 ≥1.35 米）")) + '</strong><span>' + S.esc(t("Counts as 1 legal seat (max 20).", "佔 1 個法定座位（最多 20）。")) + '</span></div>' +
                '<div class="mlt-stepper"><button type="button" class="mlt-step-btn" data-h03-dec="adults">−</button><input type="number" id="mlt-h03-adults" class="mlt-step-val" min="0" max="20" value="4"><button type="button" class="mlt-step-btn" data-h03-inc="adults">+</button></div></div>' +
              '<div class="mlt-counter"><div><strong>' + S.esc(t("HK CRD child seats (<8 & <1.35m)", "香港兒童安全座椅（<8 歲且 <1.35 米）")) + '</strong><span>' + S.esc(t("Mandatory in HK private cars; free to request; counts as 1 seat.", "香港私家車法定必用；可免費備註；佔 1 座。")) + '</span></div>' +
                '<div class="mlt-stepper"><button type="button" class="mlt-step-btn" data-h03-dec="crd">−</button><input type="number" id="mlt-h03-crd" class="mlt-step-val" min="0" max="8" value="0"><button type="button" class="mlt-step-btn" data-h03-inc="crd">+</button></div></div>' +
              '<div class="mlt-counter"><div><strong>' + S.esc(t("Lap infants (<2 yrs)", "手抱嬰兒（2 歲以下）")) + '</strong><span>' + S.esc(t("Still counts as 1 of the 6 legal passenger seats.", "仍佔單車 6 位法定乘客名額之一。")) + '</span></div>' +
                '<div class="mlt-stepper"><button type="button" class="mlt-step-btn" data-h03-dec="infants">−</button><input type="number" id="mlt-h03-infants" class="mlt-step-val" min="0" max="6" value="0"><button type="button" class="mlt-step-btn" data-h03-inc="infants">+</button></div></div>' +
              '<div class="mlt-total-pill"><span>' + S.esc(t("Total legal seats needed", "所需法定座位合計")) + '</span><span id="mlt-h03-totalpax"></span></div>' +
              '<div class="mlt-counter"><div><strong>' + S.esc(t('28" checked suitcases', "28 吋寄艙大箱")) + '</strong><span>' + S.esc(t("Hard-shell or full-size checked cases.", "硬殼或標準大型寄艙箱。")) + '</span></div>' +
                '<div class="mlt-stepper"><button type="button" class="mlt-step-btn" data-h03-dec="bag28">−</button><input type="number" id="mlt-h03-bag28" class="mlt-step-val" min="0" max="16" value="4"><button type="button" class="mlt-step-btn" data-h03-inc="bag28">+</button></div></div>' +
              '<div class="mlt-counter"><div><strong>' + S.esc(t('20" carry-on bags', "20 吋登機箱")) + '</strong><span>' + S.esc(t("Beyond 2 pcs uses ~2×20\" ≈ 1×28\" planning estimate.", "超過 2 個按約 2×20\"≈1×28\" 規劃示意換算。")) + '</span></div>' +
                '<div class="mlt-stepper"><button type="button" class="mlt-step-btn" data-h03-dec="bag20">−</button><input type="number" id="mlt-h03-bag20" class="mlt-step-val" min="0" max="16" value="2"><button type="button" class="mlt-step-btn" data-h03-inc="bag20">+</button></div></div>' +
              '<label class="mlt-check"><input type="checkbox" id="mlt-h03-stroller"><span><strong>' + S.esc(t("Foldable stroller", "可摺疊嬰兒車")) + '</strong> ' + S.esc(t("(~1×28\" bulk est.)", "（約佔 1×28\" 體積）")) + '</span></label>' +
              '<label class="mlt-check"><input type="checkbox" id="mlt-h03-golf"><span><strong>' + S.esc(t("Golf bag(s)", "高爾夫球袋")) + '</strong> ' + S.esc(t("(~1.5×28\" diagonal est.)", "（約佔 1.5×28\" 斜放空間）")) + '</span></label>' +
              '<label class="mlt-check"><input type="checkbox" id="mlt-h03-odd"><span><strong>' + S.esc(t("Folding wheelchair / oversized box", "摺疊輪椅／超大紙箱")) + '</strong></span></label>' +
              '<div class="mlt-field" style="margin-top:10px;"><label for="mlt-h03-dispatch">' + S.esc(t("5–6 pax MPV dispatch assumption", "5–6 人派車假設")) + '</label>' +
                '<select id="mlt-h03-dispatch">' +
                  '<option value="standard">' + S.esc(t('Standard Alphard (2×28" + 2×20" ref.)', '標準 Alphard（5–6 人參考 2×28"＋2×20"）')) + '</option>' +
                  '<option value="large_trunk_req">' + S.esc(t('Request complimentary large-trunk MPV (up to 4×28" + 2×20", TBC)', '備註申請免費大尾箱 MPV（參考上限 4×28"＋2×20"，待核實）')) + '</option>' +
                '</select>' +
              '</div>' +
              '<div class="mlt-storage-bar mlt-no-print">' +
                '<label><input type="checkbox" id="mlt-h03-persist"><span>' + S.esc(t("Save counts in browser (off by default)", "只存本機瀏覽器（預設關閉）")) + '</span></label>' +
                '<button type="button" class="mlt-btn mlt-btn-sm" id="mlt-h03-clear">' + S.esc(t("Clear", "清除")) + '</button>' +
              '</div>' +
              '<div id="mlt-h03-smsg" class="mlt-status"></div>' +
            '</div>' +
            '<div>' +
              '<div class="mlt-card" aria-live="polite">' +
                '<h3>' + S.esc(t("2. Verdict & Seat-Flip Breakdown", "2. 判斷結果與摺椅分流")) + '</h3>' +
                '<div id="mlt-h03-verdict" class="mlt-verdict is-ok"></div>' +
                '<div class="mlt-cabin">' +
                  '<div class="mlt-cabin-head"><span>' + S.esc(t("7-Seat Alphard Layout (1 driver + max 6 pax)", "七座 Alphard 示意（1 司機＋乘客上限 6 人）")) + '</span><span>' + S.esc(t("40-series ref: 1,160 mm stowed / 195 mm back", "40 系參考：收起 1,160 mm／拉後 195 mm")) + '</span></div>' +
                  '<div class="mlt-cabin-grid">' +
                    '<div class="mlt-row-cell"><strong>' + S.esc(t("Row 1", "前排")) + '</strong><div class="mlt-dots" id="mlt-h03-r1"></div></div>' +
                    '<div class="mlt-row-cell"><strong>' + S.esc(t("Row 2", "中排")) + '</strong><div class="mlt-dots" id="mlt-h03-r2"></div></div>' +
                    '<div class="mlt-row-cell"><strong>' + S.esc(t("Row 3", "第三排")) + '</strong><div class="mlt-dots" id="mlt-h03-r3"></div></div>' +
                    '<div class="mlt-row-cell is-ok" id="mlt-h03-boot"><strong>' + S.esc(t("Rear Boot", "尾箱")) + '</strong><div id="mlt-h03-boot-txt" style="margin-top:5px;font-weight:600;"></div></div>' +
                  '</div>' +
                '</div>' +
                '<div class="mlt-meters">' +
                  '<div class="mlt-meter"><strong>' + S.esc(t("If you add +1 more person", "如果再加 +1 個人")) + '</strong><span id="mlt-h03-nextp"></span></div>' +
                  '<div class="mlt-meter"><strong>' + S.esc(t('If you add +1 more 28" suitcase', "如果再加 +1 個 28 吋喼")) + '</strong><span id="mlt-h03-nextb"></span></div>' +
                '</div>' +
                '<div id="mlt-h03-warns"></div>' +
                '<div class="mlt-cta-row mlt-no-print" id="mlt-h03-ctas"></div>' +
                '<div class="mlt-rule18">' + S.esc(S.rule18Copy(state.locale)) + '</div>' +
              '</div>' +
              '<div class="mlt-card">' +
                '<h3>' + S.esc(t("3. Zero-PII Group-Chat Triage Card", "3. 零個資群組決策卡")) + '</h3>' +
                '<textarea id="mlt-h03-share" class="mlt-share-box" readonly></textarea>' +
                '<div class="mlt-cta-row mlt-no-print">' +
                  '<button type="button" class="mlt-btn mlt-btn-primary mlt-btn-sm" id="mlt-h03-copy">' + S.esc(t("Copy summary", "複製摘要")) + '</button>' +
                  '<button type="button" class="mlt-btn mlt-btn-sm" id="mlt-h03-print">' + S.esc(t("Print / PDF", "列印／PDF")) + '</button>' +
                '</div>' +
                '<div id="mlt-h03-cstatus" class="mlt-status"></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div id="ml-tool-debug-h03" class="mlt-debug mlt-hidden"><strong>Telemetry Debug · H03</strong><pre id="ml-tool-debug-pre-h03">[]</pre></div>' +
        '</div>';

      S.renderLangButtons(D.getElementById("mlt-h03-lang"), state.locale, function (next) {
        state.locale = next;
        buildShell();
        syncControls();
        renderOutput(false);
      });
      bindControls();
    }

    function syncControls() {
      D.getElementById("mlt-h03-route").value = state.route;
      D.getElementById("mlt-h03-adults").value = String(state.adults);
      D.getElementById("mlt-h03-crd").value = String(state.crd);
      D.getElementById("mlt-h03-infants").value = String(state.infants);
      D.getElementById("mlt-h03-bag28").value = String(state.bag28);
      D.getElementById("mlt-h03-bag20").value = String(state.bag20);
      D.getElementById("mlt-h03-stroller").checked = state.stroller;
      D.getElementById("mlt-h03-golf").checked = state.golf;
      D.getElementById("mlt-h03-odd").checked = state.odd;
      D.getElementById("mlt-h03-dispatch").value = state.dispatchMode;
      D.getElementById("mlt-h03-persist").checked = state.persist;
    }

    function renderOutput(emitInteract) {
      var res = evaluate(state);
      var d = describe(res);
      var r = ROUTES[state.route];

      D.getElementById("mlt-h03-totalpax").textContent = t(res.totalPax + " / 6 max per MPV", res.totalPax + " 位 ／ 單車上限 6 位");

      var vb = D.getElementById("mlt-h03-verdict");
      vb.className = "mlt-verdict " + res.tone;
      vb.innerHTML =
        '<span class="mlt-verdict-pill">' + S.esc(d[0]) + '</span>' +
        '<h3 class="mlt-verdict-title" style="border:0;padding:0;">' + S.esc(d[1]) + '</h3>' +
        '<p class="mlt-verdict-body">' + S.esc(d[2]) + '</p>' +
        '<div class="mlt-stats">' +
          '<div class="mlt-stat"><div class="k">' + S.esc(t("Cars Needed", "建議車數")) + '</div><div class="v">' + S.esc(res.cars === 0 ? "—" : (res.cars + t(" MPV" + (res.cars > 1 ? "s" : ""), " 架 MPV"))) + '</div></div>' +
          '<div class="mlt-stat"><div class="k">' + S.esc(t("3rd Row", "第三排狀態")) + '</div><div class="v">' + S.esc(d[3]) + '</div></div>' +
          '<div class="mlt-stat"><div class="k">' + S.esc(t("Flip Factor", "首要觸發")) + '</div><div class="v">' + S.esc(d[4]) + '</div></div>' +
        '</div>';

      // Cabin schematic (first car preview)
      function dot(cls, txt) { return '<span class="mlt-dot ' + cls + '">' + S.esc(txt) + '</span>'; }
      var tokens = [];
      for (var i = 0; i < state.crd; i++) tokens.push(dot("mlt-dot-crd", "CRD"));
      for (var j = 0; j < state.infants; j++) tokens.push(dot("mlt-dot-inf", t("INF", "嬰")));
      for (var k = 0; k < state.adults; k++) tokens.push(dot("mlt-dot-adult", t("A", "成")));
      var shown = tokens.slice(0, 6);
      var r2 = shown.slice(0, 2), r3 = shown.slice(2, 5), r1p = shown.slice(5, 6);
      D.getElementById("mlt-h03-r1").innerHTML = dot("mlt-dot-drv", t("DRV", "司機")) + (r1p[0] || dot("mlt-dot-empty", t("open", "空")));
      D.getElementById("mlt-h03-r2").innerHTML = (r2[0] || dot("mlt-dot-empty", "—")) + (r2[1] || dot("mlt-dot-empty", "—"));
      D.getElementById("mlt-h03-r3").innerHTML = (res.totalPax >= 1 && res.totalPax <= 4 && r3.length === 0)
        ? dot("mlt-dot-folded", t("Folded flat", "第三排收起"))
        : (r3[0] || dot("mlt-dot-empty", "—")) + (r3[1] || dot("mlt-dot-empty", "—")) + (res.totalPax >= 5 ? (r3[2] || dot("mlt-dot-empty", "—")) : "");

      var bootEl = D.getElementById("mlt-h03-boot");
      bootEl.className = "mlt-row-cell " + res.tone;
      D.getElementById("mlt-h03-boot-txt").textContent =
        state.bag28 + '×28" + ' + state.bag20 + '×20"' + (res.totalPax > 6 ? t(" (+" + (res.totalPax - 6) + " → Car 2+)", "（多出 " + (res.totalPax - 6) + " 人移至後車）") : "");

      // Next-item meters
      var plusP = evaluate({ route: state.route, adults: state.adults + 1, crd: state.crd, infants: state.infants, bag28: state.bag28, bag20: state.bag20, stroller: state.stroller, golf: state.golf, odd: state.odd, dispatchMode: state.dispatchMode });
      var plusB = evaluate({ route: state.route, adults: state.adults, crd: state.crd, infants: state.infants, bag28: state.bag28 + 1, bag20: state.bag20, stroller: state.stroller, golf: state.golf, odd: state.odd, dispatchMode: state.dispatchMode });
      D.getElementById("mlt-h03-nextp").textContent = res.totalPax === 6
        ? t("6→7 pax: HARD LEGAL WALL. Must book 2 cars or split via transit.", "6→7 人：觸發法定硬牆，必須改 2 架車或分流部分人搭公共交通。")
        : (res.totalPax === 4 && (state.bag28 > 2 || res.units > 2)
          ? t("4→5 pax: flips 3rd row upright, halving standard 28\" space (4→2).", "4→5 人：第三排立起，標準 28 吋位由 4 砍半至 2。")
          : t("Moves cars from " + res.cars + " → " + plusP.cars + " (" + plusP.totalPax + " pax total).", "車數變化：" + res.cars + " → " + plusP.cars + " 架（共 " + plusP.totalPax + " 人）。"));
      D.getElementById("mlt-h03-nextb").textContent = (state.bag28 === 4 && res.totalPax >= 1 && res.totalPax <= 6)
        ? t("4→5×28\": crosses single-MPV 4×28\" cap — triggers 2 cars or dropping 1 bag.", "4→5 個 28\"：超出單車參考上限，觸發 2 架車或減箱。")
        : t("Moves cars from " + res.cars + " → " + plusB.cars + " (" + (state.bag28 + 1) + "×28\" total).", "車數變化：" + res.cars + " → " + plusB.cars + " 架（共 " + (state.bag28 + 1) + "×28\"）。");

      // Warnings (including adults < cars safety rule!)
      var warns = [];
      if (res.lowAdults) {
        warns.push({
          cls: "is-stop",
          txt: t(
            "Safety Alert — Fewer Adults Than Vehicles: " + state.adults + " adult(s) for " + res.cars + " MPV(s) leaves at least one vehicle with 0 accompanying adults. Assign at least 1 adult per car, ship 1 bag, or confirm via WhatsApp.",
            "安全警示（成人少於車數）：目前僅 " + state.adults + " 位成人但需 " + res.cars + " 架 MPV，代表至少一架車無成人陪同。請確認每車至少一位成人、寄運 1 箱或聯絡 WhatsApp 安排。"
          )
        });
      }
      if (res.cars >= 2) {
        warns.push({
          cls: "is-warn",
          txt: t(
            "Multi-Car Cancellation Rule: Each car is a separate booking. Cancelling full-fare Car 1 while Car 2+ proceed withholds one car's discount (plus meet & greet fee if chosen) from Car 1's refund — never below zero.",
            "多車取消扣回提醒：每架車屬獨立訂單；若只取消原價車（Car 1）而保留其餘車輛繼續出行，退款會扣起一架車優惠（及已選舉牌費），絕不低於零。"
          )
        });
      }
      if (state.crd > 0) {
        warns.push({
          cls: "is-info",
          txt: t(
            "HK CRD Rule (eff. 1 Nov 2025): children under 8 AND under 1.35 m require an approved CRD in HK private cars (HK$230 fixed penalty / up to HK$2,000 court). Free to request; each seat counts toward 6-pax max.",
            "香港兒童安全座椅規定（2025-11-01 生效）：未滿 8 歲且不足 1.35 米須用合規安全座椅（罰款 HK$230／法院上限 HK$2,000）。可免費備註，並計入 6 人上限。"
          )
        });
      }
      D.getElementById("mlt-h03-warns").innerHTML = warns.map(function (w) {
        return '<div class="mlt-notice ' + w.cls + '">' + S.esc(w.txt) + '</div>';
      }).join("");

      // Share text
      var share = isEn()
        ? "[Tool:H03] HK/MO MPV Seat-vs-Bag Triage\n" +
          "Route: " + r.fromEn + " → " + r.toEn + " (" + r.nightEn + ")\n" +
          "Seats: " + res.totalPax + " pax (" + state.adults + " adult, " + state.crd + " CRD, " + state.infants + " infant)\n" +
          "Bags: " + state.bag28 + "×28\" + " + state.bag20 + "×20\" | Odd: " + (res.hasOdd ? "Yes" : "None") + "\n" +
          "Verdict: " + d[0] + " — " + res.cars + " MPV(s)" + (res.split ? (" (" + res.split.perCar.join("+") + " split)") : "")
        : S.tx(state.locale, "", "[Tool:H03] 港澳用車座位與行李分流摘要\n" +
          "路線：" + r.fromZh + " → " + r.toZh + "（" + r.nightZh + "）\n" +
          "人數：" + res.totalPax + " 人（" + state.adults + " 成、" + state.crd + " 安全椅、" + state.infants + " 嬰）\n" +
          "行李：" + state.bag28 + "×28\"＋" + state.bag20 + "×20\"｜特殊物件：" + (res.hasOdd ? "有" : "無") + "\n" +
          "結論：" + d[0] + " — 建議 " + res.cars + " 架 MPV" + (res.split ? ("（分車 " + res.split.perCar.join("+") + "）") : ""));
      D.getElementById("mlt-h03-share").value = share;

      // CTAs
      var fromBook = t(r.fromEn, r.fromZh);
      var toBook = t(r.toEn, r.toZh);
      var ctaEl = D.getElementById("mlt-h03-ctas");
      var html = "";
      if (res.cars === 1) {
        var u1 = S.buildBookUrl({ locale: state.locale, toolId: TOOL_ID, campaign: CAMPAIGN, mode: "transfer", from: fromBook, to: toBook, pax: res.totalPax });
        html += '<a class="mlt-btn mlt-btn-primary" data-h03-book="single" href="' + S.esc(u1) + '" rel="noopener">' + S.esc(t("Check live fare (1 car · " + res.totalPax + " pax) →", "查看即時價（1 架車 · " + res.totalPax + " 人）→")) + '</a>';
      } else if (res.cars >= 2) {
        var uC1 = S.buildBookUrl({ locale: state.locale, toolId: TOOL_ID, campaign: CAMPAIGN, mode: "transfer", from: fromBook, to: toBook, pax: Math.max(1, res.split.car1Pax) });
        html += '<a class="mlt-btn mlt-btn-primary" data-h03-book="car1" href="' + S.esc(uC1) + '" rel="noopener">' + S.esc(t("Book Car 1 (" + res.split.car1Pax + " pax · " + res.split.car1Bag28 + "×28\") →", "預訂 Car 1（" + res.split.car1Pax + " 人 · " + res.split.car1Bag28 + "×28\"）→")) + '</a>';
        if (!res.split.soloPassengerCargoCar && res.split.car2Pax >= 1) {
          var uC2 = S.buildBookUrl({ locale: state.locale, toolId: TOOL_ID, campaign: CAMPAIGN, mode: "transfer", from: fromBook, to: toBook, pax: res.split.car2Pax });
          html += '<a class="mlt-btn mlt-btn-secondary" data-h03-book="car2" href="' + S.esc(uC2) + '" rel="noopener">' + S.esc(t("Book Car 2 (" + res.split.car2Pax + " pax · " + res.split.car2Bag28 + "×28\") →", "預訂 Car 2（" + res.split.car2Pax + " 人 · " + res.split.car2Bag28 + "×28\"）→")) + '</a>';
        }
        if (res.cars >= 3) {
          html += '<span class="mlt-hint" style="flex-basis:100%;">' + S.esc(t("Car 3–" + res.cars + " (" + res.split.extraPax + " remaining pax): coordinate together via WhatsApp so no car exceeds 6 seats.", "第 3–" + res.cars + " 架車（尚餘 " + res.split.extraPax + " 人）：請透過 WhatsApp 由專人一次配齊車隊。")) + '</span>';
        }
      }
      if (res.cars > 0) {
        html += '<a class="mlt-btn mlt-btn-wa" id="mlt-h03-wa" href="' + S.esc(S.buildWaUrl(share)) + '" rel="noopener">' + S.esc(t("WhatsApp boot check [Tool:H03]", "WhatsApp 核實尾箱 [Tool:H03]")) + '</a>';
      }
      ctaEl.innerHTML = html;

      var bLinks = ctaEl.querySelectorAll("[data-h03-book]");
      for (var bi = 0; bi < bLinks.length; bi++) {
        bLinks[bi].addEventListener("click", function () {
          S.emit(TOOL_ID, "ml_tool_cta_book", { mode: "transfer", car: this.getAttribute("data-h03-book"), verdict: res.verdict, pax: res.totalPax, cars: res.cars });
        });
      }
      var waEl = D.getElementById("mlt-h03-wa");
      if (waEl) {
        waEl.addEventListener("click", function () {
          S.emit(TOOL_ID, "ml_tool_cta_whatsapp", { verdict: res.verdict, cars: res.cars });
        });
      }

      if (state.persist) saveIfOptIn();
      var smsg = D.getElementById("mlt-h03-smsg");
      if (smsg) {
        smsg.className = state.storageWarn ? "mlt-status is-warn" : "mlt-status";
        smsg.textContent = state.storageMsg;
      }

      if (emitInteract) {
        S.emit(TOOL_ID, "ml_tool_interact", { verdict: res.verdict, pax: res.totalPax, bags28: state.bag28, cars: res.cars });
      }
    }

    function bindControls() {
      var map = { adults: "mlt-h03-adults", crd: "mlt-h03-crd", infants: "mlt-h03-infants", bag28: "mlt-h03-bag28", bag20: "mlt-h03-bag20" };
      Object.keys(map).forEach(function (k) {
        var inp = D.getElementById(map[k]);
        if (!inp) return;
        inp.addEventListener("input", function () {
          state[k] = clamp(this.value, LIMITS[k][0], LIMITS[k][1]);
          renderOutput(true);
        });
      });

      var incs = host.querySelectorAll("[data-h03-inc]");
      for (var i = 0; i < incs.length; i++) {
        incs[i].addEventListener("click", function () {
          var k = this.getAttribute("data-h03-inc");
          state[k] = clamp(state[k] + 1, LIMITS[k][0], LIMITS[k][1]);
          syncControls();
          renderOutput(true);
        });
      }
      var decs = host.querySelectorAll("[data-h03-dec]");
      for (var j = 0; j < decs.length; j++) {
        decs[j].addEventListener("click", function () {
          var k = this.getAttribute("data-h03-dec");
          state[k] = clamp(state[k] - 1, LIMITS[k][0], LIMITS[k][1]);
          syncControls();
          renderOutput(true);
        });
      }

      var pBtns = host.querySelectorAll("[data-h03-preset]");
      for (var p = 0; p < pBtns.length; p++) {
        pBtns[p].addEventListener("click", function () {
          var pk = this.getAttribute("data-h03-preset");
          var pr = PRESETS[pk];
          if (!pr) return;
          for (var f in pr.v) if (Object.prototype.hasOwnProperty.call(pr.v, f)) state[f] = pr.v[f];
          syncControls();
          renderOutput(true);
        });
      }

      D.getElementById("mlt-h03-route").addEventListener("change", function () { state.route = this.value; renderOutput(true); });
      D.getElementById("mlt-h03-stroller").addEventListener("change", function () { state.stroller = !!this.checked; renderOutput(true); });
      D.getElementById("mlt-h03-golf").addEventListener("change", function () { state.golf = !!this.checked; renderOutput(true); });
      D.getElementById("mlt-h03-odd").addEventListener("change", function () { state.odd = !!this.checked; renderOutput(true); });
      D.getElementById("mlt-h03-dispatch").addEventListener("change", function () { state.dispatchMode = this.value; renderOutput(true); });

      D.getElementById("mlt-h03-persist").addEventListener("change", function () {
        state.persist = !!this.checked;
        if (state.persist) {
          var ok = saveIfOptIn();
          if (ok) {
            state.storageWarn = false;
            state.storageMsg = t("Saved locally in this browser (zero server upload).", "已僅存於本機瀏覽器（不上傳伺服器）。");
          }
        } else {
          S.safeClear(STORAGE_KEY);
          state.storageWarn = false;
          state.storageMsg = t("Saved browser draft cleared.", "已清除本機暫存紀錄。");
        }
        renderOutput(false);
      });

      D.getElementById("mlt-h03-clear").addEventListener("click", function () {
        state.persist = false;
        S.safeClear(STORAGE_KEY);
        state.storageWarn = false;
        state.storageMsg = t("Saved browser draft cleared.", "已清除本機暫存紀錄。");
        syncControls();
        renderOutput(false);
      });

      D.getElementById("mlt-h03-copy").addEventListener("click", function () {
        var ta = D.getElementById("mlt-h03-share");
        S.copyText(ta.value, ta, function (ok) {
          var el = D.getElementById("mlt-h03-cstatus");
          el.className = ok ? "mlt-status" : "mlt-status is-warn";
          el.textContent = ok
            ? t("Copied summary to clipboard.", "已複製摘要到剪貼簿。")
            : t("Clipboard unavailable — select the text above and press Ctrl/Cmd+C.", "此瀏覽器未開放剪貼簿，請在上方文字框手動複製。");
        });
      });

      D.getElementById("mlt-h03-print").addEventListener("click", function () {
        if (typeof W.print === "function") W.print();
      });
    }

    buildShell();
    syncControls();
    renderOutput(false);
  }

  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();
})(window, document);
