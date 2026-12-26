/* Tool K08 — HK & Macau Look-Alike Venue & Bilingual Pin Disambiguator (Bug-fixed, Scoped)
   Canonical fare tier names ONLY (Standard Direct / Executive Concierge / First Class);
   clean bookFromEn/bookFromZh and bookToEn/bookToZh (zero "HKIA", zero parenthetical suffixes,
   zero "Unambiguous MTR Station Exit (walk — skip car)"); supports data-default-group="galaxy"|"londoner";
   honest opt-in localStorage (QuotaExceededError safe); safe clipboard; EN/繁中/简中. */
(function (W, D) {
  "use strict";

  var S = W.MLToolShared;
  var ROOT_ID = "ml-tool-k08";
  var TOOL_ID = "K08";
  var CAMPAIGN = "venue_pin_disambiguator";
  var STORAGE_KEY = "mayline_k08_pin_v1";

  var GROUPS = [
    {
      id: "wynn",
      risk: "high",
      titleEn: "Wynn Macau vs Wynn Palace",
      titleZh: "澳門永利 vs 永利皇宮",
      aliases: "wynn peninsula cotai lake skycab 永利 皇宮 皇宫 nape sintra nave desportiva",
      riskEn: "[Simulated Composite] Wrong Wynn = wrong island across the bridge (~15–20m off-peak, ~30–40m peak/weekend swing). Never say just \"Wynn\".",
      riskZh: "[模擬情境] 只說「永利」極易開錯半島／路氹（離峰約差 15–20 分鐘，週末繁忙時段可達約 30–40 分鐘）。",
      bookFromEn: "Hong Kong International Airport",
      bookFromZh: "香港國際機場",
      variants: [
        {
          id: "wynn_macau",
          labelEn: "Wynn Macau (Peninsula)",
          labelZh: "澳門永利（半島）",
          zoneEn: "Macau Peninsula · NAPE",
          zoneZh: "澳門半島 · 新口岸",
          tc: "澳門永利（半島・仙德麗街）",
          sc: "澳门永利（半岛・仙德丽街）",
          en: "Wynn Macau (Peninsula)",
          bookToEn: "Wynn Macau, Macau Peninsula",
          bookToZh: "澳門永利酒店",
          addr: "Rua Cidade de Sintra, NAPE, Macau · Tel: (853) 2888 9966",
          noteEn: "Older waterfront resort near Grand Lisboa / Outer Harbour.",
          noteZh: "近新葡京及外港碼頭，非路氹纜車酒店。"
        },
        {
          id: "wynn_palace",
          labelEn: "Wynn Palace (Cotai)",
          labelZh: "永利皇宮（路氹）",
          zoneEn: "Cotai Strip · Performance Lake",
          zoneZh: "路氹城 · 表演湖／纜車",
          tc: "永利皇宮（路氹・體育館大馬路）",
          sc: "永利皇宫（路氹・体育馆大马路）",
          en: "Wynn Palace (Cotai)",
          bookToEn: "Wynn Palace, Cotai, Macau",
          bookToZh: "澳門永利皇宮",
          addr: "Avenida da Nave Desportiva, Cotai, Macau · Tel: (853) 8889 8889",
          noteEn: "Has SkyCab & Performance Lake; near MGM Cotai.",
          noteZh: "有觀光纜車與表演湖，鄰近美獅美高梅。"
        }
      ]
    },
    {
      id: "mgm",
      risk: "high",
      titleEn: "MGM Macau vs MGM Cotai",
      titleZh: "澳門美高梅 vs 美獅美高梅",
      aliases: "mgm peninsula cotai spectacle 美高梅 美獅 美狮 nape 8802 8806",
      riskEn: "[Simulated Composite] Typing bare \"MGM\" splits Peninsula vs Cotai (~15–20m normal, ~30–40m peak bridge swing).",
      riskZh: "[模擬情境] 只搜「MGM／美高梅」可能送錯半島或路氹（平日約差 15–20 分鐘，繁忙時段可達約 30–40 分鐘）。",
      bookFromEn: "Hong Kong International Airport",
      bookFromZh: "香港國際機場",
      variants: [
        {
          id: "mgm_macau",
          labelEn: "MGM Macau (Peninsula)",
          labelZh: "澳門美高梅（半島）",
          zoneEn: "Macau Peninsula · NAPE",
          zoneZh: "澳門半島 · 孫逸仙大馬路",
          tc: "澳門美高梅（半島・孫逸仙大馬路1101號）",
          sc: "澳门美高梅（半岛・孙逸仙大马路1101号）",
          en: "MGM Macau (Peninsula)",
          bookToEn: "MGM Macau, Macau Peninsula",
          bookToZh: "澳門美高梅",
          addr: "Avenida Dr. Sun Yat Sen No. 1101, Macau · Tel: (853) 8802 8888",
          noteEn: "Near One Central / Mandarin Oriental Macau.",
          noteZh: "鄰近壹號廣場與澳門文華東方酒店。"
        },
        {
          id: "mgm_cotai",
          labelEn: "MGM Cotai (Cotai Strip)",
          labelZh: "美獅美高梅（路氹）",
          zoneEn: "Cotai · Avenida da Nave Desportiva",
          zoneZh: "路氹城 · 體育館大馬路",
          tc: "美獅美高梅（路氹・體育館大馬路835號）",
          sc: "美狮美高梅（路氹・体育馆大马路835号）",
          en: "MGM Cotai",
          bookToEn: "MGM Cotai, Macau",
          bookToZh: "澳門美獅美高梅",
          addr: "Avenida da Nave Desportiva No. 835, Cotai, Macau · Tel: (853) 8806 2318",
          noteEn: "Spectacle atrium; next to Wynn Palace.",
          noteZh: "視博廣場中庭，鄰近永利皇宮。"
        }
      ]
    },
    {
      id: "lisboa",
      risk: "high",
      titleEn: "Hotel Lisboa vs Grand Lisboa vs Grand Lisboa Palace",
      titleZh: "葡京 vs 新葡京 vs 上葡京",
      aliases: "lisboa grand palace sjm 葡京 新葡京 上葡京 路氹 rua do tiro karl lagerfeld palazzo versace",
      riskEn: "[Simulated Composite] Three different properties! Hotel Lisboa & Grand Lisboa sit on the Peninsula; Grand Lisboa Palace (GLP) sits in Cotai East (~20–40m swing).",
      riskZh: "[模擬情境] 三間完全不同！葡京與新葡京在半島，上葡京（GLP）在路氹東面（跨區約差 20–40 分鐘）。",
      bookFromEn: "Hong Kong International Airport",
      bookFromZh: "香港國際機場",
      variants: [
        {
          id: "hotel_lisboa",
          labelEn: "Hotel Lisboa (old landmark)",
          labelZh: "葡京酒店（半島舊翼）",
          zoneEn: "Macau Peninsula",
          zoneZh: "澳門半島",
          tc: "葡京酒店（半島舊葡京）",
          sc: "葡京酒店（半岛旧葡京）",
          en: "Hotel Lisboa Macau",
          bookToEn: "Hotel Lisboa Macau",
          bookToZh: "澳門葡京酒店",
          addr: "Avenida de Lisboa, Macau · Tel: (853) 2888 3888",
          noteEn: "Historic circular landmark across from Grand Lisboa.",
          noteZh: "舊圓筒形地標，與新葡京相鄰。"
        },
        {
          id: "grand_lisboa",
          labelEn: "Grand Lisboa (lotus tower)",
          labelZh: "新葡京酒店（半島蓮花塔）",
          zoneEn: "Macau Peninsula",
          zoneZh: "澳門半島",
          tc: "新葡京酒店（半島蓮花塔）",
          sc: "新葡京酒店（半岛莲花塔）",
          en: "Grand Lisboa Macau",
          bookToEn: "Grand Lisboa Macau",
          bookToZh: "澳門新葡京酒店",
          addr: "Avenida de Lisboa, Macau · Tel: (853) 2828 3838",
          noteEn: "Golden lotus-shaped tower downtown.",
          noteZh: "市中心金色蓮花外牆地標。"
        },
        {
          id: "glp_cotai",
          labelEn: "Grand Lisboa Palace (Cotai)",
          labelZh: "澳門上葡京（路氹）",
          zoneEn: "Cotai East · Rua do Tiro",
          zoneZh: "路氹東面 · 射擊路",
          tc: "澳門上葡京綜合度假村（路氹・射擊路）",
          sc: "澳门上葡京综合度假村（路氹・射击路）",
          en: "Grand Lisboa Palace Resort Macau",
          bookToEn: "Grand Lisboa Palace Resort Macau",
          bookToZh: "澳門上葡京綜合度假村",
          addr: "Rua do Tiro, Cotai, Macau · Tel: (853) 8881 8888",
          noteEn: "Also houses Palazzo Versace & Karl Lagerfeld towers.",
          noteZh: "內含凡賽斯與老佛爺酒店，切勿錯叫「新葡京」。"
        }
      ]
    },
    {
      id: "sands_londoner",
      risk: "high",
      titleEn: "Sands Macao vs Londoner / Venetian / Parisian",
      titleZh: "澳門金沙 vs 倫敦人／威尼斯人／巴黎人",
      aliases: "sands macao londoner sands cotai central sheraton londoner grand conrad st regis venetian parisian 金沙 倫敦人 伦敦人 喜來登 威尼斯人 巴黎人",
      riskEn: "[Simulated Composite] \"Sands\" points to Peninsula (Sands Macao), NOT Cotai! Old \"Sands Cotai Central\" is now The Londoner Macao, and former \"Sheraton Grand Macao\" rebranded to Londoner Grand.",
      riskZh: "[模擬情境] 「澳門金沙」在半島！路氹舊名「金沙城中心」已改為澳門倫敦人，原「澳門喜來登」已改為倫敦人名匯（Londoner Grand）。",
      bookFromEn: "Hong Kong International Airport",
      bookFromZh: "香港國際機場",
      variants: [
        {
          id: "londoner_macao",
          labelEn: "The Londoner Macao (6 hotels)",
          labelZh: "澳門倫敦人（含 6 酒店品牌）",
          zoneEn: "Cotai Strip · formerly Sands Cotai Central",
          zoneZh: "路氹城 · 原金沙城中心",
          tc: "澳門倫敦人（原金沙城中心・含名匯／康萊德／瑞吉）",
          sc: "澳门伦敦人（原金沙城中心・含名汇／康莱德／瑞吉）",
          en: "The Londoner Macao",
          bookToEn: "The Londoner Macao",
          bookToZh: "澳門倫敦人",
          addr: "Cotai Strip — houses The Londoner Hotel, Londoner Court, Londoner Grand (formerly Sheraton), Paiza Grand, Conrad, and St. Regis Macao",
          noteEn: "State exact tower name so driver picks the right porte-cochere.",
          noteZh: "請同時寫明入住哪一棟大樓，免繞大圈。"
        },
        {
          id: "sands_macao",
          labelEn: "Sands Macao (Peninsula)",
          labelZh: "澳門金沙（半島）",
          zoneEn: "Macau Peninsula · Outer Harbour",
          zoneZh: "澳門半島 · 近外港碼頭",
          tc: "澳門金沙（半島，非路氹金沙城）",
          sc: "澳门金沙（半岛，非路氹金沙城）",
          en: "Sands Macao (Peninsula)",
          bookToEn: "Sands Macao, Macau Peninsula",
          bookToZh: "澳門金沙酒店",
          addr: "Peninsula waterfront (near Outer Harbour Ferry Terminal) — confirm exact pickup bay on booking",
          noteEn: "Do NOT confuse with former Sands Cotai Central.",
          noteZh: "半島酒店，切勿與舊稱「金沙城中心」混淆。"
        },
        {
          id: "venetian_parisian",
          labelEn: "Venetian / Parisian Macao",
          labelZh: "澳門威尼斯人／巴黎人",
          zoneEn: "Cotai Strip",
          zoneZh: "路氹城",
          tc: "澳門威尼斯人／澳門巴黎人（路氹，請指明主大堂／西翼）",
          sc: "澳门威尼斯人／澳门巴黎人（路氹，请指明主大堂／西翼）",
          en: "The Venetian Macao / The Parisian Macao",
          bookToEn: "The Venetian Macao",
          bookToZh: "澳門威尼斯人",
          addr: "Cotai Strip — Tel: Venetian (+853) 2882 8888",
          noteEn: "Separate entrances from The Londoner; huge indoor walk across malls.",
          noteZh: "雖有室內天橋相連，但大堂接送車道完全獨立。"
        }
      ]
    },
    {
      id: "galaxy",
      risk: "med",
      titleEn: "Galaxy Macau (9 Hotels · Diamond vs Crystal Lobby)",
      titleZh: "澳門銀河（9 間酒店・鑽石 vs 水晶大堂）",
      aliases: "galaxy capella raffles andaz banyan tree jw marriott ritz carlton okura broadway diamond crystal 銀河 银河 嘉佩樂 萊佛士 安達仕 悅榕莊 悦榕庄 鑽石 水晶",
      riskEn: "One complex houses 9 separate hotels! Picking the wrong wing or shuttle lobby (Diamond vs Crystal) easily adds 15–25m walking with luggage.",
      riskZh: "同一園區有 9 間酒店（含嘉佩樂 Capella）！走錯鑽石大堂或水晶大堂，拖行李往往多走 15–25 分鐘。",
      bookFromEn: "Hong Kong International Airport",
      bookFromZh: "香港國際機場",
      variants: [
        {
          id: "gal_diamond",
          labelEn: "Diamond Lobby (Border Gate / HZMB shuttle)",
          labelZh: "鑽石大堂（關閘／港珠澳大橋接駁）",
          zoneEn: "Galaxy East · Border Gate & HZMB",
          zoneZh: "銀河鑽石大堂 · 關閘／港珠澳大橋線",
          tc: "澳門銀河・鑽石大堂（請再寫明具體酒店名）",
          sc: "澳门银河・钻石大堂（请再写明具体酒店名）",
          en: "Galaxy Macau — Diamond Lobby",
          bookToEn: "Galaxy Macau Diamond Lobby",
          bookToZh: "澳門銀河鑽石大堂",
          addr: "Cotai, Macau · Shuttle: Border Gate / HZMB → Diamond Lobby",
          noteEn: "9 hotels: Andaz, Banyan Tree, Broadway, Capella, Galaxy, JW Marriott, Okura, Raffles, Ritz-Carlton.",
          noteZh: "園區含 9 間酒店：安達仕、悅榕莊、百老匯、嘉佩樂、銀河、JW萬豪、大倉、萊佛士、麗思卡爾頓。"
        },
        {
          id: "gal_crystal",
          labelEn: "Crystal Lobby / Sub-hotel porch",
          labelZh: "水晶大堂／子酒店門廊",
          zoneEn: "Taipa Ferry / MFM / Hengqin / Andaz / StarWorld",
          zoneZh: "氹仔碼頭／機場／橫琴／安達仕／星際接駁",
          tc: "澳門銀河・水晶大堂／指定子酒店正門（如 Capella／Raffles／Andaz）",
          sc: "澳门银河・水晶大堂／指定子酒店正门（如 Capella／Raffles／Andaz）",
          en: "Galaxy Macau — Crystal Lobby",
          bookToEn: "Galaxy Macau Crystal Lobby",
          bookToZh: "澳門銀河水晶大堂",
          addr: "Cotai, Macau · Shuttle: Taipa Ferry / MFM / Hengqin / Andaz / StarWorld → Crystal Lobby",
          noteEn: "State exact brand lobby (Andaz, Capella, Raffles, JW Marriott) for direct curb drop-off.",
          noteZh: "若住安達仕、嘉佩樂、萊佛士等獨立大堂酒店，直接指定該品牌正門。"
        },
        {
          id: "broadway_macau",
          labelEn: "Broadway Macau (across footbridge)",
          labelZh: "澳門百老匯（行人天橋對面）",
          zoneEn: "Cotai · Avenida Marginal Flor de Lotus",
          zoneZh: "路氹城 · 蓮花海濱大馬路",
          tc: "澳門百老匯酒店（銀河行人天橋對面獨立正門）",
          sc: "澳门百老汇酒店（银河行人天桥对面独立正门）",
          en: "Broadway Macau",
          bookToEn: "Broadway Macau, Cotai",
          bookToZh: "澳門百老匯酒店",
          addr: "Avenida Marginal Flor de Lotus, Cotai, Macau · Linked to Galaxy Macau by air-conditioned footbridge",
          noteEn: "Separate roadside drop-off outside the main Galaxy complex; specify Broadway Hotel porch.",
          noteZh: "位於銀河園區外天橋對面，請直接寫明「百老匯酒店正門」。"
        }
      ]
    },
    {
      id: "macau_piers",
      risk: "high",
      titleEn: "Outer Harbour Ferry Terminal vs Taipa Ferry Terminal",
      titleZh: "澳門外港客運碼頭 vs 澳門氹仔客運碼頭",
      aliases: "outer harbour taipa ferry terminal pac on macau pier turbojet cotai water jet 外港碼頭 外港码头 氹仔碼頭 氹仔码头 北安",
      riskEn: "[Simulated Composite] Wrong Macau ferry pier = wrong island across the bridge (~15–25m detour). Always check whether your sailing docks at Outer Harbour (Peninsula) or Taipa (Pac On).",
      riskZh: "[模擬情境] 澳門有兩個客運碼頭分處半島與氹仔（跨橋車程約差 15–25 分鐘），接船或坐船前務必核對船票上的碼頭名稱。",
      bookFromEn: "Hong Kong International Airport",
      bookFromZh: "香港國際機場",
      variants: [
        {
          id: "outer_harbour",
          labelEn: "Outer Harbour Ferry Terminal (Peninsula)",
          labelZh: "澳門外港客運碼頭（半島）",
          zoneEn: "Macau Peninsula · Largo do Terminal Maritimo",
          zoneZh: "澳門半島 · 海港前地",
          tc: "澳門外港客運碼頭（澳門半島・舊碼頭）",
          sc: "澳门外港客运码头（澳门半岛・旧码头）",
          en: "Outer Harbour Ferry Terminal, Macau",
          bookToEn: "Outer Harbour Ferry Terminal, Macau",
          bookToZh: "澳門外港客運碼頭",
          addr: "Largo do Terminal Maritimo, Macau Peninsula · Closest to Grand Lisboa, Wynn Macau, Sands Macao",
          noteEn: "Older Peninsula pier; TurboJET primarily docks here (check your sailing).",
          noteZh: "半島舊碼頭，近新葡京、永利澳門與澳門金沙。"
        },
        {
          id: "taipa_pier",
          labelEn: "Taipa Ferry Terminal (Pac On / Cotai)",
          labelZh: "澳門氹仔客運碼頭（北安／近路氹）",
          zoneEn: "Taipa · Pac On (beside Macau Airport)",
          zoneZh: "氹仔北安 · 毗鄰澳門國際機場",
          tc: "澳門氹仔客運碼頭（氹仔北安・近澳門機場及路氹酒店）",
          sc: "澳门氹仔客运码头（氹仔北安・近澳门机场及路氹酒店）",
          en: "Taipa Ferry Terminal, Macau",
          bookToEn: "Taipa Ferry Terminal, Macau",
          bookToZh: "澳門氹仔客運碼頭",
          addr: "Estrada de Pac On, Taipa, Macau · Closest to Cotai resorts & Macau International Airport (MFM)",
          noteEn: "Cotai Water Jet & select TurboJET sailings dock here; ~10m to Cotai Strip.",
          noteZh: "金光飛航及部分噴射飛航停靠此處，往路氹酒店約 10 分鐘。"
        }
      ]
    },
    {
      id: "mo_brand",
      risk: "high",
      titleEn: "Mandarin Oriental: Hong Kong, Landmark & Macau",
      titleZh: "文華東方：香港中環旗艦 vs 置地文華東方 vs 澳門",
      aliases: "mandarin oriental landmark mo central one central 5 connaught 15 queen 945 文華東方 文华东方 置地 壹號廣場",
      riskEn: "Three distinct Mandarin Oriental hotels across Central (HK) and Macau Peninsula! Two sit blocks apart on different Central one-way streets, and the third is in Macau.",
      riskZh: "香港中環就有兩間獨立文華東方（單行道車道不同），澳門半島還有一間同名酒店，下單前必須核對全稱。",
      bookFromEn: "Hong Kong International Airport",
      bookFromZh: "香港國際機場",
      variants: [
        {
          id: "mo_hk",
          labelEn: "Mandarin Oriental, Hong Kong (Connaught Rd)",
          labelZh: "香港文華東方酒店（中環干諾道中）",
          zoneEn: "Central · 5 Connaught Road Central",
          zoneZh: "香港島 · 中環干諾道中5號",
          tc: "香港文華東方酒店（中環干諾道中5號・近皇后像廣場）",
          sc: "香港文华东方酒店（中环干诺道中5号・近皇后像广场）",
          en: "Mandarin Oriental, Hong Kong",
          bookToEn: "Mandarin Oriental, Hong Kong",
          bookToZh: "香港文華東方酒店",
          addr: "5 Connaught Road Central, Hong Kong",
          noteEn: "Historic HK Island flagship next to Statue Square / Central MTR.",
          noteZh: "香港島中環歷史旗艦，鄰近皇后像廣場與港鐵中環站。"
        },
        {
          id: "landmark_mo",
          labelEn: "The Landmark Mandarin Oriental (Queen's Rd)",
          labelZh: "香港置地文華東方酒店（中環皇后大道中）",
          zoneEn: "Central · 15 Queen's Road Central",
          zoneZh: "香港島 · 中環皇后大道中15號",
          tc: "香港置地文華東方酒店（中環皇后大道中15號 置地廣場）",
          sc: "香港置地文华东方酒店（中环皇后大道中15号 置地广场）",
          en: "The Landmark Mandarin Oriental, Hong Kong",
          bookToEn: "The Landmark Mandarin Oriental, Central, Hong Kong",
          bookToZh: "香港置地文華東方酒店",
          addr: "15 Queen's Road Central, The Landmark, Hong Kong",
          noteEn: "Separate boutique hotel inside Landmark Atrium with its own driveway.",
          noteZh: "位於置地廣場內的獨立酒店，上下車入口與干諾道中旗艦分開。"
        },
        {
          id: "mo_mo",
          labelEn: "Mandarin Oriental, Macau (Peninsula)",
          labelZh: "澳門文華東方酒店（半島）",
          zoneEn: "Macau Peninsula · One Central",
          zoneZh: "澳門半島 · 壹號廣場",
          tc: "澳門文華東方酒店（半島・孫逸仙大馬路945號 壹號廣場）",
          sc: "澳门文华东方酒店（半岛・孙逸仙大马路945号 壹号广场）",
          en: "Mandarin Oriental, Macau",
          bookToEn: "Mandarin Oriental, Macau",
          bookToZh: "澳門文華東方酒店",
          addr: "n.945, Avenida Dr. Sun Yat Sen, Macau",
          noteEn: "On the Peninsula waterfront beside MGM Macau (not Cotai).",
          noteZh: "位於半島海旁壹號廣場，鄰近澳門美高梅。"
        }
      ]
    },
    {
      id: "st_regis",
      risk: "high",
      titleEn: "The St. Regis: Hong Kong vs Macao",
      titleZh: "瑞吉酒店：香港 vs 澳門",
      aliases: "st regis st. regis wan chai londoner cotai harbour drive 瑞吉 灣仔 湾仔 倫敦人",
      riskEn: "Cross-SAR sister hotels! One is in Wan Chai (Hong Kong Island); the other sits inside The Londoner complex (Cotai, Macau).",
      riskZh: "港澳各有瑞吉！香港在灣仔，澳門在路氹倫敦人綜合體內。",
      bookFromEn: "Hong Kong International Airport",
      bookFromZh: "香港國際機場",
      variants: [
        {
          id: "sr_hk",
          labelEn: "The St. Regis Hong Kong",
          labelZh: "香港瑞吉酒店（灣仔）",
          zoneEn: "Wan Chai · Hong Kong Island",
          zoneZh: "香港島 · 灣仔",
          tc: "香港瑞吉酒店（灣仔港灣徑1號）",
          sc: "香港瑞吉酒店（湾仔港湾径1号）",
          en: "The St. Regis Hong Kong",
          bookToEn: "The St. Regis Hong Kong",
          bookToZh: "香港瑞吉酒店",
          addr: "1 Harbour Drive, Wan Chai, Hong Kong",
          noteEn: "Near HKCEC / Wan Chai Harbourfront.",
          noteZh: "鄰近灣仔會展中心。"
        },
        {
          id: "sr_mo",
          labelEn: "The St. Regis Macao",
          labelZh: "澳門瑞吉酒店（路氹倫敦人）",
          zoneEn: "Cotai · inside The Londoner Macao",
          zoneZh: "澳門路氹 · 倫敦人綜合體內",
          tc: "澳門瑞吉酒店（路氹・倫敦人綜合體內）",
          sc: "澳门瑞吉酒店（路氹・伦敦人综合体内）",
          en: "The St. Regis Macao",
          bookToEn: "The St. Regis Macao",
          bookToZh: "澳門瑞吉酒店",
          addr: "Inside The Londoner Macao, Cotai Strip — state St. Regis lobby on booking",
          noteEn: "Separate valet porch from Londoner Hotel & Conrad.",
          noteZh: "雖在倫敦人內，但上下車正門獨立，請指名瑞吉大堂。"
        }
      ]
    },
    {
      id: "shangrila",
      risk: "high",
      titleEn: "Island Shangri-La vs Kowloon Shangri-La",
      titleZh: "港島香格里拉 vs 九龍香格里拉",
      aliases: "shangri-la shangrila island kowloon admiralty pacific place mody tst east 香格里拉 港島 九龍 金鐘 尖東",
      riskEn: "Opposite sides of Victoria Harbour! Saying only \"Shangri-La\" risks crossing the harbour tunnel to the wrong hotel (~20–35m detour in rush hour).",
      riskZh: "兩間香格里拉分處維港兩岸（過海隧道塞車時一去一回可差 20–35 分鐘），務必寫明「港島金鐘」或「九龍尖東」。",
      bookFromEn: "Hong Kong International Airport",
      bookFromZh: "香港國際機場",
      variants: [
        {
          id: "island_shangrila",
          labelEn: "Island Shangri-La (Admiralty, HK Island)",
          labelZh: "港島香格里拉（港島金鐘太古廣場）",
          zoneEn: "HK Island · Pacific Place, Admiralty",
          zoneZh: "香港島 · 金鐘太古廣場法院道",
          tc: "港島香格里拉大酒店（金鐘法院道 太古廣場）",
          sc: "港岛香格里拉大酒店（金钟法院道 太古广场）",
          en: "Island Shangri-La, Hong Kong",
          bookToEn: "Island Shangri-La, Hong Kong",
          bookToZh: "香港港島香格里拉酒店",
          addr: "Pacific Place, Supreme Court Road, Admiralty, Hong Kong",
          noteEn: "Hong Kong Island side; connected to Pacific Place & Admiralty MTR.",
          noteZh: "港島金鐘太古廣場直連，勿與九龍尖東分店混淆。"
        },
        {
          id: "kowloon_shangrila",
          labelEn: "Kowloon Shangri-La (TST East, Kowloon)",
          labelZh: "九龍香格里拉（九龍尖東麼地道）",
          zoneEn: "Kowloon · 64 Mody Road, TST East",
          zoneZh: "九龍尖沙咀東 · 麼地道64號",
          tc: "九龍香格里拉大酒店（九龍尖東麼地道64號）",
          sc: "九龙香格里拉大酒店（九龙尖东么地道64号）",
          en: "Kowloon Shangri-La, Hong Kong",
          bookToEn: "Kowloon Shangri-La, Hong Kong",
          bookToZh: "香港九龍香格里拉酒店",
          addr: "64 Mody Road, Tsim Sha Tsui East, Kowloon, Hong Kong",
          noteEn: "Kowloon harbourfront side near East Tsim Sha Tsui MTR.",
          noteZh: "九龍尖沙咀東海傍，與港島金鐘分店隔海相望。"
        }
      ]
    },
    {
      id: "salisbury18",
      risk: "med",
      titleEn: "18 Salisbury Road Trap (Regent / Rosewood / K11 ARTUS)",
      titleZh: "梳士巴利道 18 號陷阱（麗晶／瑰麗／K11 ARTUS）",
      aliases: "18 salisbury road regent intercontinental rosewood k11 artus musea victoria dockside tst 麗晶 丽晶 洲際 瑰麗 梳士巴利道",
      riskEn: "Three luxury properties share \"18 Salisbury Road, TST\"! Regent HK is also still called \"InterContinental\" by older blogs.",
      riskZh: "三間頂級物業共用「梳士巴利道 18 號」門牌！舊文章亦仍稱香港麗晶為「洲際酒店」。",
      bookFromEn: "Hong Kong International Airport",
      bookFromZh: "香港國際機場",
      variants: [
        {
          id: "regent_hk",
          labelEn: "Regent Hong Kong (ex-InterContinental)",
          labelZh: "香港麗晶酒店（原洲際）",
          zoneEn: "TST Waterfront · 18 Salisbury Rd",
          zoneZh: "尖沙咀海旁 · 梳士巴利道18號",
          tc: "香港麗晶酒店（原洲際酒店・梳士巴利道18號，海旁正門）",
          sc: "香港丽晶酒店（原洲际酒店・梳士巴利道18号，海旁正门）",
          en: "Regent Hong Kong",
          bookToEn: "Regent Hong Kong",
          bookToZh: "香港麗晶酒店",
          addr: "18 Salisbury Road, Kowloon, Hong Kong · Tel: +852 2721 1211",
          noteEn: "Rebranded from InterContinental; distinct driveway from Rosewood.",
          noteZh: "已由洲際改名麗晶；車道入口與瑰麗不同。"
        },
        {
          id: "rosewood_hk",
          labelEn: "Rosewood Hong Kong",
          labelZh: "香港瑰麗酒店（維港文化匯）",
          zoneEn: "Victoria Dockside · 18 Salisbury Rd",
          zoneZh: "維港文化匯 · 梳士巴利道18號",
          tc: "香港瑰麗酒店（Victoria Dockside・梳士巴利道18號 瑰麗正門）",
          sc: "香港瑰丽酒店（Victoria Dockside・梳士巴利道18号 瑰丽正门）",
          en: "Rosewood Hong Kong",
          bookToEn: "Rosewood Hong Kong",
          bookToZh: "香港瑰麗酒店",
          addr: "Victoria Dockside, 18 Salisbury Road, Tsim Sha Tsui · Tel: +852 3891 8888",
          noteEn: "Use Rosewood main motorcourt — NOT K11 MUSEA mall bay.",
          noteZh: "請走瑰麗車道入口，勿停 K11 MUSEA 商場落客區。"
        },
        {
          id: "k11_artus",
          labelEn: "K11 ARTUS (serviced residences)",
          labelZh: "K11 ARTUS 寓館",
          zoneEn: "Victoria Dockside · 18 Salisbury Rd",
          zoneZh: "維港文化匯 · 梳士巴利道18號",
          tc: "K11 ARTUS 寓館（Victoria Dockside・梳士巴利道18號 寓館入口）",
          sc: "K11 ARTUS 寓馆（Victoria Dockside・梳士巴利道18号 寓馆入口）",
          en: "K11 ARTUS",
          bookToEn: "K11 ARTUS, Tsim Sha Tsui",
          bookToZh: "K11 ARTUS 寓館",
          addr: "Victoria Dockside, 18 Salisbury Road, Tsim Sha Tsui · Tel: +852 2107 3388",
          noteEn: "Residential tower entrance; separate from Rosewood lobby.",
          noteZh: "服務式住宅專屬大堂，與瑰麗酒店大堂分開。"
        }
      ]
    },
    {
      id: "kai_tak",
      risk: "high",
      titleEn: "Kai Tak Sports Park vs Kai Tak Cruise Terminal",
      titleZh: "啟德體育園 vs 啟德郵輪碼頭",
      aliases: "kai tak stadium sports park arena cruise terminal shing kai shing fung 啟德 启德 體育園 體育館 主場館 郵輪碼頭",
      riskEn: "[Simulated Composite] Same district name, completely different road legs! Sports Park sits inland beside MTR; Cruise Terminal sits at the old runway tip (~15–25m detour on event days).",
      riskZh: "[模擬情境] 同叫「啟德」，但一個近港鐵內陸、一個在舊跑道最末端（活動散場或繁忙時段可差 15–25 分鐘）。",
      bookFromEn: "Hong Kong International Airport",
      bookFromZh: "香港國際機場",
      variants: [
        {
          id: "kt_sports",
          labelEn: "Kai Tak Sports Park / Stadium",
          labelZh: "啟德體育園／主場館",
          zoneEn: "Inland · near MTR Kai Tak / Sung Wong Toi",
          zoneZh: "內陸 · 近港鐵啟德／宋皇臺站",
          tc: "啟德體育園／啟德主場館（近港鐵啟德站／宋皇臺站）",
          sc: "启德体育园／启德主场馆（近港铁启德站／宋皇台站）",
          en: "Kai Tak Sports Park",
          bookToEn: "Kai Tak Sports Park, Hong Kong",
          bookToZh: "香港啟德體育園",
          addr: "38–39 Shing Kai Road, Kai Tak",
          noteEn: "For concerts and matches; check road-closure zones on event nights.",
          noteZh: "演唱會與賽事場館；大型活動日留意臨時封路。"
        },
        {
          id: "kt_cruise",
          labelEn: "Kai Tak Cruise Terminal",
          labelZh: "啟德郵輪碼頭（跑道末端）",
          zoneEn: "Old Runway Tip · Immigration Control Point",
          zoneZh: "舊跑道末端 · 出入境管制站",
          tc: "啟德郵輪碼頭（舊跑道末端・承豐道33號）",
          sc: "启德邮轮码头（旧跑道末端・承丰道33号）",
          en: "Kai Tak Cruise Terminal",
          bookToEn: "Kai Tak Cruise Terminal, Hong Kong",
          bookToZh: "香港啟德郵輪碼頭",
          addr: "33 Shing Fung Road, Kai Tak (HK Immigration control point)",
          noteEn: "No direct MTR station at the terminal; allow extra time on embarkation days.",
          noteZh: "碼頭無港鐵直達；登船日請預留較長行車時間。"
        }
      ]
    },
    {
      id: "ferry_hzmb",
      risk: "high",
      titleEn: "Wrong Pier / Port: Sheung Wan vs China Ferry vs HZMB",
      titleZh: "搞錯碼頭／口岸：上環 vs 中港城 vs 港珠澳大橋",
      aliases: "china ferry terminal cft mft sheung wan shun tak 200 connaught 33 canton hzmb bridge 上環 信德 中港城 港珠澳大橋 碼頭",
      riskEn: "Regular TurboJET / Cotai Water Jet HK–Macau sailings run from Sheung Wan (Shun Tak Centre), NOT China Ferry Terminal (which serves Mainland Guangdong ports and currently has no regular Macau ferry sailings).",
      riskZh: "常規噴射飛航／金光飛航港澳航線由港島上環信德中心開出；尖沙咀中港城現時主營往返內地廣東口岸航線，暫無常規港澳渡輪班次！",
      bookFromEn: "Tsim Sha Tsui, Hong Kong",
      bookFromZh: "香港尖沙咀",
      variants: [
        {
          id: "mft_sw",
          labelEn: "HK–Macau Ferry Terminal (Sheung Wan)",
          labelZh: "港澳碼頭（上環信德中心）",
          zoneEn: "HK Island · 3/F Shun Tak Centre",
          zoneZh: "香港島 · 上環信德中心三樓",
          tc: "港澳碼頭（上環干諾道中200號 信德中心3樓）",
          sc: "港澳码头（上环干诺道中200号 信德中心3楼）",
          en: "Hong Kong–Macau Ferry Terminal",
          bookToEn: "Shun Tak Centre, Sheung Wan, Hong Kong",
          bookToZh: "香港上環信德中心港澳碼頭",
          addr: "3/F Shun Tak Centre, 200 Connaught Road Central, Sheung Wan",
          noteEn: "Main downtown terminal for TurboJET & Cotai Water Jet to Macau.",
          noteZh: "常規港澳渡輪市區登船點（建議提早 30 分鐘報到）。"
        },
        {
          id: "cft_tst",
          labelEn: "China Ferry Terminal (TST)",
          labelZh: "中港城／中國客運碼頭（尖沙咀）",
          zoneEn: "Kowloon · 33 Canton Road",
          zoneZh: "九龍尖沙咀 · 廣東道33號",
          tc: "中國客運碼頭／中港城（尖沙咀廣東道33號，非往澳門常規船）",
          sc: "中国客运码头／中港城（尖沙咀广东道33号，非往澳门常规船）",
          en: "China Ferry Terminal, Tsim Sha Tsui",
          bookToEn: "China Ferry Terminal, Tsim Sha Tsui",
          bookToZh: "香港中港城中國客運碼頭",
          addr: "China Hong Kong City, 33 Canton Road, Tsim Sha Tsui",
          noteEn: "Serves Mainland Guangdong ports; currently has NO regular HK–Macau ferry sailings. Check your ticket terminal before departing.",
          noteZh: "主營香港往返內地廣東口岸航線，現時暫無常規港澳渡輪，前往前務必核對船票碼頭。"
        },
        {
          id: "hzmb_hkp",
          labelEn: "HZMB Hong Kong Port (Bridge)",
          labelZh: "港珠澳大橋香港口岸",
          zoneEn: "Lantau · beside HKIA",
          zoneZh: "大嶼山 · 鄰近香港機場",
          tc: "港珠澳大橋香港口岸（金巴上車點，非市區碼頭）",
          sc: "港珠澳大桥香港口岸（金巴上车点，非市区码头）",
          en: "HZMB Hong Kong Port",
          bookToEn: "HZMB Hong Kong Port",
          bookToZh: "港珠澳大橋香港口岸",
          addr: "HZMB Hong Kong Port — 24h Golden Bus (HK$65 day / HK$70 night); DSAT 101/102/103 on Macau side",
          noteEn: "Use ONLY if crossing by bridge bus/coach or bridge-port transfer — NOT ferry tickets.",
          noteZh: "僅適用於經港珠澳大橋過關；持有渡輪票者切勿到此。"
        }
      ]
    },
    {
      id: "hkia_t1_t2",
      risk: "med",
      titleEn: "HKIA Terminal 1 (Arrivals) vs Terminal 2 (L3 Coach / SkyLimo)",
      titleZh: "香港機場 T1（接機大堂）vs T2（L3 旅遊車大堂）",
      aliases: "hkia hkg terminal 1 terminal 2 t1 t2 skylimo coach hall l3 level 3 27-34 01-16 機場 客運大樓",
      riskEn: "Check both your airline terminal AND your pickup hall: SkyLimo cross-border ticketing sits at Counters 01–16 and boarding Bays 27–34 on Level 3, Terminal 2.",
      riskZh: "既要看航空公司用 T1 還是 T2，也要分清接送點：SkyLimo 跨境售票位於 T2 L3 層 01–16 號櫃位及 27–34 號上客區。",
      bookFromEn: "Hong Kong International Airport",
      bookFromZh: "香港國際機場",
      variants: [
        {
          id: "hkia_t1",
          labelEn: "Terminal 1 (Arrivals Hall A / B)",
          labelZh: "一號客運大樓（接機大堂 A／B）",
          zoneEn: "HKIA Main Arrivals",
          zoneZh: "香港機場主接機大堂",
          tc: "香港機場 T1 一號客運大樓（請再註明 A 或 B 區）",
          sc: "香港机场 T1 一号客运大楼（请再注明 A 或 B 区）",
          en: "Hong Kong International Airport Terminal 1",
          bookToEn: "Macau",
          bookToZh: "澳門",
          addr: "Confirm Hall A or Hall B on your flight arrival screen before meeting a driver",
          noteEn: "Standard private-car arrivals pickup area after baggage claim.",
          noteZh: "領取行李後請按航班顯示屏核對 A 或 B 出口。"
        },
        {
          id: "hkia_t2",
          labelEn: "Terminal 2 (L3 Coach Hall / SkyLimo)",
          labelZh: "二號客運大樓（L3 旅遊車大堂）",
          zoneEn: "HKIA T2 · Level 3",
          zoneZh: "香港機場 T2 · 三樓 L3",
          tc: "香港機場 T2 二號客運大樓 L3（跨境旅遊車／SkyLimo 01–16 櫃位、27–34 號位）",
          sc: "香港机场 T2 二号客运大楼 L3（跨境旅游车／SkyLimo 01–16 柜位、27–34 号位）",
          en: "Hong Kong International Airport Terminal 2",
          bookToEn: "Macau",
          bookToZh: "澳門",
          addr: "Mainland/Macao Transport & Travel Services Centre, Level 3 (L3), Terminal 2 (Counters 01–16, Bays 27–34)",
          noteEn: "Also check your airline app for any T2 departure check-in relocation.",
          noteZh: "出發旅客亦請向航空公司確認最新登機櫃位位於 T1 或 T2。"
        }
      ]
    }
  ];

  var PRESETS = [
    { id: "p_galaxy", groupId: "galaxy", variantId: "gal_diamond", en: "Galaxy Diamond/Crystal", zh: "銀河 9 酒店雙大堂" },
    { id: "p_londoner", groupId: "sands_londoner", variantId: "londoner_macao", en: "Sands vs Londoner", zh: "金沙 vs 倫敦人" },
    { id: "p_wynn", groupId: "wynn", variantId: "wynn_palace", en: "Wynn Macau vs Palace", zh: "永利 vs 永利皇宮" },
    { id: "p_mgm", groupId: "mgm", variantId: "mgm_cotai", en: "MGM Macau vs Cotai", zh: "美高梅 vs 美獅" },
    { id: "p_lisboa", groupId: "lisboa", variantId: "glp_cotai", en: "Lisboa 3-way", zh: "葡京／新葡京／上葡京" },
    { id: "p_macau_piers", groupId: "macau_piers", variantId: "outer_harbour", en: "Outer Harbour vs Taipa", zh: "外港 vs 氹仔碼頭" },
    { id: "p_ferry", groupId: "ferry_hzmb", variantId: "mft_sw", en: "Sheung Wan vs CFT", zh: "上環 vs 中港城" },
    { id: "p_kaitak", groupId: "kai_tak", variantId: "kt_sports", en: "Kai Tak 2 venues", zh: "啟德體育園 vs 郵輪" }
  ];

  function resolveDefaultGroup(attr) {
    var raw = String(attr || "").trim().toLowerCase();
    if (raw === "londoner" || raw === "sands_londoner") return { groupId: "sands_londoner", variantId: "londoner_macao" };
    if (raw === "galaxy") return { groupId: "galaxy", variantId: "gal_diamond" };
    for (var i = 0; i < GROUPS.length; i++) {
      if (GROUPS[i].id === raw) return { groupId: GROUPS[i].id, variantId: GROUPS[i].variants[0].id };
    }
    return { groupId: "wynn", variantId: "wynn_palace" };
  }

  function mount() {
    var host = D.getElementById(ROOT_ID);
    if (!host || !S) return;

    var locale = S.detectLocale(host);
    var def = resolveDefaultGroup(host.getAttribute("data-default-group"));
    var state = {
      search: "",
      groupId: def.groupId,
      variantId: def.variantId,
      saveOptIn: false,
      saveFailed: false
    };
    var hasInteracted = false;

    var saved = S.safeLoad(STORAGE_KEY);
    if (saved && saved.groupId) {
      state.saveOptIn = true;
      state.groupId = saved.groupId;
      state.variantId = saved.variantId || def.variantId;
    }

    function t(enStr, zhHkStr) { return S.tx(locale, enStr, zhHkStr); }

    function getGroup(id) {
      return GROUPS.filter(function (g) { return g.id === id; })[0] || GROUPS[0];
    }

    function getVariant(g, vid) {
      return g.variants.filter(function (v) { return v.id === vid; })[0] || g.variants[0];
    }

    function persist() {
      if (!state.saveOptIn) return;
      var ok = S.safeSave(STORAGE_KEY, { groupId: state.groupId, variantId: state.variantId });
      state.saveFailed = !ok;
      renderSaveStatus("");
    }

    function renderSaveStatus(msg) {
      var el = D.getElementById("mlt-k08-save-msg");
      if (!el) return;
      if (state.saveFailed) {
        el.className = "mlt-notice is-warn";
        el.textContent = t("Local saving is unavailable in this browser (storage blocked or full). This lookup still works for the current session; nothing was saved.", "瀏覽器無法寫入本機儲存空間（已滿或被封鎖）。本頁查詢功能照常運作，未寫入任何資料。");
      } else if (msg) {
        el.className = "mlt-notice is-ok";
        el.textContent = msg;
      } else {
        el.className = "mlt-notice mlt-hidden";
        el.textContent = "";
      }
    }

    function filteredGroups() {
      var q = String(state.search || "").trim().toLowerCase();
      if (!q) return GROUPS;
      return GROUPS.filter(function (g) {
        var hay = [g.titleEn, g.titleZh, g.aliases].concat(g.variants.map(function (v) {
          return v.labelEn + " " + v.labelZh + " " + v.tc + " " + v.sc + " " + v.addr;
        })).join(" ").toLowerCase();
        return hay.indexOf(q) !== -1;
      });
    }

    function riskLabel(risk) {
      if (risk === "high") return t("HIGH RISK", "高混亂風險");
      if (risk === "med") return t("MEDIUM", "中度風險");
      return t("LOW · WALK", "低風險·步行");
    }

    function renderList() {
      var listEl = D.getElementById("mlt-k08-list");
      var noRes = D.getElementById("mlt-k08-nores");
      var matches = filteredGroups();
      if (!matches.length) {
        listEl.innerHTML = "";
        noRes.classList.remove("mlt-hidden");
        return;
      }
      noRes.classList.add("mlt-hidden");
      listEl.innerHTML = matches.map(function (g) {
        var subs = g.variants.map(function (v) { return t(v.labelEn, v.labelZh); }).join(" · ");
        return '<button type="button" class="mlt-k08-item' + (g.id === state.groupId ? " is-active" : "") + '" data-k08-group="' + g.id + '">' +
          '<div class="mlt-k08-item-head"><span>' + S.esc(t(g.titleEn, g.titleZh)) + '</span><span class="mlt-k08-risk is-' + g.risk + '">' + S.esc(riskLabel(g.risk)) + '</span></div>' +
          '<div class="mlt-k08-item-sub">' + S.esc(subs) + '</div>' +
        '</button>';
      }).join("");
      var btns = listEl.querySelectorAll("[data-k08-group]");
      for (var i = 0; i < btns.length; i++) {
        btns[i].addEventListener("click", function () {
          hasInteracted = true;
          var gid = this.getAttribute("data-k08-group");
          var grp = getGroup(gid);
          state.groupId = grp.id;
          state.variantId = grp.variants[0].id;
          persist();
          renderDetails();
          S.emit(TOOL_ID, "ml_tool_interact", { action: "select_group", group_id: state.groupId, variant_id: state.variantId });
        });
      }
    }

    function renderDetails() {
      var g = getGroup(state.groupId);
      var v = getVariant(g, state.variantId);
      state.groupId = g.id;
      state.variantId = v.id;

      // Update presets active state
      var pBtns = host.querySelectorAll("[data-k08-preset]");
      for (var pi = 0; pi < pBtns.length; pi++) {
        pBtns[pi].classList.toggle("is-active", pBtns[pi].getAttribute("data-k08-g") === g.id);
      }

      renderList();

      // Variants
      var vg = D.getElementById("mlt-k08-variants");
      vg.innerHTML = g.variants.map(function (item) {
        return '<button type="button" class="mlt-k08-var' + (item.id === v.id ? " is-active" : "") + '" data-k08-var="' + item.id + '">' +
          '<span class="mlt-k08-var-name">' + S.esc(t(item.labelEn, item.labelZh)) + '</span>' +
          '<span class="mlt-k08-var-sub">' + S.esc(t(item.zoneEn, item.zoneZh)) + '</span>' +
        '</button>';
      }).join("");
      var vBtns = vg.querySelectorAll("[data-k08-var]");
      for (var vi = 0; vi < vBtns.length; vi++) {
        vBtns[vi].addEventListener("click", function () {
          hasInteracted = true;
          state.variantId = this.getAttribute("data-k08-var");
          persist();
          renderDetails();
          S.emit(TOOL_ID, "ml_tool_interact", { action: "select_variant", group_id: state.groupId, variant_id: state.variantId });
        });
      }

      // Driver Card (always shows all 3 scripts EN / 繁中 / 简中 for driver readability!)
      D.getElementById("mlt-k08-tc").textContent = v.tc;
      D.getElementById("mlt-k08-sc").textContent = v.sc;
      D.getElementById("mlt-k08-en").textContent = v.en;
      D.getElementById("mlt-k08-cue").textContent = v.addr;
      D.getElementById("mlt-k08-note").textContent = t(v.noteEn, v.noteZh);

      var rb = D.getElementById("mlt-k08-risk");
      rb.className = "mlt-notice " + (g.risk === "low" ? "is-ok" : (g.risk === "high" ? "is-stop" : "is-warn"));
      rb.textContent = t(g.riskEn, g.riskZh);

      var shareLines = locale === "en"
        ? [
            "[HK-Macau Pin Check Card · K08]",
            "Exact venue: " + v.en,
            "TC (show driver): " + v.tc,
            "SC: " + v.sc,
            "Address / cue: " + v.addr,
            "Mix-up check: " + g.riskEn
          ]
        : [
            t("", "【港澳地點核對卡 · K08】"),
            t("", "目標地點：") + v.tc + " / " + v.en,
            t("", "簡體對照：") + v.sc,
            t("", "地址／提示：") + v.addr,
            t("", "防錯提醒：") + t(g.riskEn, g.riskZh)
          ];
      D.getElementById("mlt-k08-share").value = shareLines.join("\n");

      // Clean /book URL (NO "HKIA", NO parenthetical suffixes, NO walk-only label!)
      var bookFrom = t(g.bookFromEn, g.bookFromZh);
      var bookTo = t(v.bookToEn, v.bookToZh);
      var bookUrl = S.buildBookUrl({ locale: locale, toolId: TOOL_ID, campaign: CAMPAIGN, mode: "transfer", from: bookFrom, to: bookTo, pax: 4 });
      var waTxt = locale === "en"
        ? "[Tool:K08] Pin check | " + v.en + " (" + g.titleEn + ") | Please confirm exact lobby/pin & transfer quote (no PII)"
        : t("", "[Tool:K08] 地點核對｜") + v.tc + "｜" + t("", "請協助確認上車大堂／座標與報價（不含個資）");

      D.getElementById("mlt-k08-cta-note").textContent = g.risk === "low"
        ? t("You do not need a private car for an unambiguous MTR-exit meetup on foot. Keep links below only as backup for luggage, rain, or airport legs.", "輕裝約在單一港鐵出口步行即可，無需訂車；僅在大件行李、雨天或機場段作備案。")
        : t("Compare a live door-to-door quote after confirming your exact building, wing, or terminal above. ", "核對好具體大樓、翼樓或客運大樓後，可直接查點對點實時報價。") + " " + S.rule18Copy(locale);

      var bookEl = D.getElementById("mlt-k08-book");
      var waEl = D.getElementById("mlt-k08-wa");
      bookEl.setAttribute("href", bookUrl);
      waEl.setAttribute("href", S.buildWaUrl(waTxt));
    }

    function buildShell() {
      var pHtml = PRESETS.map(function (p) {
        return '<button type="button" class="mlt-preset-btn' + (state.groupId === p.groupId ? " is-active" : "") + '" data-k08-preset="' + p.id + '" data-k08-g="' + p.groupId + '" data-k08-v="' + p.variantId + '">' + S.esc(t(p.en, p.zh)) + '</button>';
      }).join("");

      host.innerHTML =
        '<div class="mlt-shell">' +
          '<div class="mlt-header">' +
            '<div>' +
              '<div class="mlt-eyebrow">' + S.esc(t("Venue & Bilingual Pin Disambiguator · Tool K08", "港澳易混地標與中英雙語地址核對卡 · K08")) + '</div>' +
              '<h2 class="mlt-title">' + S.esc(t("HK & Macau Look-Alike Venue & Bilingual Pin Disambiguator", "港澳同名／易混酒店、碼頭與大堂雙語核對卡")) + '</h2>' +
              '<p class="mlt-lead">' + S.esc(t("Avoid wrong-peninsula, wrong-pier, and wrong-lobby mix-ups (Galaxy Diamond vs Crystal, Sands vs Londoner, Wynn, MGM, Lisboa, Kai Tak, Sheung Wan vs CFT) with instant EN / 繁中 / 简中 driver cards.", "上車或下單前先分清銀河鑽石／水晶大堂、金沙／倫敦人、永利、美高梅、上葡京、啟德雙場館與上環／中港城碼頭，即出三語司機核對卡。")) + '</p>' +
            '</div>' +
            '<div class="mlt-head-actions mlt-no-print">' +
              '<div class="mlt-lang-switch mlt-hidden" id="mlt-k08-lang"></div>' +
              '<button type="button" class="mlt-btn mlt-btn-sm mlt-btn-quiet" id="mlt-k08-print">' + S.esc(t("Print Driver Card", "列印司機地址卡")) + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="mlt-presets mlt-no-print"><span class="mlt-preset-lbl">' + S.esc(t("Top Mix-Ups:", "高頻混淆：")) + '</span>' + pHtml + '</div>' +
          '<div class="mlt-k08-grid">' +
            '<div class="mlt-card">' +
              '<h3>' + S.esc(t("1. Search Alias, Old Brand, or Venue", "1. 搜尋地標、舊名或別稱")) + '</h3>' +
              '<div class="mlt-field"><label for="mlt-k08-query">' + S.esc(t("Try \"Galaxy\", \"Sheraton\", \"MGM\", \"Lisboa\", \"Salisbury\", \"Kai Tak\", \"T2\"", "可試輸「銀河」「喜來登」「美獅」「上葡京」「麗晶」「啟德」「T2」")) + '</label><input type="search" id="mlt-k08-query" placeholder="' + S.esc(t("Search EN / 繁中 / 简中 / old brand...", "搜尋英文／繁中／简中／舊名稱…")) + '" value="' + S.esc(state.search) + '"></div>' +
              '<div id="mlt-k08-nores" class="mlt-notice is-warn mlt-hidden">' + S.esc(t("No matching venue group found. Clear the search box or send a WhatsApp pin check below.", "找不到相符地標，請清空搜尋或按下方 WhatsApp 人工核對。")) + '</div>' +
              '<div class="mlt-k08-list" id="mlt-k08-list"></div>' +
              '<div class="mlt-storage-bar mlt-no-print">' +
                '<label><input type="checkbox" id="mlt-k08-save"' + (state.saveOptIn ? " checked" : "") + '><span>' + S.esc(t("Remember last venue on this device (off by default)", "在本裝置記住上次地點（預設關閉）")) + '</span></label>' +
                '<button type="button" class="mlt-btn mlt-btn-sm mlt-btn-quiet" id="mlt-k08-clear">' + S.esc(t("Clear saved", "清除紀錄")) + '</button>' +
              '</div>' +
              '<div id="mlt-k08-save-msg" class="mlt-notice mlt-hidden" role="alert"></div>' +
            '</div>' +
            '<div>' +
              '<div class="mlt-card">' +
                '<h3>' + S.esc(t("2. Pick the Exact Building / Wing", "2. 選擇具體大樓／大堂／客運大樓")) + '</h3>' +
                '<div class="mlt-k08-variants" id="mlt-k08-variants"></div>' +
                '<div class="mlt-k08-driver-card">' +
                  '<div class="mlt-k08-card-lbl">' + S.esc(t("SHOW TO DRIVER (EN / 繁中 / 简中)", "直接出示給司機核對（繁中 / 简中 / EN）")) + '</div>' +
                  '<div class="mlt-k08-tc" id="mlt-k08-tc"></div>' +
                  '<div class="mlt-k08-sc" id="mlt-k08-sc"></div>' +
                  '<div class="mlt-k08-en" id="mlt-k08-en"></div>' +
                  '<div class="mlt-k08-meta" id="mlt-k08-cue"></div>' +
                  '<div class="mlt-k08-meta" id="mlt-k08-note" style="color:var(--mlt-muted);"></div>' +
                '</div>' +
                '<div id="mlt-k08-risk" class="mlt-notice is-stop" style="margin-top:10px;"></div>' +
              '</div>' +
              '<div class="mlt-card">' +
                '<h3>' + S.esc(t("3. Copy-Paste Confirmation Note (Zero PII)", "3. 一鍵複製給司機或同行群組（不含個資）")) + '</h3>' +
                '<textarea id="mlt-k08-share" class="mlt-share-box" readonly></textarea>' +
                '<div class="mlt-cta-row mlt-no-print"><button type="button" class="mlt-btn mlt-btn-sm mlt-btn-primary" id="mlt-k08-copy">' + S.esc(t("Copy Address Card", "複製地址核對卡")) + '</button><span id="mlt-k08-cstatus" class="mlt-status" style="margin:0;"></span></div>' +
                '<div class="mlt-foot">' + S.esc(t("Reference fares (verify live quote): Urban HK⇄MO " + S.fmtHkd(S.fact("price.hk-city-macau.dynamic.from", 1900)) + "–" + Math.round(S.fact("price.hk-city-macau.dynamic.to", 2900)).toLocaleString("en-US") + " & HKIA⇄MO " + S.fmtHkd(S.fact("price.hk-airport-macau.dynamic.from", 1600)) + "–" + Math.round(S.fact("price.hk-airport-macau.dynamic.to", 2500)).toLocaleString("en-US") + ". Canonical service tiers: Standard Direct, Executive Concierge, First Class. Night 23:00–07:00 HK⇄MO surcharge: " + S.fmtHkd(S.fact("night.surcharge.hk-macau", 0)) + ".", "公開參考價（以實時系統為準）：香港市區⇄澳門 " + S.fmtHkd(S.fact("price.hk-city-macau.dynamic.from", 1900)) + "–" + Math.round(S.fact("price.hk-city-macau.dynamic.to", 2900)).toLocaleString("en-US") + "；香港機場⇄澳門 " + S.fmtHkd(S.fact("price.hk-airport-macau.dynamic.from", 1600)) + "–" + Math.round(S.fact("price.hk-airport-macau.dynamic.to", 2500)).toLocaleString("en-US") + "。三大車型檔位：標準直達（Standard Direct）、商務禮賓（Executive Concierge）、頭等尊享（First Class）。港澳線深夜附加費：" + S.fmtHkd(S.fact("night.surcharge.hk-macau", 0)) + "。")) + '</div>' +
              '</div>' +
              '<div class="mlt-cta-bar mlt-no-print"><div class="mlt-cta-bar-inner">' +
                '<div class="mlt-cta-bar-copy">' +
                  '<div class="mlt-cta-bar-eyebrow">' + S.esc(t("Pin-Verified Transfer Quote", "已核對地點即時報價")) + '</div>' +
                  '<div class="mlt-cta-bar-headline">' + S.esc(t("Need door-to-door cross-border or airport transfer to this exact lobby?", "需要點對點跨境或接機直送這個具體大堂？")) + '</div>' +
                  '<p class="mlt-cta-bar-note" id="mlt-k08-cta-note"></p>' +
                '</div>' +
                '<div class="mlt-cta-bar-actions">' +
                  '<a class="mlt-btn mlt-btn-gold" id="mlt-k08-book" href="#" rel="noopener">' + S.esc(t("Check live " + S.bookLabel(locale) + " fare →", "即時查 " + S.bookLabel(locale) + " 報價 →")) + '</a>' +
                  '<a class="mlt-btn mlt-btn-wa-dark" id="mlt-k08-wa" href="#" rel="noopener">' + S.esc(t("WhatsApp pin check", "WhatsApp 核對地點")) + '</a>' +
                '</div>' +
              '</div></div>' +
            '</div>' +
          '</div>' +
          '<div id="ml-tool-debug-k08" class="mlt-debug mlt-hidden"><strong>Telemetry Debug · K08</strong><pre id="ml-tool-debug-pre-k08">[]</pre></div>' +
        '</div>';

      S.renderLangButtons(D.getElementById("mlt-k08-lang"), locale, function (next) {
        locale = next;
        buildShell();
        renderDetails();
      });

      var pBtns = host.querySelectorAll("[data-k08-preset]");
      for (var i = 0; i < pBtns.length; i++) {
        pBtns[i].addEventListener("click", function () {
          hasInteracted = true;
          state.groupId = this.getAttribute("data-k08-g");
          state.variantId = this.getAttribute("data-k08-v");
          state.search = "";
          D.getElementById("mlt-k08-query").value = "";
          persist();
          renderDetails();
          S.emit(TOOL_ID, "ml_tool_interact", { action: "preset", group_id: state.groupId, variant_id: state.variantId });
        });
      }

      D.getElementById("mlt-k08-query").addEventListener("input", function () {
        hasInteracted = true;
        state.search = this.value || "";
        renderList();
        S.emit(TOOL_ID, "ml_tool_interact", { action: "search", matches: filteredGroups().length });
      });

      D.getElementById("mlt-k08-save").addEventListener("change", function () {
        hasInteracted = true;
        state.saveOptIn = !!this.checked;
        if (state.saveOptIn) {
          persist();
          if (!state.saveFailed) renderSaveStatus(t("Venue saved on this device.", "已於本裝置記住地點。"));
        } else {
          S.safeClear(STORAGE_KEY);
          state.saveFailed = false;
          renderSaveStatus(t("Saved device data cleared.", "已清除本機紀錄。"));
        }
      });

      D.getElementById("mlt-k08-clear").addEventListener("click", function () {
        hasInteracted = true;
        S.safeClear(STORAGE_KEY);
        state.saveOptIn = false;
        state.saveFailed = false;
        D.getElementById("mlt-k08-save").checked = false;
        renderSaveStatus(t("Saved device data cleared.", "已清除本機紀錄。"));
      });

      D.getElementById("mlt-k08-copy").addEventListener("click", function () {
        var ta = D.getElementById("mlt-k08-share");
        S.copyText(ta.value, ta, function (ok) {
          var cs = D.getElementById("mlt-k08-cstatus");
          cs.className = ok ? "mlt-status" : "mlt-status is-warn";
          cs.textContent = ok ? t("Copied!", "已複製！") : t("Clipboard unavailable — select and copy above.", "無法自動複製，請手動選取上方文字。");
        });
      });

      D.getElementById("mlt-k08-print").addEventListener("click", function () {
        if (typeof W.print === "function") W.print();
      });

      D.getElementById("mlt-k08-book").addEventListener("click", function () {
        S.emit(TOOL_ID, "ml_tool_cta_book", { mode: "transfer", group_id: state.groupId, variant_id: state.variantId });
      });
      D.getElementById("mlt-k08-wa").addEventListener("click", function () {
        S.emit(TOOL_ID, "ml_tool_cta_whatsapp", { group_id: state.groupId, variant_id: state.variantId });
      });
    }

    buildShell();
    renderDetails();
  }

  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();
})(window, document);
