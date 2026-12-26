/* Tool L02 — One-Question HK & Macau Trip Triage (Bug-fixed, Scoped, EN/繁中/简中)
   Canonical fare names; no fixed expiry cliff; split 8 pax / 9 pax pills
   with Car 1 + Car 2 /book links; h2 heading (no h1/form/tablist); dark-gold homepage ready. */
(function (W, D) {
  "use strict";

  var S = W.MLToolShared;
  var ROOT_ID = "ml-tool-l02";
  var TOOL_ID = "L02";
  var CAMPAIGN = "one_question_hero";
  var STORAGE_KEY = "ml_l02_pref_v2";

  var CHIPS = [
    {
      id: "late_early_flight",
      verdictCode: "night_flight_compare",
      tone: "is-warn",
      en: {
        chipTitle: "Late / early flight",
        chipHint: "23:00–07:00 arrival or dawn departure",
        badge: "Compare buffer & night transit",
        title: "Ferries thin out at night; compare 24/7 Golden Bus vs HK$0-night-fee MPV.",
        summary: "Between 23:00 and 07:00, Hong Kong Airport ⇄ Macau trips carry a HK$0 night surcharge on Mayline (HK local routes add HK$200; HK–Mainland adds HK$100). The HZMB Golden Bus runs 24/7 (HK$70 overnight 00:00–05:59), with connections at both ports.",
        a1Label: "Direct MPV reference",
        a1Val: "HK$2,200 ref. (HKIA) · HK$0 night fee",
        a1Sub: "Daytime FAQ ref. HK$2,200 (/en/faq). /en/pricing HKIA band: HK$1,600–2,500. Whole car up to 6 pax.",
        a2Label: "24/7 public bus anchor",
        a2Val: "HK$70 night Golden Bus + connections",
        a2Sub: "Overnight rate applies 00:00–05:59 (10–15 min headway). Add airport bus or taxi plus Macau port bus 101 (24h, MOP 6 cash / MOP 3 card).",
        bullets: [
          "Delay tracking note: Executive Concierge and First Class track actual landing (60 min free airport waiting); Standard Direct starts free waiting from the scheduled pickup time shown at checkout.",
          "Extra waiting beyond the free allowance is HK$400/hr (part-hour rounded up); settlement follows the fare-tier terms confirmed before payment.",
          "If your airline cancels your flight, contact WhatsApp support at least 4 hours ahead — do not self-cancel on My order."
        ],
        ctaLabel: "Check HKIA → Macau live quote",
        fromEn: "Hong Kong International Airport",
        toEn: "Macau",
        fromZh: "香港國際機場",
        toZh: "澳門",
        pax: 2,
        waText: "[Tool:L02] Late/early flight HKIA-Macau. Comparing 24/7 Golden Bus vs private MPV (no personal details)."
      },
      zh: {
        chipTitle: "深夜或清晨班機",
        chipHint: "23:00–07:00 落地或清早出發",
        badge: "對比夜間接駁與等候規則",
        title: "深夜渡輪班次縮減；先比對 24 小時金巴轉乘與 HK$0 夜間費專車。",
        summary: "23:00–07:00 時段，香港機場 ⇄ 澳門夜間附加費為 HK$0（香港本地另加 HK$200；香港往返內地另加 HK$100）。港珠澳大橋金巴維持 24 小時營運（00:00–05:59 夜間 HK$70），但深夜仍須於兩端口岸自行轉車與搬行李。",
        a1Label: "直達專車參考",
        a1Val: "HK$2,200 參考（機場）· HK$0 夜間費",
        a1Sub: "日間參考價來源：/faq HK$2,200（/pricing 機場區間 HK$1,600–2,500）。整車最多 6 人。",
        a2Label: "24 小時公共交通參考",
        a2Val: "金巴夜間 HK$70 ＋兩端接駁",
        a2Sub: "夜間票價適用 00:00–05:59（約 10–15 分鐘一班）。另加香港端巴士／的士及澳門口岸 101 巴士（全日營運，現金 MOP 6／卡 MOP 3）。",
        bullets: [
          "延誤等候提醒：商務禮賓與頭等尊享追蹤實際落地時間（接機免費等候 60 分鐘）；標準直達由結帳確認之原定上車時間起計。",
          "逾時等候 HK$400／小時（不足一小時計一小時）；結算方式依預訂前確認之服務檔位條款為準。",
          "如航班遭航空公司取消，請於上車前最少 4 小時透過 WhatsApp 聯絡客服處理，切勿自行在「我的訂單」取消。"
        ],
        ctaLabel: "查看香港機場 → 澳門即時價",
        fromEn: "Hong Kong International Airport",
        toEn: "Macau",
        fromZh: "香港國際機場",
        toZh: "澳門",
        pax: 2,
        waText: "[Tool:L02] 深夜或清晨班機（機場⇄澳門），想比較金巴轉乘與專車安排（不含個人資料）。"
      }
    },
    {
      id: "group_bags",
      verdictCode: "group_or_bags",
      tone: "is-info",
      hasSplitWidget: true,
      en: {
        chipTitle: "5–6+ pax or big bags",
        chipHint: "Third row, trunk space & the 6-pax cap",
        badge: "Capacity check before quoting",
        title: "One 7-seat MPV legally caps at 6 passengers — trunk space shrinks as soon as row 3 goes up.",
        summary: "Groups of 5–6 with large check-in bags frequently hit a surprise after booking. Check the exact seat-and-trunk rule before locking flights or hotels, and split cleanly if you reach 7 or more people (infants on laps still count toward 6).",
        a1Label: "1–4 pax (row 3 folded)",
        a1Val: "4 × 28\" + 2 × 20\" suitcases",
        a1Sub: "Comfortable cabin for airport + hotel luggage without leaving a bag behind.",
        a2Label: "5–6 pax (row 3 upright)",
        a2Val: "2 × 28\" + 2 × 20\" standard",
        a2Sub: "Up to 4 × 28\" + 2 × 20\" with large-trunk MPV assignment noted at booking (confirm bulky strollers/golf bags first).",
        bullets: [
          "Single-car law: max 6 passengers per cross-border 7-seat MPV, including infants. Never squeeze 7 people into one booking.",
          "Multi-car rule: if Car 1 (full fare) is cancelled while Car 2+ still travel, one car's discount is withheld from Car 1's refund (never below zero).",
          "Urban HK ⇄ Macau daytime FAQ ref.: HK$2,800 HK Island / HK$2,600 Kowloon / HK$2,400 NT West (/en/pricing urban band HK$1,900–2,900)."
        ],
        ctaLabel: "Check MPV live quote",
        fromEn: "Hong Kong",
        toEn: "Macau",
        fromZh: "香港",
        toZh: "澳門",
        pax: 6,
        waText: "[Tool:L02] 5-6+ pax or bulky bags HK-Macau. Checking MPV trunk fit / multi-car split (no personal details)."
      },
      zh: {
        chipTitle: "5–6 人以上或大行李",
        chipHint: "第三排摺疊、尾箱上限與法定 6 人線",
        badge: "先核人數與尾箱再詢價",
        title: "單台 7 座 MPV 法定上限 6 人；一拉起第三排，尾箱裝載量立刻收緊。",
        summary: "5–6 人帶大箱常會在出發當天才發現塞不下。請先對照實裝規格；滿 7 人（含手抱嬰兒）必須拆成兩台車以上，不可擠單車。",
        a1Label: "1–4 人（收起第三排）",
        a1Val: "4 個 28 吋＋2 個 20 吋箱",
        a1Sub: "跨城搬行李餘裕充足。",
        a2Label: "5–6 人（第三排豎起）",
        a2Val: "標準 2 個 28 吋＋2 個 20 吋箱",
        a2Sub: "如於預訂時註明安排大尾箱 MPV，可放至 4 個 28 吋＋2 個 20 吋箱（嬰兒車、輪椅或球包請先確認）。",
        bullets: [
          "合法載客上限：每台跨境 7 座 MPV 最多 6 位乘客（嬰兒同樣計 1 位）；7 人或以上須分車。",
          "多車訂單提醒：若取消正價主車（Car 1）而其他車輛照常出行，退款將扣除一台車的折扣（不低於零）。",
          "日間參考價（/faq）：港島 HK$2,800／九龍 HK$2,600／新界西 HK$2,400（/pricing 市區區間 HK$1,900–2,900）。"
        ],
        ctaLabel: "查看港澳專車即時價",
        fromEn: "Hong Kong",
        toEn: "Macau",
        fromZh: "香港",
        toZh: "澳門",
        pax: 6,
        waText: "[Tool:L02] 5–6 人以上或大件行李（港澳線），想核對尾箱／拆車安排（不含個人資料）。"
      }
    },
    {
      id: "kids_elders",
      verdictCode: "kids_elders_car",
      tone: "is-info",
      en: {
        chipTitle: "Kids (<1.35 m) / elders",
        chipHint: "HK car-seat law, stairs & border pacing",
        badge: "Safety & mobility first",
        title: "Private cars in HK legally require child seats for children under 8 and under 1.35 m.",
        summary: "For families with toddlers or mobility-limited elders, the practical gain is avoiding ferry stairs, repeated luggage lifts, and child-seat guesswork. Check child concession rules and passport border limits before deciding.",
        a1Label: "HK legal child-seat rule",
        a1Val: "Under 8 yrs & under 1.35 m",
        a1Sub: "Applies front & rear in private cars since 1 Nov 2025 (HK$230 fixed penalty / up to HK$2,000 court fine). Complimentary seats on Mayline when requested at booking.",
        a2Label: "Border & bus rules to check",
        a2Val: "Visa-free Macau entry only · Bus rules differ",
        a2Sub: "Stay-in-car applies only to Macau Port entry for visa-free passports (not HK departure or return). Golden Bus child wording differs across portals: HK TD prints OR (under 12 or <1.2 m); Macau DSAT prints AND.",
        bullets: [
          "Each child seat occupies 1 full seat inside the 6-passenger vehicle limit. Infant rear-facing seats booked close to pickup require dispatch confirmation.",
          "Step-free pacing: door-to-door pickup eliminates hauling a stroller or walker through two ferry halls and bridge bus queues.",
          "If travelling with healthy adults only on a light day trip, check the 'Just 1–2 light adults daytime' option instead."
        ],
        ctaLabel: "Check family MPV live quote",
        fromEn: "Hong Kong",
        toEn: "Macau",
        fromZh: "香港",
        toZh: "澳門",
        pax: 4,
        waText: "[Tool:L02] Family with young child (<1.35m) or elders HK-Macau. Checking free child seat & pacing (no personal details)."
      },
      zh: {
        chipTitle: "幼童（未滿 1.35 米）或長輩",
        chipHint: "香港強制座椅新例、樓梯與過關步調",
        badge: "安全與無障礙優先",
        title: "香港私家車載未滿 8 歲且不足 1.35 米兒童，法例規定必須使用兒童束縛設備。",
        summary: "帶幼兒或行動較慢的長輩，真正的價值在於免去碼頭樓梯、反覆搬箱和臨場找安全座椅。決策前請順手核對兩地金巴小童票規差異與免下車邊界。",
        a1Label: "香港私家車法例門檻",
        a1Val: "未滿 8 歲且未達 1.35 米",
        a1Sub: "2025 年 11 月 1 日起前後排同樣適用（定額罰款 HK$230，法院最高可罰 HK$2,000）。Mayline 預訂時註明可免費安排座椅。",
        a2Label: "過關與巴士口徑差異",
        a2Val: "免下車僅限澳門入境 · 兩地小童票寫法不一",
        a2Sub: "隨車過關僅涵蓋持免簽護照入境澳門口岸（不含香港出境及返港）。金巴小童半價：香港運輸署寫「或（OR）」，澳門交通事務局寫「及（AND）」，購票請以現場為準。",
        bullets: [
          "安全座椅佔用車內 1 個正式座位，仍受單車 6 人上限約束；臨近出發之嬰兒後向式座椅須由調度確認。",
          "少搬行李與免爬樓梯：點對點直達可省卻推嬰兒車或助行架穿越大廳及排隊上下巴。",
          "若實際只有健康成人且輕裝日間往返，可改點「1–2 位大人輕裝日間出行」。"
        ],
        ctaLabel: "查看親子／長輩專車即時價",
        fromEn: "Hong Kong",
        toEn: "Macau",
        fromZh: "香港",
        toZh: "澳門",
        pax: 4,
        waText: "[Tool:L02] 同行有幼童（未滿 1.35 米）或長輩（港澳線），想確認免費兒童座椅及接駁（不含個人資料）。"
      }
    },
    {
      id: "single_crossing",
      verdictCode: "single_crossing_compare",
      tone: "is-warn",
      en: {
        chipTitle: "Crossing HK⇄Macau once",
        chipHint: "Bridge bus vs ferry vs private car",
        badge: "Side-by-side anchor",
        title: "Compare real total cost and terminal friction — there is no one-size answer.",
        summary: "For a single daytime crossing, 1–2 light adults save heavily on the Golden Bus or ferry. Once you reach 4–6 people, carry heavy bags, or need to catch a tight flight at HKIA, a direct MPV (100 cross-border quotas total: 60 HK / 40 MO) narrows the gap fast.",
        a1Label: "Public crossing anchors",
        a1Val: "Bus HK$65–70 · Ferry HK$192–242",
        a1Sub: "Golden Bus: HK$65 day (06:00–23:59) / HK$70 night (00:00–05:59) + feeder bus + Macau DSAT 101/102/103 (MOP 6 cash / MOP 3 card). Cotai Water Jet Cotai Class: HK$192 wd / HK$209 we / HK$242 night (last sailings 22:30 / 23:59 on selected dates — verify live timetable).",
        a2Label: "Direct MPV reference + flight buffer",
        a2Val: "HK$2,400–2,800 urban · HK$2,200 HKIA",
        a2Sub: "Per /en/faq daytime references (/en/pricing urban HK$1,900–2,900; HKIA HK$1,600–2,500). MO→HKIA flight buffer: leave 4–4.5 hr early (4.5–5 hr on weekend evenings/holidays).",
        bullets: [
          "Urban HK taxi reference (eff. 14 Jul 2024): HK$29 flagfall + HK$6 per trunk bag + harbour tunnel return toll where applicable.",
          "Only 100 cross-border hire-car quotas exist across HK and Macau (60 HK / 40 MO) for point-to-point bridge rides; mid-route boarding and Mainland entry via HZMB are not permitted.",
          "If your group is 1–2 light adults in the daytime, take the bus or ferry — save the private car budget for your hotel or dinner."
        ],
        ctaLabel: "Check one-way HK → Macau quote",
        fromEn: "Hong Kong",
        toEn: "Macau",
        fromZh: "香港",
        toZh: "澳門",
        pax: 4,
        waText: "[Tool:L02] Single HK-Macau crossing comparison. Want a quick quote benchmark vs bus/ferry (no personal details)."
      },
      zh: {
        chipTitle: "單程往返港澳一次",
        chipHint: "金巴 vs 渡輪 vs 跨境專車",
        badge: "一屏橫向參考",
        title: "先比較門到門總成本與轉乘體力，不同人數答案完全不同。",
        summary: "日間單程 1–2 位輕裝成人，搭金巴或渡輪能省不少錢；若是 4–6 人、大箱多或須銜接香港機場國際航班，直達專車（兩地合計僅 100 個配額：香港 60／澳門 40）差距便明顯收窄。",
        a1Label: "公共交通參考價",
        a1Val: "金巴 HK$65–70 · 金光飛航 HK$192–242",
        a1Sub: "金巴日間 HK$65（06:00–23:59）／夜間 HK$70（00:00–05:59）另加兩端接駁及澳門 101／102／103（現金 MOP 6／卡 MOP 3）。金光飛航標準艙：平日 HK$192／週末 HK$209／夜航 HK$242（晚班 22:30／23:59 依指定日子開行，出發前請核對最新班表）。",
        a2Label: "直達專車參考與趕機緩衝",
        a2Val: "市區 HK$2,400–2,800 · 機場 HK$2,200",
        a2Sub: "日間參考價來源：/faq（/pricing 市區 HK$1,900–2,900，機場 HK$1,600–2,500）。澳門→香港機場建議預留 4–4.5 小時（週末傍晚或假期 4.5–5 小時）。",
        bullets: [
          "香港市區的士參考（2024 年 7 月 14 日起）：起步 HK$29、每件行李 HK$6，過海另加回程隧道費。",
          "港澳大橋跨境出租車兩地總配額僅 100 個（香港 60／澳門 40），屬點對點預約服務，中途不得上落客，亦不可經大橋進出內地。",
          "如屬日間 1–2 人輕裝出行，直接選巴士或渡輪，把預算留在酒店或餐飲更實用。"
        ],
        ctaLabel: "查看香港 → 澳門單程即時價",
        fromEn: "Hong Kong",
        toEn: "Macau",
        fromZh: "香港",
        toZh: "澳門",
        pax: 4,
        waText: "[Tool:L02] 單程港澳過橋比較，想對比金巴／渡輪與專車參考價（不含個人資料）。"
      }
    },
    {
      id: "still_comparing",
      verdictCode: "early_planning_hold",
      tone: "is-info",
      en: {
        chipTitle: "Still comparing flights / dates",
        chipHint: "Nothing booked yet — zero commitment",
        badge: "Pre-booking checklist",
        title: "Check three irreversible traps before buying non-refundable tickets.",
        summary: "You do not need to book a car today — and you should never be pushed for a flight number before your trip is real. Share this 3-point check with whoever is booking flights and hotels.",
        a1Label: "Rule of thumb #1: Direction & buffer",
        a1Val: "4–4.5 hr MO → HKIA (4.5–5 hr peaks)",
        a1Sub: "Flying out of HKG after a Macau last night costs half a day of margin. Compare visiting Macau first vs staying in HK the final night.",
        a2Label: "Rule of thumb #2: Border eligibility",
        a2Val: "Check passport BEFORE assuming stay-in-car",
        a2Sub: "Macau visa-free rules have exceptions (for example, diplomatic vs ordinary passports). Verify on official immigration portals first.",
        bullets: [
          "Trap 3 — Evening cutoffs: verify live Cotai Water Jet / TurboJET night schedules before choosing a late show or red-eye flight (selected late sailings do not run every day).",
          "Base-hotel sanity check: adding a 1-night Macau move with heavy suitcases adds two check-in/out cycles. Storing large bags in HK and crossing light can beat hauling everything.",
          "No commitment needed: copy the summary below into your group chat, vote on flights first, and return only once dates are firm."
        ],
        ctaLabel: "Browse live routes & fares (no login)",
        fromEn: "Hong Kong International Airport",
        toEn: "Macau",
        fromZh: "香港國際機場",
        toZh: "澳門",
        pax: 2,
        waText: "[Tool:L02] Flights & hotels NOT booked yet. Looking for a quick sanity check on HK-Macau timing (no personal details)."
      },
      zh: {
        chipTitle: "機票／酒店未訂，還在比較",
        chipHint: "尚未鎖定行程 · 毋須承諾",
        badge: "鎖票前三點快查",
        title: "按下「不可退機票／酒店」前，先核對三個事後難補救的陷阱。",
        summary: "今天完全不用急著訂車，更不需要先填航班號。把下面這三點直接傳進家庭／同行群組，一起決定住宿順序與航班時段。",
        a1Label: "快查一：澳門返港趕機緩衝",
        a1Val: "預留 4–4.5 小時（尖峰／假日 4.5–5 小時）",
        a1Sub: "最後一晚住澳門再去香港機場起飛，等於先消耗半天時間；可評估把澳門排在首晚或最後一晚改住香港。",
        a2Label: "快查二：護照免下車例外",
        a2Val: "先查護照資格，別假定人人免下車",
        a2Sub: "澳門免簽清單存在例外（例如外交護照與普通護照規則不同），出發前應先以官方出入境網頁核對。",
        bullets: [
          "陷阱三（晚班尾班班表）：金光飛航與噴射飛航晚班班次會依日子調整，排晚間演出或紅眼機前須核實當日最新班表。",
          "行李與換酒店：帶大箱硬拆 1 晚住澳門會多出兩次寄箱退房；評估是否把大箱寄存在香港酒店、只背輕包過海。",
          "無壓力保存：按下方按鈕把這段核對摘要貼給同行者投票，機票確定後再回來查即時車價。"
        ],
        ctaLabel: "純瀏覽港澳路線即時價（免登入）",
        fromEn: "Hong Kong International Airport",
        toEn: "Macau",
        fromZh: "香港國際機場",
        toZh: "澳門",
        pax: 2,
        waText: "[Tool:L02] 機票與酒店尚未預訂，鎖票前想先確認港澳動線與緩衝時間是否合理（不含個人資料）。"
      }
    },
    {
      id: "light_adults_transit",
      verdictCode: "TRANSIT_WINS",
      tone: "is-ok",
      highlightA1Green: true,
      en: {
        chipTitle: "Just 1–2 light adults daytime",
        chipHint: "Carry-on / backpack · flexible timing",
        badge: "TRANSIT WINS",
        title: "Skip the private car. Take the bus or Airport Express + Golden Bus.",
        summary: "Honest answer: for 1–2 light daytime adults with no mobility hurdles, a cross-border private car does not earn its fare. Save over HK$2,000 and spend it on food or a better room.",
        a1Label: "Recommended public route",
        a1Val: "~HK$103–113 / person [Simulated est.]",
        a1Sub: "A21 (HK$34.6) or A11 (HK$41.9) → Golden Bus HK$65 daytime (06:00–23:59) → Macau DSAT 101/102/103 (MOP 6 cash / MOP 3 card; 101 runs 24h, 102 06:00–24:00, 103 06:00–23:30) or free hotel shuttles.",
        a2Label: "Alternative rail / car contrast",
        a2Val: "AE HK$105–130 vs MPV HK$2,200–2,800 ref.",
        a2Sub: "Airport Express Octopus / QR: HK$120/$130 HK, HK$105/$115 Kowloon, HK$73/$80 Tsing Yi. Direct MPV FAQ references: HK$2,200 HKIA / HK$2,600 Kowloon / HK$2,800 HK Island.",
        bullets: [
          "Daytime Golden Bus operates 06:00–23:59 with frequent peak headways (~5 min peak / 10–15 min non-peak).",
          "Macau port buses 101, 102, and 103 are the active DSAT route numbers (renamed 7 Feb 2026).",
          "Quiet backup bridge: go light outbound by bus; keep one optional quote link only if rain, delays, or extra shopping bags hit your return leg."
        ],
        ctaLabel: "Optional backup: Macau → HKIA quote",
        fromEn: "Macau",
        toEn: "Hong Kong International Airport",
        fromZh: "澳門",
        toZh: "香港國際機場",
        pax: 2,
        waText: "[Tool:L02] Outbound is 1-2 light adults by transit; saving a backup quote option for return leg / rain / shopping bags (no personal details)."
      },
      zh: {
        chipTitle: "1–2 位大人輕裝日間出行",
        chipHint: "登機箱或背囊 · 時間有彈性",
        badge: "大眾運輸更划算",
        title: "別花錢包專車。日間輕裝直接搭巴士或機場快綫＋金巴。",
        summary: "老實說：1–2 位行動自如、輕裝的日間成人旅客，包跨境專車並不划算。省下超過 HK$2,000，留作餐飲或升級酒店更有感。",
        a1Label: "建議公共交通走法",
        a1Val: "每人約 HK$103–113 [模擬估算]",
        a1Sub: "A21（HK$34.6）或 A11（HK$41.9）往口岸 → 金巴日間 HK$65（06:00–23:59）→ 澳門口岸 101／102／103 巴士（現金 MOP 6／卡 MOP 3；101 全日、102 06:00–24:00、103 06:00–23:30）或免費酒店接駁。",
        a2Label: "機場快綫與專車對照",
        a2Val: "機快 HK$105–130 vs 專車 HK$2,200–2,800 參考",
        a2Sub: "機場快綫八達通／單程：香港 HK$120/$130、九龍 HK$105/$115、青衣 HK$73/$80。專車參考價（/faq）：機場 HK$2,200／九龍 HK$2,600／港島 HK$2,800。",
        bullets: [
          "金巴日間（06:00–23:59）班次密集（繁忙時段約 5 分鐘一班，非繁忙 10–15 分鐘）。",
          "澳門口岸巴士現行編號為 101、102、103（2026 年 2 月 7 日起生效）。",
          "低摩擦備案：去程輕裝放心搭巴士；只在回程若遇大雨、班機延誤或行李增加時，才考慮查詢備案車價。"
        ],
        ctaLabel: "備案參考：澳門 → 香港機場即時價",
        fromEn: "Macau",
        toEn: "Hong Kong International Airport",
        fromZh: "澳門",
        toZh: "香港國際機場",
        pax: 2,
        waText: "[Tool:L02] 去程 1–2 位輕裝大人直接搭金巴；僅順手留存回程／大雨／行李加箱的備案查詢（不含個人資料）。"
      }
    }
  ];

  function getSplit(groupChoice, adultCount) {
    var total = groupChoice === "7" ? 7 : (groupChoice === "8" ? 8 : (groupChoice === "9" ? 9 : 6));
    var cars = total <= 6 ? 1 : Math.ceil(total / 6);
    var car1Pax = cars === 1 ? total : Math.ceil(total / 2);
    var car2Pax = cars === 1 ? 0 : (total - car1Pax);
    var adults = parseInt(adultCount, 10);
    if (isNaN(adults) || adults < 0) adults = 0;
    if (adults > total) adults = total;
    return {
      total: total,
      cars: cars,
      car1Pax: car1Pax,
      car2Pax: car2Pax,
      adults: adults,
      lowAdults: cars > 1 && adults < cars
    };
  }

  function mount() {
    var host = D.getElementById(ROOT_ID);
    if (!host || !S) return;

    var state = {
      locale: S.detectLocale(host),
      chipId: null,
      groupChoice: "5_6",
      adultCount: 2,
      saveOptIn: false,
      saveErr: "",
      copyState: "",
      lastSig: ""
    };

    var saved = S.safeLoad(STORAGE_KEY);
    if (saved) {
      if (saved.chipId && CHIPS.some(function (c) { return c.id === saved.chipId; })) state.chipId = saved.chipId;
      if (saved.groupChoice === "5_6" || saved.groupChoice === "7" || saved.groupChoice === "8" || saved.groupChoice === "9") {
        state.groupChoice = saved.groupChoice;
      }
      if (typeof saved.adultCount === "number" && saved.adultCount >= 0 && saved.adultCount <= 9) {
        state.adultCount = Math.floor(saved.adultCount);
      }
      state.saveOptIn = true;
    }

    function t(enStr, zhHkStr) {
      return S.tx(state.locale, enStr, zhHkStr);
    }

    function isEn() {
      return state.locale === "en";
    }

    function getChip(id) {
      for (var i = 0; i < CHIPS.length; i++) {
        if (CHIPS[i].id === id) return CHIPS[i];
      }
      return null;
    }

    function persist() {
      if (!state.saveOptIn) return;
      var ok = S.safeSave(STORAGE_KEY, {
        chipId: state.chipId,
        groupChoice: state.groupChoice,
        adultCount: state.adultCount
      });
      state.saveErr = ok ? "" : "save";
    }

    function fireInteract(verdict, sig) {
      var full = verdict + "|" + sig;
      if (full === state.lastSig) return;
      state.lastSig = full;
      S.emit(TOOL_ID, "ml_tool_interact", { verdict: verdict });
    }

    function render() {
      var langKey = isEn() ? "en" : "zh";
      var chip = state.chipId ? getChip(state.chipId) : null;
      var escapeUrl = S.buildBookUrl({
        locale: state.locale,
        toolId: TOOL_ID,
        campaign: CAMPAIGN,
        mode: "transfer",
        from: isEn() ? "Hong Kong" : S.tx(state.locale, "Hong Kong", "香港"),
        to: isEn() ? "Macau" : S.tx(state.locale, "Macau", "澳門"),
        pax: 2
      });

      var chipsHtml = "";
      for (var i = 0; i < CHIPS.length; i++) {
        var c = CHIPS[i];
        var lc = c[langKey];
        var titleStr = isEn() ? lc.chipTitle : S.tx(state.locale, lc.chipTitle, lc.chipTitle);
        var hintStr = isEn() ? lc.chipHint : S.tx(state.locale, lc.chipHint, lc.chipHint);
        chipsHtml +=
          '<button type="button" class="mlt-chip' + (state.chipId === c.id ? " is-active" : "") + '" data-l02-chip="' + c.id + '" aria-pressed="' + (state.chipId === c.id ? "true" : "false") + '">' +
            '<span class="mlt-chip-title">' + S.esc(titleStr) + '</span>' +
            '<span class="mlt-chip-hint">' + S.esc(hintStr) + '</span>' +
          '</button>';
      }

      var answerHtml = "";
      if (!chip) {
        answerHtml =
          '<div class="mlt-card mlt-empty">' +
            '<p style="margin:0 0 6px;font-weight:700;color:var(--mlt-ink);">' + S.esc(t("Tap one option above to see the single honest answer.", "點選上方任何一項，立即查看一個實在答案。")) + '</p>' +
            '<p style="margin:0;">' + S.esc(t("No flight number, email, or passport number needed. Light daytime pairs are pointed straight to buses and ferries.", "無須輸入航班號、電郵或護照號碼。日間輕裝一至兩人會直接指引你搭巴士或渡輪。")) + '</p>' +
          '</div>';
      } else {
        var loc = chip[langKey];
        var split = chip.hasSplitWidget ? getSplit(state.groupChoice, state.adultCount) : null;
        var fromVal = isEn() ? loc.fromEn : S.tx(state.locale, loc.fromEn, loc.fromZh);
        var toVal = isEn() ? loc.toEn : S.tx(state.locale, loc.toEn, loc.toZh);
        var bookPax1 = split && split.cars > 1 ? split.car1Pax : loc.pax;
        var bookUrl1 = S.buildBookUrl({
          locale: state.locale,
          toolId: TOOL_ID,
          campaign: CAMPAIGN,
          mode: "transfer",
          from: fromVal,
          to: toVal,
          pax: bookPax1
        });
        var bookUrl2 = split && split.cars > 1 ? S.buildBookUrl({
          locale: state.locale,
          toolId: TOOL_ID,
          campaign: CAMPAIGN,
          mode: "transfer",
          from: fromVal,
          to: toVal,
          pax: split.car2Pax
        }) : "";

        var waSummary = t(chip.en.waText, chip.zh.waText);
        if (split && split.cars > 1) {
          waSummary += isEn()
            ? " (" + split.total + " pax -> " + split.cars + " cars: " + split.car1Pax + "+" + split.car2Pax + ")"
            : S.tx(state.locale, "", "（" + split.total + " 人 → " + split.cars + " 台車：" + split.car1Pax + "+" + split.car2Pax + "）");
        }
        var waHref = S.buildWaUrl(waSummary);

        var splitHtml = "";
        if (chip.hasSplitWidget) {
          var pills = [
            { id: "5_6", en: "5–6 pax", zh: "5–6 人" },
            { id: "7", en: "7 pax (4+3)", zh: "7 人（4+3）" },
            { id: "8", en: "8 pax (4+4)", zh: "8 人（4+4）" },
            { id: "9", en: "9 pax (5+4)", zh: "9 人（5+4）" }
          ];
          var pillBtns = pills.map(function (p) {
            return '<button type="button" class="mlt-split-pill' + (state.groupChoice === p.id ? " is-active" : "") + '" data-l02-split="' + p.id + '">' + S.esc(t(p.en, p.zh)) + '</button>';
          }).join("");

          var splitMsg = split.cars === 1
            ? '<div style="font-size:13px;">' + S.esc(t(
                "5–6 pax: 1 MPV legal (row 3 upright). Standard 2 × 28\" + 2 × 20\"; request large-trunk MPV at booking if bringing 3–4 big cases.",
                "5–6 人：單台 7 座 MPV 可行（第三排豎起）。標準裝 2×28 吋＋2×20 吋；大箱較多請於備註確認大尾箱 MPV。"
              )) + '</div>'
            : '<div class="mlt-notice is-warn">' + S.esc(t(
                split.total + " pax requires " + split.cars + " MPVs (" + split.car1Pax + "+" + split.car2Pax + " split — Car 1 pre-fills pax=" + split.car1Pax + ", Car 2 pre-fills pax=" + split.car2Pax + "). [Simulated] Budget 2× one-way reference fares; cancelling Car 1 while Car 2 rides withholds one car's discount.",
                split.total + " 人須拆成 " + split.cars + " 台 7 座 MPV（建議 " + split.car1Pax + "+" + split.car2Pax + "；Car 1 預設 pax=" + split.car1Pax + "，Car 2 預設 pax=" + split.car2Pax + "）。[模擬估算] 預算約兩份單程參考價；取消正價 Car 1 而保留 Car 2 會扣除一台車折扣。"
              )) + '</div>';

          var adultWarn = split.lowAdults
            ? '<div class="mlt-notice is-stop">' + S.esc(t(
                "Safety warning: " + split.adults + " adult(s) for " + split.cars + " vehicle(s) leaves a car without an accompanying adult. Confirm at least one adult per car or contact dispatch.",
                "安全提醒：僅 " + split.adults + " 位成人分乘 " + split.cars + " 台車，有一台車將沒有成人同行，請確認每車至少一位成人或聯絡客服。"
              )) + '</div>'
            : "";

          splitHtml =
            '<div class="mlt-split-box">' +
              '<div style="font-size:13px;font-weight:700;">' + S.esc(t("Quick group split check (6-seat legal MPV cap)", "人數拆車速查（7 座 MPV 法定上限 6 位乘客）")) + '</div>' +
              '<div class="mlt-split-ctrl">' +
                pillBtns +
                '<label class="mlt-adult-lbl">' + S.esc(t("Adults:", "同行成人數：")) +
                  '<input type="number" id="mlt-l02-adults" class="mlt-adult-inp" min="0" max="9" value="' + state.adultCount + '">' +
                '</label>' +
              '</div>' +
              splitMsg + adultWarn +
            '</div>';
        }

        var bulletsHtml = loc.bullets.map(function (b) {
          return '<li>' + S.esc(t(b, b)) + '</li>';
        }).join("");

        var bookBtn1Label = split && split.cars > 1
          ? t("Quote Car 1 (" + split.car1Pax + " pax)", "查價 Car 1（" + split.car1Pax + " 人）")
          : t(loc.ctaLabel, loc.ctaLabel);
        var bookBtn2Html = split && split.cars > 1
          ? '<a class="mlt-btn mlt-btn-secondary" data-l02-book="car2" href="' + S.esc(bookUrl2) + '" rel="noopener">' + S.esc(t("Quote Car 2 (" + split.car2Pax + " pax)", "查價 Car 2（" + split.car2Pax + " 人）")) + '</a>'
          : "";

        var shareLines = isEn() ? [
          "[Tool:L02] HK / Macau One-Question Triage Summary",
          "Choice: " + loc.chipTitle,
          "Verdict: " + loc.badge + " — " + loc.title,
          "Anchor 1: " + loc.a1Label + ": " + loc.a1Val,
          "Anchor 2: " + loc.a2Label + ": " + loc.a2Val,
          split && split.cars > 1 ? ("Multi-car split: " + split.total + " pax -> " + split.cars + " MPVs (" + split.car1Pax + "+" + split.car2Pax + "; cancelling Car 1 withholds one car's discount).") : "",
          "Booking link: " + bookUrl1,
          "Reminder: select exact addresses from the map dropdown on /en/book."
        ] : [
          "[Tool:L02] 港澳行程單句分流摘要",
          "選項：" + loc.chipTitle,
          "結論：" + loc.badge + " — " + loc.title,
          "參考 1：" + loc.a1Label + "：" + loc.a1Val,
          "參考 2：" + loc.a2Label + "：" + loc.a2Val,
          split && split.cars > 1 ? ("拆車提醒：" + split.total + " 人須拆 " + split.cars + " 台 7 座 MPV（建議 " + split.car1Pax + "+" + split.car2Pax + "；取消正價 Car 1 會扣一台車折扣）") : "",
          "預訂頁：" + bookUrl1,
          "提醒：請於預訂頁透過地圖聯想選點確認實際地址。"
        ];
        var shareText = shareLines.filter(Boolean).map(function (ln) {
          return isEn() ? ln : S.toZhCN && state.locale === "zh-CN" ? S.toZhCN(ln) : ln;
        }).join("\n");

        answerHtml =
          '<div class="mlt-card">' +
            '<div class="mlt-verdict ' + chip.tone + '">' +
              '<span class="mlt-verdict-pill">' + S.esc(t(loc.badge, loc.badge)) + '</span>' +
              '<h3 class="mlt-verdict-title" style="border:0;padding:0;">' + S.esc(t(loc.title, loc.title)) + '</h3>' +
              '<p class="mlt-verdict-body">' + S.esc(t(loc.summary, loc.summary)) + '</p>' +
            '</div>' +
            '<div class="mlt-anchor-grid">' +
              '<div class="mlt-anchor-box' + (chip.highlightA1Green ? " is-green" : "") + '">' +
                '<div class="mlt-anchor-lbl">' + S.esc(t(loc.a1Label, loc.a1Label)) + '</div>' +
                '<div class="mlt-anchor-val">' + S.esc(t(loc.a1Val, loc.a1Val)) + '</div>' +
                '<div class="mlt-anchor-sub">' + S.esc(t(loc.a1Sub, loc.a1Sub)) + '</div>' +
              '</div>' +
              '<div class="mlt-anchor-box">' +
                '<div class="mlt-anchor-lbl">' + S.esc(t(loc.a2Label, loc.a2Label)) + '</div>' +
                '<div class="mlt-anchor-val">' + S.esc(t(loc.a2Val, loc.a2Val)) + '</div>' +
                '<div class="mlt-anchor-sub">' + S.esc(t(loc.a2Sub, loc.a2Sub)) + '</div>' +
              '</div>' +
            '</div>' +
            splitHtml +
            '<ul class="mlt-key-list">' + bulletsHtml + '</ul>' +
            '<div class="mlt-cta-row mlt-no-print">' +
              '<a class="mlt-btn ' + (chip.highlightA1Green ? "mlt-btn-quiet" : "mlt-btn-primary") + '" data-l02-book="car1" href="' + S.esc(bookUrl1) + '" rel="noopener">' + S.esc(bookBtn1Label) + '</a>' +
              bookBtn2Html +
              '<a class="mlt-btn mlt-btn-wa" data-l02-wa="1" href="' + S.esc(waHref) + '" rel="noopener">' + S.esc(t("Ask a human on WhatsApp [Tool:L02]", "WhatsApp 問前線同事 [Tool:L02]")) + '</a>' +
            '</div>' +
            '<div class="mlt-rule18">' + S.esc(S.rule18Copy(state.locale)) + '</div>' +
            '<div style="margin-top:14px;padding-top:12px;border-top:1px dashed var(--mlt-line);">' +
              '<div class="mlt-anchor-lbl">' + S.esc(t("Share this decision with your travel group", "轉貼給同行家人或朋友一起拍板")) + '</div>' +
              '<textarea id="mlt-l02-share" class="mlt-share-box" readonly>' + S.esc(shareText) + '</textarea>' +
              '<div class="mlt-cta-row mlt-no-print">' +
                '<button type="button" class="mlt-btn mlt-btn-sm" id="mlt-l02-copy">' + S.esc(t("Copy summary", "複製摘要")) + '</button>' +
                '<button type="button" class="mlt-btn mlt-btn-sm" id="mlt-l02-print">' + S.esc(t("Print card", "列印結果卡")) + '</button>' +
              '</div>' +
              (state.copyState === "ok" ? '<div class="mlt-status">' + S.esc(t("Summary copied to clipboard.", "已複製摘要。")) + '</div>' : "") +
              (state.copyState === "fail" ? '<div class="mlt-status is-warn">' + S.esc(t("Auto-copy unavailable — press Ctrl/Cmd+C inside the box above.", "此瀏覽器不支援自動複製，請在上方文字框手動按 Ctrl/Cmd+C。")) + '</div>' : "") +
            '</div>' +
          '</div>';
      }

      var saveAlertHtml = "";
      if (state.saveErr === "save") {
        saveAlertHtml = '<div class="mlt-notice is-warn">' + S.esc(t("Browser blocked saving your choice (stays active for this visit only).", "瀏覽器封鎖本機儲存（僅於本次瀏覽有效）。")) + '</div>';
      } else if (state.saveErr === "cleared") {
        saveAlertHtml = '<div class="mlt-notice is-ok">' + S.esc(t("Saved preference cleared.", "已清除本機紀錄。")) + '</div>';
      }

      host.innerHTML =
        '<div class="mlt-shell">' +
          '<div class="mlt-header">' +
            '<div style="flex:1 1 auto;">' +
              '<div class="mlt-eyebrow">' + S.esc(t("One calm question · Honest answer before any booking form", "先答一句人話 · 未填報價表前先給實在答案")) + '</div>' +
              '<h2 class="mlt-title">' + S.esc(t("What's the hardest part of your HK / Macau trip right now?", "你現在安排港澳行程，眼下哪一件事令你拿不定主意？")) + '</h2>' +
              '<p class="mlt-lead">' + S.esc(t("Pick the one line that sounds like your group. You get a plain-language answer, realistic cost or buffer anchors, and one clean next step — including when public transit wins.", "點選一句貼近你們同行狀況的選項。立刻看到一個直接、坦白的判斷、合理的費用或時間參考，以及下一步做法——適合坐公共交通時直接勸你省錢。")) + '</p>' +
            '</div>' +
            '<div class="mlt-head-actions mlt-no-print">' +
              '<div class="mlt-lang-switch mlt-hidden" id="mlt-l02-lang"></div>' +
            '</div>' +
          '</div>' +
          '<div class="mlt-chip-grid mlt-no-print" aria-label="' + S.esc(t("Trip situation choices", "行程狀況選項")) + '">' + chipsHtml + '</div>' +
          '<div class="mlt-escape mlt-no-print">' +
            '<span>' + S.esc(t("Already have your dates and addresses? ", "已經定好日期與上落車地址？")) + '</span>' +
            '<a id="mlt-l02-escape" href="' + S.esc(escapeUrl) + '" rel="noopener">' + S.esc(t("Skip straight to the booking page →", "直接前往預訂頁查即時價 →")) + '</a>' +
            '<span class="mlt-escape-note">' + S.esc(S.rule18Copy(state.locale)) + '</span>' +
          '</div>' +
          '<div aria-live="polite">' + answerHtml + '</div>' +
          '<div class="mlt-storage-bar mlt-no-print">' +
            '<label><input type="checkbox" id="mlt-l02-save"' + (state.saveOptIn ? " checked" : "") + '><span>' + S.esc(t("Remember my choice on this device (off by default)", "在此裝置記住我的選擇（預設關閉）")) + '</span></label>' +
            '<button type="button" class="mlt-btn mlt-btn-sm" id="mlt-l02-clear">' + S.esc(t("Clear saved choice", "清除已儲存紀錄")) + '</button>' +
          '</div>' +
          saveAlertHtml +
          '<div class="mlt-foot">' + S.esc(t(
            "Reference anchors: HK$2,800 HK Island / HK$2,600 Kowloon / HK$2,400 NT West / HK$2,200 HKIA daytime MPV references from Mayline FAQ (pricing bands: HK$1,900–2,900 urban; HK$1,600–2,500 HKIA). Waiting terms: 60 min airport / 30 min standard P2P, then HK$400/hr (part-hour rounded up); settlement follows the fare tier confirmed before payment. Zero personal data collected.",
            "參考數字：港島 HK$2,800／九龍 HK$2,600／新界西 HK$2,400／香港機場 HK$2,200 日間參考價取自 Mayline FAQ（價格區間：市區 HK$1,900–2,900、機場 HK$1,600–2,500）。等候規則：接機免費 60 分鐘、一般點對點 30 分鐘，超時 HK$400／小時（不足一小時計一小時），依下單前確認之服務檔位條款為準。本工具不收集任何個人資料。"
          )) + '</div>' +
          '<div id="ml-tool-debug-l02" class="mlt-debug mlt-hidden"><strong>Telemetry Debug · L02</strong><pre id="ml-tool-debug-pre-l02">[]</pre></div>' +
        '</div>';

      // Bind language switcher (OSS mode only)
      S.renderLangButtons(D.getElementById("mlt-l02-lang"), state.locale, function (next) {
        state.locale = next;
        render();
      });

      // Bind chips
      var chipBtns = host.querySelectorAll("[data-l02-chip]");
      for (var j = 0; j < chipBtns.length; j++) {
        chipBtns[j].addEventListener("click", function () {
          var cid = this.getAttribute("data-l02-chip");
          var picked = getChip(cid);
          if (!picked) return;
          state.chipId = cid;
          state.copyState = "";
          persist();
          fireInteract(picked.verdictCode, "chip:" + cid);
          render();
        });
      }

      // Bind split controls
      var splitBtns = host.querySelectorAll("[data-l02-split]");
      for (var k = 0; k < splitBtns.length; k++) {
        splitBtns[k].addEventListener("click", function () {
          state.groupChoice = this.getAttribute("data-l02-split");
          persist();
          fireInteract("group_split_" + state.groupChoice, "split:" + state.groupChoice + ":" + state.adultCount);
          render();
        });
      }
      var adultInp = D.getElementById("mlt-l02-adults");
      if (adultInp) {
        adultInp.addEventListener("input", function () {
          var v = parseInt(this.value, 10);
          state.adultCount = isNaN(v) ? 0 : Math.max(0, Math.min(9, v));
          persist();
          fireInteract("group_adults_" + state.adultCount, "adults:" + state.groupChoice + ":" + state.adultCount);
          render();
        });
      }

      // Bind CTAs
      var escapeEl = D.getElementById("mlt-l02-escape");
      if (escapeEl) {
        escapeEl.addEventListener("click", function () {
          S.emit(TOOL_ID, "ml_tool_cta_book", { mode: "transfer", verdict: "direct_escape" });
        });
      }
      var bookLinks = host.querySelectorAll("[data-l02-book]");
      for (var b = 0; b < bookLinks.length; b++) {
        bookLinks[b].addEventListener("click", function () {
          S.emit(TOOL_ID, "ml_tool_cta_book", { mode: "transfer", car: this.getAttribute("data-l02-book"), verdict: chip ? chip.verdictCode : "none" });
        });
      }
      var waLink = host.querySelector("[data-l02-wa]");
      if (waLink) {
        waLink.addEventListener("click", function () {
          S.emit(TOOL_ID, "ml_tool_cta_whatsapp", { verdict: chip ? chip.verdictCode : "none" });
        });
      }

      // Copy & print
      var copyBtn = D.getElementById("mlt-l02-copy");
      if (copyBtn) {
        copyBtn.addEventListener("click", function () {
          var ta = D.getElementById("mlt-l02-share");
          fireInteract("share_copy", state.chipId || "none");
          S.copyText(ta ? ta.value : "", ta, function (ok) {
            state.copyState = ok ? "ok" : "fail";
            render();
          });
        });
      }
      var printBtn = D.getElementById("mlt-l02-print");
      if (printBtn) {
        printBtn.addEventListener("click", function () {
          if (typeof W.print === "function") W.print();
        });
      }

      // Storage opt-in & clear
      var saveChk = D.getElementById("mlt-l02-save");
      if (saveChk) {
        saveChk.addEventListener("change", function () {
          state.saveOptIn = !!this.checked;
          if (state.saveOptIn) {
            persist();
          } else {
            S.safeClear(STORAGE_KEY);
            state.saveErr = "cleared";
          }
          render();
        });
      }
      var clearBtn = D.getElementById("mlt-l02-clear");
      if (clearBtn) {
        clearBtn.addEventListener("click", function () {
          state.chipId = null;
          state.groupChoice = "5_6";
          state.adultCount = 2;
          state.saveOptIn = false;
          state.copyState = "";
          var ok = S.safeClear(STORAGE_KEY);
          state.saveErr = ok ? "cleared" : "save";
          render();
        });
      }
    }

    render();
  }

  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();
})(window, document);
