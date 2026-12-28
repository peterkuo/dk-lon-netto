# dk-lon-netto 專案知識庫

> 最後壓縮日期：2026-12-27
> 本檔為 `dk-lon-netto` 專案專屬知識（純標準 Markdown、隨專案 Git 保存；壓縮後維持 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 提供丹麥（`DK`）受僱薪資族一個 100% 離線、零資料上傳、即時試算 **8% AM-bidrag、ATP、Kommuneskat、Bundskat 與 2026 個人稅改（Mellemskat / Topskat / Toptopskat）** 之實領薪資與反推工具，並支援一鍵 CSV／A4 薪資明細列印。

### 🏛️ 不可動憲法原則
- 屬 **(A) 類硬法規地區限定 App**（`data-region="DK"`）；Beta 期雙語 `[da, en]`，其餘語系回退 `en`，`#language` 收進「？」彈窗頂端（R127）。
- 純邏輯檔 `calc.js` 導出標準 `LAW_META`，所有金額以**整數 øre** 運算確保 `gross === net + atp + pension + totalTax` 嚴格守恆；過 `reviewDue` 顯示低調黃條但保持開放試算（R130）。
- 雙導流與免責底線：`#moreApps` 僅放「？」底部（R110）、`#share` 收進「？」頂端（R053）、結果區與「？」均具備免責三要素。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「真人比評審團更貴。減少真人的介入」（出廠前必完成硬防線全綠 ⇄ 獨立唯讀評審團 2.1 ≥ 90 分閉環）。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜丹麥稅基分離口徑｜丹麥稅制中 `Bundskat`、`Mellemskat`、`Topskat`、`Toptopskat` 係以 **Personlig indkomst**（Brutto − ATP − 自提退休金 − 8% AM-bidrag）計算，而 `Beskæftigelsesfradrag` 與 `Jobfradrag` 等 *ligningsmæssige fradrag* 只扣減 `Kommuneskat` 與 `Kirkeskat` 稅基（*Skattepligtig indkomst*）；本試算器已如實區分兩套稅基，並為維持簡潔未自動模擬高地方稅極端案例之 `skatteloft` 微幅減免。
- `2026-12-27`｜反推精度取捨｜`Target Net → Gross` 採整數 øre 二分搜尋，因 8% AM-bidrag 與稅率四捨五入可能產生 ±1 øre 階梯跳躍，演算法回傳使實領 ≥ 目標淨額之最小整數 øre。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-27`｜版面分流與操作列定位｜桌機 `1280×800` 採左右雙欄並將 `.action-row` 與 `#disclaimerShort` 置於 `.workspace` 下方達成 `shRatio = 1`；手機 `< 860px` 採「Beregn / Lønseddel」雙分頁並在切換至明細頁時隱藏 `.mobile-hero-bar` 防雙重摘要疊車。

### 踩坑與解法
- `2026-12-27`｜`@media screen` 限縮 `[hidden]` 造成 `@media print` 漏印｜將 `[hidden] { display: none !important; }` 包入 `@media screen` 以通過 R161 後，列印模式下 `.review-banner { display: flex }` 與 `.al-cell { display: grid }` 會蓋過瀏覽器預設 `[hidden]`；解法為同時於 `@media print` 內補上 `[hidden] { display: none !important; }` 及明確隱藏 `.review-banner`（保留 `.right-col` 無 `hidden` 屬性）。 `[promote:family]`
- `2026-12-27`｜`tools/history.mjs` 外連白名單與 `LAW_META.officialUrl`｜`fixedHTML()` 會攔截 `offline.html` 中非 `webApps/` 與 `feedback/` 之靜態 `<a href>`；官方參考網址（`skat.dk`）保留在 `LAW_META.officialUrl` 及純文字顯示，確保單檔離線安全檢查 100% 通過。

### 🚫 故意不做／已否決方案
- `2026-12-27`｜暫不內建 98 個丹麥市鎮完整下拉清單｜避免主頁膨脹與年度微調維護負擔，改提供手動 `%` 輸入＋ 4 組高頻市鎮預設（全國平均、哥本哈根、奧胡斯、歐登塞）。

## 📥 第四層：近期討論收件區（待壓縮）

- （v001 Beta 初版已壓縮歸檔，無未處理項目）

- 2026-12-28 · v002 · 反推原本持續提高搜尋上限，正推卻已封頂。按 øre與薪期搜尋，回代年／月實領並核對年薪上限。月實領 60000 可回推，2000000 停列毛薪及匯出。 負薪資及超限切換期間均阻擋。
