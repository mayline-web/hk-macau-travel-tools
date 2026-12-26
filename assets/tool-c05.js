/* Tool C05 — GBA Airport-Swap Break-Even Calculator (Bug-fixed, Scoped)
   Fixes: luggage count (bags slider 0–12) factored into MPV count in KPIs AND 1–10 pax bar chart;
   removed Dec 2026 expiry cliff; safe clipboard fallback; reactive multi-car CTA bar; EN/繁中/简中. */
(function (W, D) {
  "use strict";

  var S = W.MLToolShared;
  var ROOT_ID = "ml-tool-c05";
  var TOOL_ID = "C05";
  var CAMPAIGN = "gba_airport_swap";
  var FX = 1.10;

  var SCENARIOS = {
    hkg_to_mfm: {
      labelEn: "Staying in HK City (Kowloon/TST) · Swap HKG → MFM",
      labelZh: "住香港市區（九龍／尖沙咀）· 改飛澳門機場 MFM",
      shortEn: "HKG → MFM (dest: HK City / Kowloon)",
      shortZh: "改飛 MFM（目的地：香港九龍／尖沙咀）",
      altAirport: "MFM",
      baseAirport: "HKG",
      touchesChina: false,
      basePublic: 105,
      baseMpv: 1125,
      fromEn: "Macau International Airport",
      toEn: "Tsim Sha Tsui, Hong Kong",
      fromZh: "澳門國際機場",
      toZh: "香港尖沙咀",
      publicOpts: [
        { id: "ferry_wkdy", en: "TurboJET Weekday + MFM bus (~HK$200 − HK$105 AE)", zh: "噴射飛航平日＋澳門巴士（約 HK$200 − $105 機快）", cost: 200 },
        { id: "ferry_wknd", en: "TurboJET Weekend + MFM bus (~HK$218 − HK$105 AE)", zh: "噴射飛航週末＋澳門巴士（約 HK$218 − $105 機快）", cost: 218 },
        { id: "ferry_night", en: "TurboJET Night 18:30+ + MFM bus (~HK$248 − HK$105 AE)", zh: "噴射飛航夜航 18:30+（約 HK$248 − $105 機快）", cost: 248 },
        { id: "hzmb_bus", en: "HZMB Golden Bus + feeders (~HK$106 est. − HK$105 AE)", zh: "港珠澳金巴＋接駁（約 HK$106 − $105 機快）", cost: 106 }
      ],
      mpvOpts: [
        { id: "low", en: "Low band (HK$1,900 vs HK$1,125 baseline = +HK$775/MPV)", zh: "低位參考（HK$1,900 對比 $1,125 基準 = +HK$775／車）", swap: 1900 },
        { id: "mid", en: "Mid band (HK$2,400 vs HK$1,125 baseline = +HK$1,275/MPV)", zh: "中位參考（HK$2,400 對比 $1,125 基準 = +HK$1,275／車）", swap: 2400 },
        { id: "high", en: "Peak band (HK$2,900 vs HK$1,125 baseline = +HK$1,775/MPV)", zh: "高峰參考（HK$2,900 對比 $1,125 基準 = +HK$1,775／車）", swap: 2900 }
      ],
      caveatEn: "Adds 2× border crossings (Macau exit + HK entry) and ~1.5–2.5 hrs vs landing at HKG.",
      caveatZh: "較直飛香港多兩次出入境過關與約 1.5–2.5 小時路程。"
    },
    mfm_to_hkg: {
      labelEn: "Staying in Macau (Cotai) · Swap MFM → HKG",
      labelZh: "住澳門（路氹）· 改飛香港機場 HKG",
      shortEn: "MFM → HKG (dest: Macau / Cotai)",
      shortZh: "改飛 HKG（目的地：澳門路氹）",
      altAirport: "HKG",
      baseAirport: "MFM",
      touchesChina: false,
      basePublic: 0,
      baseMpv: 0,
      fromEn: "Hong Kong International Airport",
      toEn: "Cotai, Macau",
      fromZh: "香港國際機場",
      toZh: "澳門路氹",
      publicOpts: [
        { id: "hzmb_day", en: "HZMB Golden Bus day (HK$65) + B4 bus est. (~HK$75)", zh: "日間金巴 HK$65＋B4 接駁（約 HK$75）", cost: 75 },
        { id: "hzmb_night", en: "HZMB Golden Bus night (HK$70) + B4 bus est. (~HK$80)", zh: "深夜金巴 HK$70＋B4 接駁（約 HK$80）", cost: 80 },
        { id: "ferry_wkdy", en: "AE HK$120 + TurboJET wkdy HK$194 (~HK$314)", zh: "機場快綫 HK$120＋噴射飛航平日 HK$194（約 HK$314）", cost: 314 }
      ],
      mpvOpts: [
        { id: "low", en: "Low band (HK$1,600/MPV vs free MFM hotel shuttle)", zh: "低位參考（HK$1,600／車，對比免費發財車）", swap: 1600 },
        { id: "mid", en: "Mid band (HK$2,050/MPV vs free MFM hotel shuttle)", zh: "中位參考（HK$2,050／車，對比免費發財車）", swap: 2050 },
        { id: "high", en: "Peak band (HK$2,500/MPV vs free MFM hotel shuttle)", zh: "高峰參考（HK$2,500／車，對比免費發財車）", swap: 2500 }
      ],
      caveatEn: "Macau resort shuttles are free during daytime (public bus MOP 6). Baseline assumes HK$0; subtract ~HK$300/MPV if comparing against a local Macau car.",
      caveatZh: "澳門發財車日間免費（巴士 MOP 6），基準按 HK$0 計；若原本也包澳門本地車，可減約 HK$300／車。"
    },
    mfm_to_szx: {
      labelEn: "Staying in Macau (Cotai) · Swap MFM → SZX",
      labelZh: "住澳門（路氹）· 改飛深圳寶安機場 SZX",
      shortEn: "MFM → SZX (dest: Macau / Cotai)",
      shortZh: "改飛 SZX（目的地：澳門路氹）",
      altAirport: "SZX",
      baseAirport: "MFM",
      touchesChina: true,
      basePublic: 0,
      baseMpv: 0,
      fromEn: "Shenzhen Bao'an International Airport",
      toEn: "Cotai, Macau",
      fromZh: "深圳寶安國際機場",
      toZh: "澳門路氹",
      publicOpts: [
        { id: "sz_ferry", en: "SZ Airport Ferry → Taipa (RMB 259 ≈ HK$285 @ 1.10 FX)", zh: "深圳機場碼頭船→氹仔（RMB 259 ≈ HK$285）", cost: Math.round(259 * FX) }
      ],
      mpvOpts: [
        { id: "seamless", en: "Macau⇄SZ city base seamless (HK$1,550/MPV · confirm SZX quote)", zh: "澳門⇄深圳無縫換乘參考（HK$1,550／車 · 以 SZX 實報為準）", swap: 1550 },
        { id: "direct", en: "Macau⇄SZ city base direct (HK$1,900/MPV · confirm SZX quote)", zh: "澳門⇄深圳直通參考（HK$1,900／車 · 以 SZX 實報為準）", swap: 1900 }
      ],
      caveatEn: "SZX requires mainland China entry eligibility plus stricter powerbank/electronics checks and potential ATC delays. Confirm live SZX airport car quote.",
      caveatZh: "改飛深圳須符合中國內地入境資格，安檢與航管延誤風險較高；市區底價僅供參考，請查 SZX 實時報價。"
    },
    mfm_to_zuh: {
      labelEn: "Staying in Macau (Cotai) · Swap MFM → ZUH",
      labelZh: "住澳門（路氹）· 改飛珠海金灣機場 ZUH",
      shortEn: "MFM → ZUH (dest: Macau / Cotai)",
      shortZh: "改飛 ZUH（目的地：澳門路氹）",
      altAirport: "ZUH",
      baseAirport: "MFM",
      touchesChina: true,
      basePublic: 0,
      baseMpv: 0,
      fromEn: "Zhuhai Jinwan Airport",
      toEn: "Cotai, Macau",
      fromZh: "珠海金灣機場",
      toZh: "澳門路氹",
      publicOpts: [
        { id: "zuh_direct", en: "Direct shuttle CNY 100 (≈ HK$110 · last bus 20:00)", zh: "珠海機場直達澳門快線 CNY 100（約 HK$110 · 尾班 20:00）", cost: Math.round(100 * FX) },
        { id: "zuh_hengqin", en: "Hengqin bus CNY 30 + Macau bus (~HK$39 · last 19:00)", zh: "橫琴口岸巴士 CNY 30＋澳門巴士（約 HK$39 · 尾班 19:00）", cost: Math.round(30 * FX) + 6 }
      ],
      mpvOpts: [
        { id: "city_seamless", en: "Macau⇄Zhuhai city base seamless (HK$450/MPV · ZUH sits west)", zh: "澳門⇄珠海市區換乘底價（HK$450／車 · 金灣機場較遠請實報）", swap: 450 },
        { id: "city_direct", en: "Macau⇄Zhuhai city base direct (HK$550/MPV · ZUH sits west)", zh: "澳門⇄珠海市區直通底價（HK$550／車 · 金灣機場較遠請實報）", swap: 550 }
      ],
      caveatEn: "ZUH is NOT a 240-hour TWOV entry port! Use only if every passport qualifies for visa-free entry or holds a Chinese visa. Direct shuttle ends at 20:00.",
      caveatZh: "珠海金灣機場並非 240 小時過境免簽口岸！僅限全員免簽或持有效中國簽證者使用，且直達巴士尾班約 20:00。"
    },
    hkg_to_szx: {
      labelEn: "Staying in HK (airport area/city) · Swap HKG → SZX",
      labelZh: "住香港市區／機場區 · 改飛深圳寶安機場 SZX",
      shortEn: "HKG → SZX (dest: HK City / Airport area)",
      shortZh: "改飛 SZX（目的地：香港市區）",
      altAirport: "SZX",
      baseAirport: "HKG",
      touchesChina: true,
      basePublic: 105,
      baseMpv: 1125,
      fromEn: "Shenzhen Bao'an International Airport",
      toEn: "Hong Kong",
      fromZh: "深圳寶安國際機場",
      toZh: "香港",
      publicOpts: [
        { id: "coach_est", en: "Direct coach est. ~HK$130 [check live] − HK$105 AE", zh: "跨境直通巴估約 HK$130 − $105 機快", cost: 130 }
      ],
      mpvOpts: [
        { id: "hk_sz_ref", en: "HKG⇄SZX direct ref (HK$2,750 vs HK$1,125 TST = +HK$1,625/MPV)", zh: "深港機場直通參考（HK$2,750 對比 $1,125 = +HK$1,625／車）", swap: 2750 },
        { id: "futian_ref", en: "TST⇄Futian ref (HK$1,800 vs HK$1,125 = +HK$675/MPV · lower floor)", zh: "尖沙咀⇄福田參考（HK$1,800 對比 $1,125 = +HK$675／車）", swap: 1800 }
      ],
      caveatEn: "Cross-border coach + border queue adds 1.5–2+ hrs plus stricter powerbank checks & ATC delay risk. Verify live SZX→HK hotel quote before booking.",
      caveatZh: "經深港口岸通關與乘車常多花 1.5–2 小時以上，請務必於訂票前核實 SZX→香港實時接送報價。"
    }
  };

  function calcVehicles(paxCount, bagCount) {
    return S ? S.splitCars(paxCount, bagCount).cars : Math.max(1, Math.ceil(paxCount / 6), bagCount > 0 ? Math.ceil(bagCount / 4) : 1);
  }

  function mount() {
    var host = D.getElementById(ROOT_ID);
    if (!host || !S) return;

    var locale = S.detectLocale(host);
    var legs = 1;
    var mode = "mpv";
    var hasInteracted = false;

    function t(enStr, zhHkStr) { return S.tx(locale, enStr, zhHkStr); }

    function populateSubOptions(preserveVal) {
      var sc = SCENARIOS[D.getElementById("mlt-c05-scenario").value] || SCENARIOS.hkg_to_mfm;
      var list = mode === "public" ? sc.publicOpts : sc.mpvOpts;
      var sel = D.getElementById("mlt-c05-sub");
      var lbl = D.getElementById("mlt-c05-sub-lbl");
      lbl.textContent = mode === "public"
        ? t("Public Route Option", "公共交通路線方案")
        : t("MPV Reference Band (max 6 pax / 4×28\" bags per MPV)", "專車 MPV 參考區間（每車限 6 人／最多 4×28 吋大箱）");
      sel.innerHTML = list.map(function (item) {
        return '<option value="' + S.esc(item.id) + '">' + S.esc(t(item.en, item.zh)) + '</option>';
      }).join("");
      if (preserveVal && list.some(function (x) { return x.id === preserveVal; })) {
        sel.value = preserveVal;
      } else if (mode === "mpv" && list.length >= 2) {
        sel.value = list[1].id;
      }
      D.getElementById("mlt-c05-custom-wrap").classList.toggle("mlt-hidden", mode !== "mpv");
    }

    function extraPerPax(n, bags) {
      var sc = SCENARIOS[D.getElementById("mlt-c05-scenario").value] || SCENARIOS.hkg_to_mfm;
      if (mode === "public") {
        var pubId = D.getElementById("mlt-c05-sub").value;
        var pub = sc.publicOpts.filter(function (x) { return x.id === pubId; })[0] || sc.publicOpts[0];
        return Math.max(0, pub.cost - sc.basePublic);
      }
      var custom = parseFloat(D.getElementById("mlt-c05-custom").value);
      var mpvId = D.getElementById("mlt-c05-sub").value;
      var opt = sc.mpvOpts.filter(function (x) { return x.id === mpvId; })[0] || sc.mpvOpts[0];
      var swapPerVeh = (!isNaN(custom) && custom > 0) ? custom : opt.swap;
      var vehicles = calcVehicles(n, bags);
      var netVehDiff = Math.max(0, swapPerVeh - sc.baseMpv);
      return (vehicles * netVehDiff) / n;
    }

    function getPassports() {
      var nodes = host.querySelectorAll("#mlt-c05-passports input:checked");
      var out = [];
      for (var i = 0; i < nodes.length; i++) out.push(nodes[i].value);
      return out;
    }

    function computePassportFlags(sc, passports) {
      var flags = [];
      var alt = sc.altAirport;
      if (passports.indexOf("VN") !== -1 && (alt === "HKG" || alt === "MFM" || sc.touchesChina)) {
        flags.push({ level: "is-stop", text: t("Vietnam passport: Advance visa required for HK (ImmD) AND Macau (PSP). Verify China visa/240h TWOV eligibility before booking.", "越南護照：香港與澳門均需預辦簽證，改飛前務必核實港澳與中國內地簽證／過境規則。") });
      }
      if (passports.indexOf("IN") !== -1) {
        if (sc.touchesChina) {
          flags.push({ level: "is-stop", text: t("India passport: NOT on China's 240h TWOV list and requires an advance Chinese visa for SZX/ZUH.", "印度護照：不在中國 240 小時過境免簽名單內，經深圳／珠海機場須提前辦妥中國簽證。") });
        }
        if (alt === "HKG" || D.getElementById("mlt-c05-scenario").value === "hkg_to_mfm") {
          flags.push({ level: "is-warn", text: t("India passport: HK requires free printed Pre-arrival Registration (PAR) for 14-day entry. Macau is visa-exempt.", "印度護照：入境香港須預先辦妥免費預辦入境登記（PAR 並列印）；澳門免簽。") });
        }
      }
      if (passports.indexOf("PH") !== -1) {
        if (sc.touchesChina) {
          flags.push({ level: "is-stop", text: t("Philippines passport: NOT on China's 240h TWOV list. Advance Chinese visa required for SZX/ZUH.", "菲律賓護照：不在中國 240 小時過境免簽名單內，經 SZX／ZUH 須提前辦妥中國簽證。") });
        }
        if (alt === "MFM") {
          flags.push({ level: "is-warn", text: t("Philippines passport via MFM: Keep printed HK/Macau hotel bookings and cross-border tickets ready for departure checks.", "菲律賓護照經澳門機場：出發時請備妥已列印的港澳酒店及跨境票據。") });
        }
      }
      if (alt === "ZUH") {
        var needsVisa = passports.some(function (p) { return ["US", "ID", "PH", "IN", "VN", "OTHER"].indexOf(p) !== -1; });
        if (needsVisa) {
          flags.push({ level: "is-stop", text: t("ZUH Airport Trap: Zhuhai Jinwan Airport is NOT a China 240h TWOV port! Non-visa-free passports require an advance Chinese visa.", "珠海金灣機場陷阱：ZUH 並非 240 小時過境免簽口岸，非免簽護照必須提前辦中國簽證！") });
        } else {
          flags.push({ level: "is-warn", text: t("ZUH Note: Not a 240h TWOV port. Verify current unilateral 30-day visa-free eligibility and last shuttle (20:00) before booking.", "珠海機場提醒：非過境免簽口岸，購票前請再次核對免簽政策及 20:00 尾班接駁車。") });
        }
      }
      if (passports.indexOf("US") !== -1 && alt === "SZX") {
        flags.push({ level: "is-warn", text: t("US passport via SZX: 240h TWOV requires a confirmed onward ticket to a third country/region (e.g., HK or Macau), not a simple Home⇄SZX round trip.", "美國護照經深圳機場：240 小時過境免簽須持有前往第三地（如香港／澳門）的確訂聯程票，單純往返不適用。") });
      }
      if (passports.indexOf("ID") !== -1 && sc.touchesChina && alt === "SZX") {
        flags.push({ level: "is-warn", text: t("Indonesia passport via SZX: 240h TWOV requires confirmed onward travel to a third region, not a simple round trip.", "印尼護照經深圳機場：過境免簽須持往第三地區聯程票，單純往返不適用。") });
      }
      if (passports.indexOf("OTHER") !== -1) {
        flags.push({ level: "is-warn", text: t("Other passport selected: Verify HK ImmD, Macao PSP, and China NIA/TIMATIC entry rules individually before paying.", "已勾選其他護照：付款前請逐一查核香港、澳門與中國內地最新入境規定。") });
      }
      return flags;
    }

    function render() {
      var scKey = D.getElementById("mlt-c05-scenario").value;
      var sc = SCENARIOS[scKey] || SCENARIOS.hkg_to_mfm;
      var n = Math.max(1, Math.min(10, parseInt(D.getElementById("mlt-c05-pax").value, 10) || 1));
      var bags = Math.max(0, Math.min(12, parseInt(D.getElementById("mlt-c05-bags").value, 10) || 0));
      var fareSave = Math.max(0, parseFloat(D.getElementById("mlt-c05-save").value) || 0);
      var veh = calcVehicles(n, bags);
      var paxVeh = Math.ceil(n / 6);
      var bagTriggered = (mode === "mpv" && veh > paxVeh);

      D.getElementById("mlt-c05-pax-val").textContent = mode === "mpv"
        ? t(n + " pax (" + veh + " MPV" + (veh > 1 ? "s" : "") + ")", n + " 人（" + veh + " 架 MPV）")
        : t(n + " pax", n + " 人");
      D.getElementById("mlt-c05-save-val").textContent = S.fmtHkd(fareSave);
      D.getElementById("mlt-c05-bag-val").textContent = t(bags + " bag" + (bags === 1 ? "" : "s"), bags + " 件大箱");

      var bePerPax = extraPerPax(n, bags);
      var totalSaved = n * fareSave * legs;
      var totalExtra = n * bePerPax * legs;
      var net = totalSaved - totalExtra;

      D.getElementById("mlt-c05-kpi-be").textContent = S.fmtHkd(bePerPax);
      D.getElementById("mlt-c05-kpi-net").textContent = (net >= 0 ? "+" : "") + S.fmtHkd(net);
      D.getElementById("mlt-c05-kpi-saved").textContent = S.fmtHkd(totalSaved);
      D.getElementById("mlt-c05-kpi-extra").textContent = S.fmtHkd(totalExtra);

      var flags = computePassportFlags(sc, getPassports());
      var hasRed = flags.some(function (f) { return f.level === "is-stop"; });
      var vCode = "swap_go", vCls = "is-ok", vPill = "", vTitle = "", vSub = "";
      if (hasRed) {
        vCode = "visa_stop"; vCls = "is-stop";
        vPill = t("VISA / PORT STOP", "簽證／口岸攔截");
        vTitle = t("Do Not Swap — Visa or Port Dealbreaker", "切勿改飛——簽證或口岸限制不符");
        vSub = t("Tickets look " + S.fmtHkd(totalSaved) + " cheaper, but at least one passport or port rule blocks this swap. Check the red alert below.", "雖然票面看似省 " + S.fmtHkd(totalSaved) + "，但團隊護照或口岸規定令此方案不可行，請看下方紅字警示。");
      } else if (net <= 0) {
        vCode = "keep_base"; vCls = "is-stop";
        vPill = t("KEEP DIRECT AIRPORT", "維持原機場");
        vTitle = t("Keep " + sc.baseAirport + " — Swap Loses " + S.fmtHkd(Math.abs(net)), "維持飛 " + sc.baseAirport + "——改飛反虧 " + S.fmtHkd(Math.abs(net)));
        vSub = t("Ticket saving (" + S.fmtHkd(fareSave) + "/pax/leg) is below the " + S.fmtHkd(bePerPax) + "/pax/leg ground break-even.", "每人每程票價差（" + S.fmtHkd(fareSave) + "）低於地面交通損益平衡點（" + S.fmtHkd(bePerPax) + "），別花時間又倒貼。");
      } else if (net / (n * legs) < 150) {
        vCode = "borderline"; vCls = "is-warn";
        vPill = t("BORDERLINE", "勉強打平");
        vTitle = t("Borderline — Nets Only " + S.fmtHkd(net / (n * legs)) + "/pax/leg", "勉強划算——每人每程僅淨省 " + S.fmtHkd(net / (n * legs)));
        vSub = t("Positive on paper (" + S.fmtHkd(net) + " total), but thin once extra border queues, bags, and ~1.5–2.5 hrs are counted.", "帳面雖淨省 " + S.fmtHkd(net) + "，但扣掉多過關與 1.5–2.5 小時折騰後優勢極薄。");
      } else {
        vCode = "swap_go"; vCls = "is-ok";
        vPill = t("SWAP WORKS", "改飛划算");
        vTitle = t("Swap Works Financially — Nets +" + S.fmtHkd(net), "改飛帳面划算——全團淨省 +" + S.fmtHkd(net));
        vSub = t("Each traveler nets ~" + S.fmtHkd(net / (n * legs)) + "/leg after ground transport (" + (mode === "mpv" ? veh + " MPV" + (veh > 1 ? "s" : "") : "public transit") + "). Confirm live fares & passports before buying.", "扣除地面交通（" + (mode === "mpv" ? veh + " 架 MPV" : "公共交通") + "）後，每人每程淨省約 " + S.fmtHkd(net / (n * legs)) + "。購票前請先確認實時報價與護照。");
      }

      var vb = D.getElementById("mlt-c05-verdict");
      vb.className = "mlt-verdict " + vCls;
      vb.innerHTML = '<span class="mlt-verdict-pill">' + S.esc(vPill) + '</span><h3 class="mlt-verdict-title" style="border:0;padding:0;">' + S.esc(vTitle) + '</h3><p class="mlt-verdict-body">' + S.esc(vSub) + '</p>';

      // 1-10 pax break-even bar chart (factors bags slider into MPV count!)
      var vals = [];
      var maxV = 100;
      for (var k = 1; k <= 10; k++) {
        var val = extraPerPax(k, bags);
        vals.push(val);
        if (val > maxV) maxV = val;
      }
      D.getElementById("mlt-c05-chart-title").textContent = mode === "mpv"
        ? t("Break-even saving / pax / leg (1–10 pax · " + bags + "×28\" bags factored · orange = 2+ MPVs)", "每人每程機票損益平衡點（1–10 人 · 已計入 " + bags + " 件大箱 · 橙色為需 2 架以上 MPV）")
        : t("Break-even saving / pax / leg (1–10 pax · flat per-head public fare)", "每人每程機票損益平衡點（1–10 人 · 公共交通按人頭計）");

      var barsHtml = "";
      for (var b = 0; b < vals.length; b++) {
        var pk = b + 1;
        var vNow = vals[b];
        var vCars = calcVehicles(pk, bags);
        var isCliff = mode === "mpv" && vCars >= 2;
        var hPx = Math.max(8, Math.round((vNow / maxV) * 86));
        barsHtml +=
          '<div class="mlt-c05-bar-col">' +
            '<span class="mlt-c05-bar-val">' + Math.round(vNow) + '</span>' +
            '<div class="mlt-c05-bar-fill' + (pk === n ? " is-selected" : "") + (isCliff ? " is-cliff" : "") + '" style="height:' + hPx + 'px;"></div>' +
            '<span class="mlt-c05-bar-lbl">' + pk + '</span>' +
          '</div>';
      }
      D.getElementById("mlt-c05-bars").innerHTML = barsHtml;

      // Alerts
      var alerts = flags.slice();
      if (mode === "mpv" && n === 7 && !bagTriggered) {
        alerts.push({ level: "is-stop", text: t("7-Pax MPV Cliff: 7-seat cross-border MPVs legally cap at 6 passengers (driver takes seat #7). Pax #7 triggers a 2nd MPV and raises per-person break-even!", "7 人換車斷層：七座跨境 MPV 法定限載 6 名乘客，第 7 人即須加派第 2 架車並推高人均損益門檻！") });
      }
      if (bagTriggered) {
        alerts.push({ level: "is-stop", text: t("Luggage-Triggered Multi-Car Split: " + bags + "×28\" suitcases exceed " + paxVeh + " MPV capacity (max 4×28\" per large-boot MPV), automatically scaling ground cost to " + veh + " MPVs.", "行李觸發拆車：" + bags + " 件 28 吋大箱超出 " + paxVeh + " 架 MPV 上限（大尾箱上限 4×28 吋／車），已自動按 " + veh + " 架 MPV 計算地面成本。") });
      } else if (mode === "mpv") {
        var std = 0;
        var baseLoad = Math.floor(n / veh);
        var extraLoad = n % veh;
        for (var vi = 0; vi < veh; vi++) {
          var load = baseLoad + (vi < extraLoad ? 1 : 0);
          std += (load >= 5 ? 2 : 4);
        }
        if (bags > std && bags <= veh * 4) {
          alerts.push({ level: "is-warn", text: t("Large-boot note: With " + n + " pax across " + veh + " MPV(s), standard cargo fits ~" + std + "×28\" bags. Note " + bags + "×28\" bags when booking to request large-boot MPV(s) (up to 4×28\" each).", "尾箱備註：按 " + n + " 人配 " + veh + " 架車計，標準尾箱約載 " + std + " 件 28 吋箱；下單請備註 " + bags + " 件大箱以安排大尾箱車型。") });
        }
      }
      alerts.push({ level: "is-ok", text: t("Reality check: " + sc.caveatEn, "實況提醒：" + sc.caveatZh) });

      D.getElementById("mlt-c05-alerts").innerHTML = alerts.map(function (a) {
        return '<div class="mlt-notice ' + a.level + '">' + S.esc(a.text) + '</div>';
      }).join("");

      // Share summary
      var legTxt = legs === 2 ? t("round-trip", "來回兩程") : t("one-way", "單程");
      var summary = t(
        "[Tool:C05 · Airport Swap Check · " + n + " pax · " + bags + "×28\" bags · " + legTxt + "]\n" +
        "Route: " + sc.shortEn + " (" + (mode === "mpv" ? veh + " MPV(s)" : "Public transit") + ")\n" +
        "Ticket saving: " + S.fmtHkd(fareSave) + "/pax/leg (" + S.fmtHkd(totalSaved) + " total) vs Ground extra: " + S.fmtHkd(totalExtra) + " (" + S.fmtHkd(bePerPax) + "/pax/leg)\n" +
        "Verdict: " + (hasRed ? "STOP — visa/port issue" : (net >= 0 ? "NET +" + S.fmtHkd(net) : "LOSE " + S.fmtHkd(Math.abs(net)))) + " | Verify live quotes & passports before booking.",
        "[Tool:C05 · 改飛大灣區機場核算 · " + n + " 人 · " + bags + " 件大箱 · " + legTxt + "]\n" +
        "路線：" + sc.shortZh + "（" + (mode === "mpv" ? veh + " 架 MPV" : "公共交通") + "）\n" +
        "機票差額：" + S.fmtHkd(fareSave) + "/人/程（共 " + S.fmtHkd(totalSaved) + "）vs 額外地面成本：" + S.fmtHkd(totalExtra) + "（" + S.fmtHkd(bePerPax) + "/人/程）\n" +
        "結論：" + (hasRed ? "停止——簽證或口岸不符" : (net >= 0 ? "淨省 +" + S.fmtHkd(net) : "反虧 " + S.fmtHkd(Math.abs(net)))) + "｜購票前請複核實時報價與護照。"
      );
      D.getElementById("mlt-c05-share").value = summary;

      // Reactive CTA bar
      var sp = S.splitCars(n, bags);
      var fromStr = t(sc.fromEn, sc.fromZh);
      var toStr = t(sc.toEn, sc.toZh);
      var waTxt = t(
        "[Tool:C05] GBA airport-swap quote: " + fromStr + " -> " + toStr + " | " + n + " pax | " + bags + "×28\" bags | " + sp.cars + " MPV(s)",
        "[Tool:C05] 大灣區異地機場接送報價：" + fromStr + " → " + toStr + "｜" + n + " 人｜" + bags + " 件 28 吋箱｜需 " + sp.cars + " 架 MPV"
      );
      var actionsHtml = "";
      if (sp.cars === 1) {
        var u1 = S.buildBookUrl({ locale: locale, toolId: TOOL_ID, campaign: CAMPAIGN, mode: "transfer", from: fromStr, to: toStr, pax: n });
        actionsHtml += '<a class="mlt-btn mlt-btn-gold" data-c05-book="single" href="' + S.esc(u1) + '" rel="noopener">' + S.esc(t("Quote transfer (" + n + " pax) →", "即時查跨境價（" + n + " 人）→")) + '</a>';
      } else if (sp.canSplit && sp.splits.length > 1) {
        var uC1 = S.buildBookUrl({ locale: locale, toolId: TOOL_ID, campaign: CAMPAIGN, mode: "transfer", from: fromStr, to: toStr, pax: sp.splits[0] });
        var uC2 = S.buildBookUrl({ locale: locale, toolId: TOOL_ID, campaign: CAMPAIGN, mode: "transfer", from: fromStr, to: toStr, pax: sp.splits[1] });
        actionsHtml += '<a class="mlt-btn mlt-btn-gold" data-c05-book="car1" href="' + S.esc(uC1) + '" rel="noopener">' + S.esc(t("Quote Car 1 (" + sp.splits[0] + " pax) →", "查價 Car 1（" + sp.splits[0] + " 人）→")) + '</a>';
        actionsHtml += '<a class="mlt-btn mlt-btn-gold-outline" data-c05-book="car2" href="' + S.esc(uC2) + '" rel="noopener">' + S.esc(t("Quote Car 2 (" + sp.splits[1] + " pax) →", "查價 Car 2（" + sp.splits[1] + " 人）→")) + '</a>';
      } else {
        actionsHtml += '<span class="mlt-hint">' + S.esc(t("Luggage exceeds 1 MPV for a solo/small party — confirm large-trunk or extra luggage car via WhatsApp.", "行李超出單車上限且人數不足分車，請先透過 WhatsApp 確認大尾箱或行李車方案。")) + '</span>';
      }
      actionsHtml += '<a class="mlt-btn mlt-btn-wa-dark" data-c05-wa="1" href="' + S.esc(S.buildWaUrl(waTxt)) + '" rel="noopener">' + S.esc(t("WhatsApp airport quote", "WhatsApp 異地機場報價")) + '</a>';

      var ctaBox = D.getElementById("mlt-c05-cta-actions");
      ctaBox.innerHTML = actionsHtml;
      var bl = ctaBox.querySelectorAll("[data-c05-book]");
      for (var bi = 0; bi < bl.length; bi++) {
        bl[bi].addEventListener("click", function () { S.emit(TOOL_ID, "ml_tool_cta_book", { mode: "transfer", verdict: vCode, scenario: scKey, pax: n, cars: sp.cars }); });
      }
      var wl = ctaBox.querySelector("[data-c05-wa]");
      if (wl) wl.addEventListener("click", function () { S.emit(TOOL_ID, "ml_tool_cta_whatsapp", { verdict: vCode, scenario: scKey, pax: n, cars: sp.cars }); });

      if (hasInteracted) {
        S.emit(TOOL_ID, "ml_tool_interact", { verdict: vCode, scenario: scKey, mode: mode, pax: n, bags: bags, cars: veh });
      }
    }

    function buildShell() {
      var scenOpts = Object.keys(SCENARIOS).map(function (k) {
        return '<option value="' + k + '">' + S.esc(t(SCENARIOS[k].labelEn, SCENARIOS[k].labelZh)) + '</option>';
      }).join("");

      host.innerHTML =
        '<div class="mlt-shell">' +
          '<div class="mlt-header">' +
            '<div>' +
              '<div class="mlt-eyebrow">' + S.esc(t("Before You Book · Group Flight Check · Tool C05", "買機票前實算 · 大灣區改飛機場 · C05")) + '</div>' +
              '<h2 class="mlt-title">' + S.esc(t("GBA Airport-Swap Break-Even Calculator (HKG · MFM · SZX · ZUH)", "大灣區異地機場改飛損益平衡計算器（HKG · MFM · SZX · ZUH）")) + '</h2>' +
              '<p class="mlt-lead">' + S.esc(t("Check whether cheaper flights into MFM, HKG, SZX, or ZUH actually save money after cross-border ground transport, luggage-driven extra vehicles, and passport/port rules.", "改飛澳門、香港、深圳或珠海機場真的省錢嗎？把跨境交通、大箱觸發拆車與護照過境免簽一次算清。")) + ' <span class="mlt-sim-badge">' + S.esc(t("Simulated airfare delta", "機票差價為模擬輸入")) + '</span></p>' +
            '</div>' +
            '<div class="mlt-head-actions mlt-no-print"><div class="mlt-lang-switch mlt-hidden" id="mlt-c05-lang"></div></div>' +
          '</div>' +
          '<div class="mlt-grid">' +
            '<div class="mlt-card">' +
              '<h3>' + S.esc(t("1. Trip & Quote Inputs", "1. 改飛條件與報價輸入")) + '</h3>' +
              '<div class="mlt-field"><label for="mlt-c05-scenario">' + S.esc(t("Airport Swap Scenario", "異地機場改飛情境")) + '</label><select id="mlt-c05-scenario">' + scenOpts + '</select></div>' +
              '<div class="mlt-field"><div class="mlt-c05-field-head"><label for="mlt-c05-pax" style="margin:0;">' + S.esc(t("Travelers in Group", "同行人數")) + '</label><span class="mlt-c05-val" id="mlt-c05-pax-val">6</span></div><input id="mlt-c05-pax" type="range" min="1" max="10" value="6" step="1"></div>' +
              '<div class="mlt-field"><label>' + S.esc(t("Legs Swapped", "改飛程數")) + '</label><div class="mlt-c05-seg" id="mlt-c05-legs"><button type="button" data-legs="1" class="is-active">' + S.esc(t("One-Way", "單程")) + '</button><button type="button" data-legs="2">' + S.esc(t("Round-Trip (×2)", "來回（×2）")) + '</button></div></div>' +
              '<div class="mlt-field"><div class="mlt-c05-field-head"><label for="mlt-c05-save" style="margin:0;">' + S.esc(t("Airfare Saving / Pax / Leg (HKD)", "每人每程機票差價（HKD）")) + '</label><span class="mlt-c05-val" id="mlt-c05-save-val">HK$450</span></div><input id="mlt-c05-save" type="number" min="0" max="5000" step="25" value="450"></div>' +
              '<div class="mlt-field"><label>' + S.esc(t("Ground Transfer Mode", "落地交通方式")) + '</label><div class="mlt-c05-seg" id="mlt-c05-mode"><button type="button" data-mode="public">' + S.esc(t("Public Transit / Ferry", "公共交通／渡輪")) + '</button><button type="button" data-mode="mpv" class="is-active">' + S.esc(t("Private MPV (Door-to-Door)", "跨境七座 MPV 專車")) + '</button></div></div>' +
              '<div class="mlt-field"><label id="mlt-c05-sub-lbl" for="mlt-c05-sub"></label><select id="mlt-c05-sub"></select></div>' +
              '<div class="mlt-field" id="mlt-c05-custom-wrap"><label for="mlt-c05-custom">' + S.esc(t("Custom Live MPV Quote / Vehicle (HKD, optional)", "自訂實時專車報價／每車（選填）")) + '</label><input id="mlt-c05-custom" type="number" min="0" max="10000" step="50" placeholder="' + S.esc(t("Leave blank for reference band", "留空即採用上方參考價")) + '"></div>' +
              '<div class="mlt-field"><div class="mlt-c05-field-head"><label for="mlt-c05-bags" style="margin:0;">' + S.esc(t("Checked 28\" Suitcases (Group Total)", "全團 28 吋寄艙大箱總數")) + '</label><span class="mlt-c05-val" id="mlt-c05-bag-val">4</span></div><input id="mlt-c05-bags" type="range" min="0" max="12" value="4" step="1"></div>' +
              '<div class="mlt-field" style="margin-bottom:0;"><label>' + S.esc(t("Passports in Group (tick all)", "全團所持護照（可複選）")) + '</label>' +
                '<div class="mlt-c05-checks" id="mlt-c05-passports">' +
                  '<label class="mlt-c05-chip"><input type="checkbox" value="UK" checked> UK/CA/AU/NZ</label>' +
                  '<label class="mlt-c05-chip"><input type="checkbox" value="US"> US</label>' +
                  '<label class="mlt-c05-chip"><input type="checkbox" value="SG"> SG/MY</label>' +
                  '<label class="mlt-c05-chip"><input type="checkbox" value="ID"> Indonesia</label>' +
                  '<label class="mlt-c05-chip"><input type="checkbox" value="PH"> Philippines</label>' +
                  '<label class="mlt-c05-chip"><input type="checkbox" value="IN"> India</label>' +
                  '<label class="mlt-c05-chip"><input type="checkbox" value="VN"> Vietnam</label>' +
                  '<label class="mlt-c05-chip"><input type="checkbox" value="OTHER">' + S.esc(t("Other", "其他")) + '</label>' +
                '</div></div>' +
            '</div>' +
            '<div>' +
              '<div id="mlt-c05-verdict" class="mlt-verdict is-ok" aria-live="polite"></div>' +
              '<div class="mlt-card">' +
                '<h3>' + S.esc(t("2. Break-Even Math & 1–10 Pax Curve", "2. 損益平衡指標與 1–10 人曲線")) + '</h3>' +
                '<div class="mlt-c05-kpis">' +
                  '<div class="mlt-c05-kpi"><div class="mlt-c05-kpi-lbl">' + S.esc(t("Break-Even / Pax / Leg", "每人每程損益門檻")) + '</div><div class="mlt-c05-kpi-num" id="mlt-c05-kpi-be">—</div></div>' +
                  '<div class="mlt-c05-kpi"><div class="mlt-c05-kpi-lbl">' + S.esc(t("Group Net (All Legs)", "全團淨損益")) + '</div><div class="mlt-c05-kpi-num" id="mlt-c05-kpi-net">—</div></div>' +
                  '<div class="mlt-c05-kpi"><div class="mlt-c05-kpi-lbl">' + S.esc(t("Total Ticket Savings", "機票總差額")) + '</div><div class="mlt-c05-kpi-num" id="mlt-c05-kpi-saved">—</div></div>' +
                  '<div class="mlt-c05-kpi"><div class="mlt-c05-kpi-lbl">' + S.esc(t("Net Extra Ground Cost", "額外地面交通淨差")) + '</div><div class="mlt-c05-kpi-num" id="mlt-c05-kpi-extra">—</div></div>' +
                '</div>' +
                '<div class="mlt-c05-chart-title" id="mlt-c05-chart-title"></div>' +
                '<div class="mlt-c05-bars" id="mlt-c05-bars"></div>' +
                '<div id="mlt-c05-alerts" style="margin-top:12px;"></div>' +
                '<textarea id="mlt-c05-share" class="mlt-share-box" style="margin-top:10px;" readonly></textarea>' +
                '<div class="mlt-cta-row mlt-no-print"><button type="button" class="mlt-btn mlt-btn-sm mlt-btn-primary" id="mlt-c05-copy">' + S.esc(t("Copy Group-Chat Verdict", "複製群組討論摘要")) + '</button><span id="mlt-c05-cstatus" class="mlt-status" style="margin:0;"></span></div>' +
                '<div class="mlt-foot">' + S.esc(t("Reference basis: MTR Airport Express Kowloon HK$105 / HK Island HK$120; TurboJET HK–Macau Economy HK$194 wkdy / HK$212 wknd / HK$242 night (18:30+); HZMB Golden Bus HK$65 day / HK$70 night; SZX ferry RMB 259; ZUH shuttle CNY 100 (illustrative FX 1 RMB ≈ HK$1.10). Private MPV bands use published 7-seat luxury MPV references (max 6 pax & up to 4×28\" large-boot bags per vehicle). Confirm live fares, immigration rules, and border queues before booking.", "參考基準：機場快綫九龍 HK$105／香港 HK$120；噴射飛航經濟位平日 HK$194／週末 HK$212／夜航 HK$242；港珠澳金巴日間 HK$65／深夜 HK$70；深圳機場船 RMB 259；珠海機場巴士 CNY 100（估算匯率 1 RMB ≈ HK$1.10）。跨境 MPV 採公開參考區間（每車法定限 6 人、大尾箱上限 4×28 吋箱），下單前請核實實時報價與入境政策。")) + '</div>' +
              '</div>' +
              '<div class="mlt-cta-bar mlt-no-print"><div class="mlt-cta-bar-inner">' +
                '<div class="mlt-cta-bar-copy">' +
                  '<div class="mlt-cta-bar-eyebrow">' + S.esc(t("GBA Airport-Swap Ground Check", "大灣區改飛實時報價")) + '</div>' +
                  '<div class="mlt-cta-bar-headline">' + S.esc(t("Swapping airports for cheaper tickets? Price the cross-border road leg before clicking Buy", "打算改飛異地機場？付款買機票前先核實跨境專車實時價")) + '</div>' +
                  '<p class="mlt-cta-bar-note">' + S.esc(S.rule18Copy(locale)) + '</p>' +
                '</div>' +
                '<div class="mlt-cta-bar-actions" id="mlt-c05-cta-actions"></div>' +
              '</div></div>' +
            '</div>' +
          '</div>' +
          '<div id="ml-tool-debug-c05" class="mlt-debug mlt-hidden"><strong>Telemetry Debug · C05</strong><pre id="ml-tool-debug-pre-c05">[]</pre></div>' +
        '</div>';

      S.renderLangButtons(D.getElementById("mlt-c05-lang"), locale, function (next) {
        var prevScen = D.getElementById("mlt-c05-scenario").value;
        var prevPax = D.getElementById("mlt-c05-pax").value;
        var prevSave = D.getElementById("mlt-c05-save").value;
        var prevBags = D.getElementById("mlt-c05-bags").value;
        var prevCustom = D.getElementById("mlt-c05-custom").value;
        var prevSub = D.getElementById("mlt-c05-sub").value;
        var prevPass = getPassports();
        locale = next;
        buildShell();
        D.getElementById("mlt-c05-scenario").value = prevScen;
        D.getElementById("mlt-c05-pax").value = prevPax;
        D.getElementById("mlt-c05-save").value = prevSave;
        D.getElementById("mlt-c05-bags").value = prevBags;
        D.getElementById("mlt-c05-custom").value = prevCustom;
        var cb = host.querySelectorAll("#mlt-c05-passports input");
        for (var c = 0; c < cb.length; c++) cb[c].checked = prevPass.indexOf(cb[c].value) !== -1;
        populateSubOptions(prevSub);
        render();
      });

      var legBtns = host.querySelectorAll("#mlt-c05-legs button");
      for (var i = 0; i < legBtns.length; i++) {
        legBtns[i].classList.toggle("is-active", parseInt(legBtns[i].getAttribute("data-legs"), 10) === legs);
        legBtns[i].addEventListener("click", function () {
          hasInteracted = true;
          legs = parseInt(this.getAttribute("data-legs"), 10) || 1;
          for (var j = 0; j < legBtns.length; j++) legBtns[j].classList.toggle("is-active", legBtns[j] === this);
          render();
        });
      }

      var modeBtns = host.querySelectorAll("#mlt-c05-mode button");
      for (var m = 0; m < modeBtns.length; m++) {
        modeBtns[m].classList.toggle("is-active", modeBtns[m].getAttribute("data-mode") === mode);
        modeBtns[m].addEventListener("click", function () {
          hasInteracted = true;
          mode = this.getAttribute("data-mode") || "mpv";
          for (var j = 0; j < modeBtns.length; j++) modeBtns[j].classList.toggle("is-active", modeBtns[j] === this);
          populateSubOptions();
          render();
        });
      }

      D.getElementById("mlt-c05-scenario").addEventListener("change", function () {
        hasInteracted = true;
        populateSubOptions();
        render();
      });
      ["mlt-c05-pax", "mlt-c05-save", "mlt-c05-bags", "mlt-c05-custom"].forEach(function (id) {
        D.getElementById(id).addEventListener("input", function () { hasInteracted = true; render(); });
      });
      D.getElementById("mlt-c05-sub").addEventListener("change", function () { hasInteracted = true; render(); });
      D.getElementById("mlt-c05-passports").addEventListener("change", function () { hasInteracted = true; render(); });

      D.getElementById("mlt-c05-copy").addEventListener("click", function () {
        var ta = D.getElementById("mlt-c05-share");
        S.copyText(ta.value, ta, function (ok) {
          var st = D.getElementById("mlt-c05-cstatus");
          st.className = ok ? "mlt-status" : "mlt-status is-warn";
          st.textContent = ok ? t("Copied!", "已複製！") : t("Clipboard unavailable — select and copy above.", "無法自動複製，請手動選取上方文字。");
        });
      });
    }

    buildShell();
    populateSubOptions();
    render();
  }

  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();
})(window, document);
