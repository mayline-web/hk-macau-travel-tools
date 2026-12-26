# Hong Kong & Macau Travel Tools (Open Source · MIT)

> **Live Demo (GitHub Pages):** https://mayline-web.github.io/hk-macau-travel-tools/  
> **Official Site:** https://mayline.com.hk  
> **Languages:** English · 繁體中文 · 简体中文  
> **Privacy:** 100% client-side, zero tracking scripts, zero cookies, offline-ready.

A collection of **11 honest, zero-private-car-first interactive calculators and bilingual driver pin cards** built by **Mayline Travel Services Limited** (HK Travel Agent Licence 351203, est. 1990) to help travelers compare public transit, ferries, HZMB Golden Bus, metered taxis, luggage storage, and cross-border MPVs across Hong Kong, Macau, and the Greater Bay Area.

香港、澳門及大灣區 **11 款免費、純前端、零追蹤的出行計算器與雙語地標核對卡**（由香港持牌旅行社 Mayline 美佳旅遊開源，MIT 協議）。所有工具堅持「先算公共交通，適合搭船或巴士時直接勸你省錢」，支援 **EN / 繁中 / 简中** 即時切換與離線使用。

---

## Included Tools · 包含工具（11 款）

| # | Tool | What It Solves | 中文簡介 | Standalone Page | Live Route Guide on `mayline.com.hk` |
|---|---|---|---|---|---|
| 1 | **HK–Macau Quick Decision Guide (`L02`)** | Plain-English first-screen check before booking anything | 港澳行程快速決策器（適合公共交通時直接勸省錢） | [Open](tools/hk-macau-decision-guide/index.html) | [Travel Calculators Hub](https://mayline.com.hk/en/hk-macau-travel-tools) |
| 2 | **Midnight Surcharge Calculator (`K10`)** | Exact HK/Macau night windows: Golden Bus 00:00–05:59 vs 23:00–23:59, ferries, taxis & MPVs | 深夜附加費與跨午夜總價對比器 | [Open](tools/midnight-surcharge-calculator/index.html) | [Pricing & Night Rules](https://mayline.com.hk/en/pricing#ml-tool-k10) |
| 3 | **7-Seat MPV Seat & Luggage Configurator (`H03`)** | Legal 6-pax cap, HK child restraint law (<8y & <1.35m), 28"/20" boot limits & multi-car splits | 七座車座位、兒童安全椅與行李箱裝載模擬器 | [Open](tools/mpv-seat-luggage-configurator/index.html) | [Fleet & Luggage Standards](https://mayline.com.hk/en/fleet#ml-tool-h03) |
| 4 | **Flight-Delay & Pickup Buffer Planner (`I08`)** | Recomputes landing-to-curb timing, ferry/rail cutoffs & tier waiting pools | 航班延誤接機緩衝與延誤預案規劃器 | [Open](tools/flight-delay-pickup-planner/index.html) | [HK Airport Transfers](https://mayline.com.hk/en/hong-kong-airport-transfers#ml-tool-i08) |
| 5 | **Red-Eye & Dawn Flight True Cost (`C04`)** | Adds bags, seat fees, missed 00:48 Airport Express / Macau LRT, night taxis & extra hotel nights | 紅眼／清晨機票落地真實總價計算器 | [Open](tools/red-eye-flight-true-cost/index.html) | [Late-Night Pickup Guide](https://mayline.com.hk/en/guides/typhoon-t8-black-rain-late-night-airport-pickup#ml-tool-c04) |
| 6 | **Post-Checkout Luggage vs Backtrack Planner (`M01`)** | Compares hotel storage backtrack, ITCI / Check 'N Fly, day-use room & hourly charter | 退房後行李寄存 vs 折返 vs 包車時間帳規劃器 | [Open](tools/post-checkout-luggage-planner/index.html) | [HK Hourly Chauffeur](https://mayline.com.hk/en/hong-kong-chauffeur-service#ml-tool-m01) |
| 7 | **GBA Airport-Swap Break-Even Calculator (`C05`)** | Tests flying into HKG, MFM, SZX, or ZUH with group size, luggage MPV scaling & passport rules | 大灣區異地機場改飛損益平衡計算器 | [Open](tools/gba-airport-swap-calculator/index.html) | [GBA Multi-Airport Guide](https://mayline.com.hk/en/guides/hkg-szx-can-three-gba-airports-transfer-guide#ml-tool-c05) |
| 8 | **After Momentous: HK Disneyland Sleep & Exit (`B01`)** | Post-fireworks trade-off: HKDL hotel, Tung Chung, HK City, public HZMB or direct Macau MPV | 香港迪士尼煙花散場過夜與過境決策器 | [Open](tools/hk-disneyland-after-fireworks/index.html) | [Disneyland → Macau](https://mayline.com.hk/en/hong-kong-disneyland-to-macau#ml-tool-b01) |
| 9 | **HK → Macau Bag-Lift Counter (`D04`)** | Counts every vertical suitcase lift, X-ray belt, bus step & customs hall rule across 4 routes | 香港→澳門全家抬箱次數與公斤數審計器 | [Open](tools/hk-macau-bag-lift-counter/index.html) | [HK Airport → Macau](https://mayline.com.hk/en/hong-kong-airport-to-macau#ml-tool-d04) |
| 10 | **Ferry Wins vs Golden Bus vs Private Car (`D01`)** | Side-by-side TurboJET, Cotai Water Jet, HZMB Golden Bus & MPV comparator | 港澳／蛇口渡輪 vs 金巴 vs 專車誠實比價器 | [Open](tools/ferry-vs-golden-bus-vs-car/index.html) | [HK ⇄ Macau Car Service](https://mayline.com.hk/en/hong-kong-to-macau-car-service#ml-tool-d01) |
| 11 | **HK & Macau Look-Alike Venue Pin Cards (`K08`)** | Bilingual EN / 繁中 / 简中 driver cards for Galaxy, Londoner, Wynn, MGM, Lisboa, Kai Tak & piers | 港澳易混地標與中英雙語司機地址核對卡 | [Open](tools/look-alike-venue-pin-cards/index.html) | [Hotel & Pier Address Cards](https://mayline.com.hk/en/hk-macau-hotel-pier-address-cards) |

---

## Use Offline or Self-Host

No build step or server required — clone this repository and open `index.html` or any `tools/<slug>/index.html` directly in a browser.

```bash
git clone https://github.com/mayline-web/hk-macau-travel-tools.git
cd hk-macau-travel-tools
open index.html
```

## Verification & Privacy Guarantees

- `window.ML_OSS_MODE = true` disables all analytics / `dataLayer` events completely.
- Zero external CDNs, zero web fonts fetched from third parties, zero tracking pixels.
- Run the automated leak check and JSDOM functional test suite:

```bash
npm test
```

## License

MIT © 2026 [MAYLINE TRAVEL SERVICES LIMITED](https://mayline.com.hk)
