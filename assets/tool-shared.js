/* Mayline Interactive Travel Tools — Shared Runtime Helper (ES2018-safe)
   Zero dataLayer pushes on page load. Zero telemetry in window.ML_OSS_MODE. */
(function (W, D) {
  "use strict";

  var WA_BASE = "https://wa.me/85292976369?text=";
  var cachedFacts = null;
  var debugEvents = [];

  function fact(key, fallback) {
    try {
      if (!cachedFacts && W.MAYLINE_FACTS && typeof W.MAYLINE_FACTS.values === "function") {
        cachedFacts = W.MAYLINE_FACTS.values();
      }
      if (cachedFacts && Object.prototype.hasOwnProperty.call(cachedFacts, key) && cachedFacts[key] !== undefined && cachedFacts[key] !== null) {
        return cachedFacts[key];
      }
    } catch (_e) {}
    return fallback;
  }

  function hkUrbanTaxiFare(km) {
    if (km <= 2) return 29;
    var jumps = Math.ceil((km - 2) / 0.2);
    return jumps <= 35 ? (29 + jumps * 2.1) : (102.5 + (jumps - 35) * 1.4);
  }

  /* ZHCN_MAP:BEGIN — populated via ICU Traditional-Simplified uconv for all tool copy */
  var ZHCN_MAP = {"並":"并","亂":"乱","佔":"占","併":"并","來":"来","侶":"侣","倉":"仓","個":"个","們":"们","倫":"伦","備":"备","傳":"传","僅":"仅","價":"价","償":"偿","優":"优","儲":"储","兒":"儿","內":"内","兩":"两","別":"别","則":"则","劃":"划","動":"动","務":"务","勝":"胜","勢":"势","勸":"劝","匯":"汇","區":"区","協":"协","卻":"却","參":"参","員":"员","問":"问","啟":"启","單":"单","嗎":"吗","噴":"喷","國":"国","園":"园","圓":"圆","圖":"图","團":"团","報":"报","場":"场","壓":"压","夢":"梦","嬰":"婴","孫":"孙","宮":"宫","寢":"寝","實":"实","審":"审","寫":"写","寶":"宝","將":"将","專":"专","尋":"寻","對":"对","層":"层","屬":"属","島":"岛","嶼":"屿","帳":"帐","帶":"带","幣":"币","幾":"几","廂":"厢","廣":"广","廳":"厅","張":"张","強":"强","彈":"弹","後":"后","徑":"径","悅":"悦","態":"态","慮":"虑","應":"应","懸":"悬","捨":"舍","掛":"挂","採":"采","換":"换","損":"损","搶":"抢","摺":"折","擇":"择","擊":"击","據":"据","擠":"挤","擬":"拟","攔":"拦","數":"数","斷":"断","於":"于","時":"时","暈":"晕","暫":"暂","書":"书","會":"会","東":"东","條":"条","棟":"栋","業":"业","極":"极","榮":"荣","樂":"乐","樓":"楼","標":"标","樞":"枢","樣":"样","橋":"桥","機":"机","橫":"横","檔":"档","檢":"检","檻":"槛","櫃":"柜","權":"权","歲":"岁","殼":"壳","氣":"气","決":"决","沒":"没","沖":"冲","況":"况","淨":"净","減":"减","準":"准","滾":"滚","滿":"满","濕":"湿","濟":"济","瀏":"浏","灣":"湾","為":"为","無":"无","煙":"烟","煩":"烦","熱":"热","營":"营","爺":"爷","爾":"尔","牆":"墙","狀":"状","獅":"狮","獨":"独","獲":"获","現":"现","環":"环","產":"产","異":"异","當":"当","疊":"叠","發":"发","眾":"众","確":"确","碼":"码","礙":"碍","禮":"礼","稱":"称","積":"积","穩":"稳","筆":"笔","節":"节","簡":"简","簽":"签","紀":"纪","約":"约","紅":"红","納":"纳","紐":"纽","純":"纯","紙":"纸","級":"级","終":"终","組":"组","結":"结","絕":"绝","絡":"络","給":"给","統":"统","經":"经","綜":"综","綫":"线","維":"维","網":"网","緊":"紧","線":"线","編":"编","緩":"缓","縛":"缚","縫":"缝","縮":"缩","總":"总","繞":"绕","繫":"系","繼":"继","續":"续","纜":"缆","罰":"罚","義":"义","聯":"联","職":"职","臨":"临","臺":"台","與":"与","舉":"举","舊":"旧","艙":"舱","艦":"舰","莊":"庄","華":"华","萊":"莱","萬":"万","著":"着","蓋":"盖","蓮":"莲","薦":"荐","藍":"蓝","處":"处","號":"号","虧":"亏","衝":"冲","補":"补","裝":"装","裡":"里","製":"制","複":"复","見":"见","規":"规","視":"视","親":"亲","覺":"觉","覽":"览","觀":"观","觸":"触","訂":"订","計":"计","訊":"讯","討":"讨","託":"托","記":"记","訪":"访","設":"设","註":"注","評":"评","詢":"询","試":"试","話":"话","該":"该","認":"认","語":"语","誠":"诚","誤":"误","說":"说","調":"调","請":"请","論":"论","諾":"诺","謝":"谢","證":"证","議":"议","護":"护","變":"变","讓":"让","豎":"竖","豐":"丰","負":"负","財":"财","貨":"货","責":"责","貴":"贵","買":"买","費":"费","貼":"贴","資":"资","賓":"宾","購":"购","賽":"赛","趕":"赶","蹤":"踪","車":"车","軌":"轨","較":"较","載":"载","輕":"轻","輛":"辆","輩":"辈","輪":"轮","輸":"输","轉":"转","辦":"办","這":"这","連":"连","週":"周","進":"进","遊":"游","運":"运","過":"过","達":"达","遠":"远","適":"适","遲":"迟","選":"选","還":"还","邊":"边","郵":"邮","鄰":"邻","釋":"释","鈕":"钮","銀":"银","銅":"铜","銜":"衔","錄":"录","錢":"钱","錯":"错","錶":"表","鍵":"键","鎖":"锁","鏈":"链","鐘":"钟","鐵":"铁","鑼":"锣","鑽":"钻","長":"长","門":"门","閉":"闭","開":"开","間":"间","閘":"闸","闊":"阔","關":"关","陸":"陆","隊":"队","階":"阶","際":"际","隨":"随","險":"险","隱":"隐","雖":"虽","雙":"双","離":"离","難":"难","電":"电","頁":"页","頂":"顶","項":"项","順":"顺","須":"须","預":"预","頓":"顿","領":"领","頭":"头","頻":"频","額":"额","類":"类","顯":"显","風":"风","飛":"飞","飲":"饮","餘":"余","館":"馆","馬":"马","駁":"驳","駛":"驶","騰":"腾","驗":"验","體":"体","鬆":"松","麗":"丽","麼":"么","點":"点","齊":"齐","齡":"龄","龍":"龙"};
  /* ZHCN_MAP:END */

  function isOssMode() {
    return !!W.ML_OSS_MODE;
  }

  function detectLocale(mountEl) {
    var attr = mountEl && mountEl.getAttribute ? (mountEl.getAttribute("data-locale") || "") : "";
    if (/^zh-(hans|cn|sg|my)/i.test(attr)) return "zh-CN";
    if (/^zh/i.test(attr)) return "zh-HK";
    if (/^en/i.test(attr)) return "en";

    var docLang = (D.documentElement && D.documentElement.getAttribute("lang")) || "";
    if (/^zh-(hans|cn|sg|my)/i.test(docLang)) return "zh-CN";
    if (/^zh/i.test(docLang)) return "zh-HK";
    if (/^en/i.test(docLang)) return "en";

    var p = "";
    try { p = String((W.location && W.location.pathname) || ""); } catch (_e) {}
    if (p.indexOf("/zh-cn/") === 0 || p === "/zh-cn") return "zh-CN";
    if (p.indexOf("/en/") === 0 || p === "/en") return "en";
    return "en";
  }

  function toZhCN(str) {
    if (typeof str !== "string" || !str) return str;
    var out = "";
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      out += Object.prototype.hasOwnProperty.call(ZHCN_MAP, ch) ? ZHCN_MAP[ch] : ch;
    }
    return out.replace(/凼/g, "氹").replace(/([回答反批])覆/g, "$1复");
  }

  function tx(locale, enStr, zhHkStr, zhCnOverride) {
    if (locale === "en") return enStr;
    if (locale === "zh-CN") return zhCnOverride !== undefined ? zhCnOverride : toZhCN(zhHkStr);
    return zhHkStr;
  }

  function enc(v) {
    return encodeURIComponent(String(v)).replace(/\(/g, "%28").replace(/\)/g, "%29");
  }

  function buildBookUrl(opts) {
    var loc = (opts && opts.locale) || "en";
    var oss = isOssMode();
    var origin = oss ? "https://mayline.com.hk" : "";
    var basePath = loc === "zh-CN" ? "/zh-cn/book" : (loc === "zh-HK" ? "/book" : "/en/book");
    var q = [];
    if (opts && opts.mode) q.push("mode=" + enc(opts.mode));
    if (opts && opts.region) q.push("region=" + enc(opts.region));
    if (opts && typeof opts.hours === "number" && isFinite(opts.hours)) {
      var minH = Number(fact("charter.min-hours", 4)) || 4;
      var maxH = Number(fact("charter.max-hours", 14)) || 14;
      var h = Math.max(minH, Math.min(maxH, Math.round(opts.hours)));
      q.push("hours=" + h);
    }
    if (opts && opts.from) q.push("from=" + enc(opts.from));
    if (opts && opts.to) q.push("to=" + enc(opts.to));
    if (opts && typeof opts.pax === "number" && isFinite(opts.pax) && opts.pax >= 1) {
      var px = Math.max(1, Math.min(20, Math.round(opts.pax)));
      q.push("pax=" + px);
    }
    q.push("utm_source=" + (oss ? "github_oss" : "ml_tool"));
    if (opts && opts.toolId) q.push("utm_medium=" + enc(opts.toolId));
    q.push("utm_campaign=" + enc((opts && opts.campaign) || "mayline_tools"));
    return origin + basePath + "?" + q.join("&");
  }

  function buildWaUrl(text) {
    return WA_BASE + enc(text || "");
  }

  function sanitizeVal(v) {
    if (typeof v !== "string") return v;
    return v
      .replace(/[\r\n\t]+/g, " ")
      .replace(/\s{2,}/g, " ")
      .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[email]")
      .replace(/\+?\d[\d\s\-()]{5,}\d/g, "[num]")
      .trim()
      .slice(0, 80);
  }

  function isDebugOn() {
    if (isOssMode()) return false;
    try {
      return /(?:^|[?&])debug_telemetry=1(?:&|$)/.test(String((W.location && W.location.search) || ""));
    } catch (_e) {
      return false;
    }
  }

  function gaTarget() {
    try {
      var fn = typeof W["gtag"] === "function" ? W["gtag"] : (typeof W.ga4 === "function" ? W.ga4 : null);
      var dl = W.dataLayer, id = "";
      for (var i = 0; dl && i < dl.length && !id; i++) {
        var a = dl[i];
        if (a && a[0] === "config" && /^G-[A-Z0-9]{4,}$/.test(String(a[1]))) id = String(a[1]);
      }
      return fn && id ? { fn: fn, id: id } : null;
    } catch (_e) {
      return null;
    }
  }

  function emit(toolId, eventName, payload) {
    if (isOssMode()) return null;
    var entry = { event: String(eventName), tool_id: String(toolId) };
    var params = { tool_id: String(toolId) };
    if (payload && typeof payload === "object") {
      for (var k in payload) {
        if (Object.prototype.hasOwnProperty.call(payload, k)) {
          var v = sanitizeVal(payload[k]);
          entry[k] = v;
          params[k] = v;
        }
      }
    }
    debugEvents.push(entry);
    try {
      var target = gaTarget();
      if (target) {
        params.send_to = target.id;
        target.fn("event", String(eventName), params);
      } else {
        W.dataLayer = W.dataLayer || [];
        W.dataLayer.push(entry);
      }
    } catch (_e) {}
    if (isDebugOn()) {
      var pre = D.getElementById("ml-tool-debug-pre-" + String(toolId).toLowerCase());
      var box = D.getElementById("ml-tool-debug-" + String(toolId).toLowerCase());
      if (box) box.classList.remove("mlt-hidden");
      if (pre) {
        try {
          var filtered = debugEvents.filter(function (item) {
            return item && item.tool_id === toolId;
          });
          pre.textContent = JSON.stringify(filtered, null, 2);
        } catch (_e2) {}
      }
    }
    return entry;
  }

  function safeSave(key, obj) {
    try {
      if (!W.localStorage) return false;
      W.localStorage.setItem(key, JSON.stringify(obj));
      return true;
    } catch (_e) {
      return false;
    }
  }

  function safeLoad(key) {
    try {
      if (!W.localStorage) return null;
      var raw = W.localStorage.getItem(key);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch (_e) {
      return null;
    }
  }

  function safeClear(key) {
    try {
      if (W.localStorage) W.localStorage.removeItem(key);
      return true;
    } catch (_e) {
      return false;
    }
  }

  function copyText(text, fallbackEl, onResult) {
    function fail() {
      try {
        if (fallbackEl && typeof fallbackEl.focus === "function") fallbackEl.focus();
        if (fallbackEl && typeof fallbackEl.select === "function") fallbackEl.select();
      } catch (_e) {}
      if (typeof onResult === "function") onResult(false);
    }
    try {
      var nav = typeof navigator !== "undefined" ? navigator : null;
      if (nav && nav.clipboard && typeof nav.clipboard.writeText === "function") {
        var p = nav.clipboard.writeText(String(text || ""));
        if (p && typeof p.then === "function") {
          p.then(function () {
            if (typeof onResult === "function") onResult(true);
          }, fail);
          return;
        }
      }
    } catch (_e) {}
    fail();
  }

  function esc(s) {
    return String(s === undefined || s === null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmtHkd(n) {
    var sign = n < 0 ? "−" : "";
    return sign + "HK$" + Math.abs(Math.round(n)).toLocaleString("en-US");
  }

  function fmtCur(cur, n) {
    var sign = n < 0 ? "−" : "";
    return sign + cur + Math.abs(Math.round(n)).toLocaleString("en-US");
  }

  function splitCars(totalPax, largeBags) {
    if (totalPax <= 0) return { cars: 0, splits: [], canSplit: false };
    var maxPax = Number(fact("vehicle.max-pax", 6)) || 6;
    var maxBags = Number(fact("vehicle.luggage.large-count", 4)) || 4;
    var byPax = Math.ceil(totalPax / maxPax);
    var byBags = largeBags > 0 ? Math.ceil(largeBags / maxBags) : 1;
    var cars = Math.max(1, byPax, byBags);
    if (totalPax < cars) {
      return { cars: cars, splits: [totalPax], canSplit: false };
    }
    var splits = [];
    var rem = totalPax;
    for (var i = 0; i < cars; i++) {
      var left = cars - i;
      var take = Math.ceil(rem / left);
      splits.push(take);
      rem -= take;
    }
    return { cars: cars, splits: splits, canSplit: true };
  }

  function attachMeshBar(mountEl, locale) {
    if (!mountEl || isOssMode()) return;
    var host = "";
    var p = "";
    try {
      host = String((W.location && W.location.hostname) || "");
      p = String((W.location && W.location.pathname) || "");
    } catch (_e) {}
    if (host === "mayline-web.github.io") return;
    var shell = mountEl.querySelector(".mlt-shell");
    if (!shell) return;
    var prev = shell.querySelector(".mlt-mesh-bar");
    if (prev && prev.parentNode) prev.parentNode.removeChild(prev);

    var prefix = locale === "zh-CN" ? "/zh-cn" : (locale === "zh-HK" ? "" : "/en");
    var links = [];
    if (!/\/hk-macau-travel-tools(?:\.html)?\/?$/.test(p)) {
      links.push({
        href: prefix + "/hk-macau-travel-tools",
        label: tx(locale, "All HK & Macau Travel Calculators →", "全部港澳出行計算器與決策工具 →", "全部港澳出行计算器与决策工具 →")
      });
    }
    if (!/\/hk-macau-hotel-pier-address-cards(?:\.html)?\/?$/.test(p)) {
      links.push({
        href: prefix + "/hk-macau-hotel-pier-address-cards",
        label: tx(locale, "Look-Alike Hotel & Pier Address Cards →", "港澳易混酒店與碼頭地址核對卡 →", "港澳易混酒店与码头地址核对卡 →")
      });
    }
    if (!/\/macau-hzmb-stay-in-car(?:\.html)?\/?$/.test(p)) {
      links.push({
        href: prefix + "/macau-hzmb-stay-in-car",
        label: tx(locale, "HZMB Stay-in-Car Passport Check →", "港珠澳大橋免下車護照查詢 →", "港珠澳大桥免下车护照查询 →")
      });
    }
    if (!links.length) return;

    var nav = D.createElement("nav");
    nav.className = "mlt-mesh-bar mlt-no-print";
    nav.setAttribute("aria-label", tx(locale, "Related travel tools", "相關出行工具", "相关出行工具"));
    var html = '<span class="mlt-mesh-lbl">' + esc(tx(locale, "More tools:", "更多工具：", "更多工具：")) + "</span>";
    for (var i = 0; i < links.length; i++) {
      html += '<a class="mlt-mesh-link" href="' + esc(links[i].href) + '">' + esc(links[i].label) + "</a>";
    }
    nav.innerHTML = html;
    shell.appendChild(nav);
  }

  function renderLangButtons(container, activeLocale, onChange) {
    if (!container) return;
    if (!isOssMode()) {
      container.classList.add("mlt-hidden");
      var mountEl = container.closest ? container.closest(".ml-tool-mount") : null;
      if (mountEl) attachMeshBar(mountEl, activeLocale);
      return;
    }
    container.classList.remove("mlt-hidden");
    container.innerHTML =
      '<button type="button" data-mlt-lang="en" class="' + (activeLocale === "en" ? "is-active" : "") + '">EN</button>' +
      '<button type="button" data-mlt-lang="zh-HK" class="' + (activeLocale === "zh-HK" ? "is-active" : "") + '">繁中</button>' +
      '<button type="button" data-mlt-lang="zh-CN" class="' + (activeLocale === "zh-CN" ? "is-active" : "") + '">简中</button>';
    var btns = container.querySelectorAll("button[data-mlt-lang]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", function () {
        var next = this.getAttribute("data-mlt-lang");
        if (next && typeof onChange === "function") onChange(next);
      });
    }
  }

  function rule18Copy(locale) {
    if (locale === "en") {
      return "Map reminder: on /en/book, select your exact pick-up and drop-off from the live map dropdown to confirm coordinates and load your HKD quote.";
    }
    var zh = "地圖選點提醒：進入預訂頁後，請務必於即時地圖聯想下拉清單點選具體上下車點，以確認座標並載入即時港元報價。";
    return locale === "zh-CN" ? toZhCN(zh) : zh;
  }

  function bookLabel(locale) {
    if (locale === "en") return "/en/book";
    return locale === "zh-CN" ? "/zh-cn/book" : "/book";
  }

  W.MLToolShared = {
    isOssMode: isOssMode,
    fact: fact,
    hkUrbanTaxiFare: hkUrbanTaxiFare,
    detectLocale: detectLocale,
    toZhCN: toZhCN,
    tx: tx,
    enc: enc,
    buildBookUrl: buildBookUrl,
    buildWaUrl: buildWaUrl,
    emit: emit,
    isDebugOn: isDebugOn,
    safeSave: safeSave,
    safeLoad: safeLoad,
    safeClear: safeClear,
    copyText: copyText,
    esc: esc,
    fmtHkd: fmtHkd,
    fmtCur: fmtCur,
    splitCars: splitCars,
    attachMeshBar: attachMeshBar,
    renderLangButtons: renderLangButtons,
    rule18Copy: rule18Copy,
    bookLabel: bookLabel
  };
})(window, document);
