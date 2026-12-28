# dk-lon-netto 接手紀錄

## 專案定位與地區標記
- **產品名稱**：DK Net Salary & Tax Calc（中文：丹麥 AM-bidrag 與實領薪資 / 丹麥文：DK Nettoløn & Skat）
- **Slug / Repo**：`dk-lon-netto` / `peterkuo/dk-lon-netto`（**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 directory-queue**）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`DK`**（`<html data-region="DK">`，公開清單標記 `data-region="DK"`）。
- **語系政策**：Beta 期產品內文 UI 提供 `da` + `en`（其餘首選語系依規定回退 `en`）；`#language` 依 R127 收折進「？」彈窗頂端，維持頂列單行 `≤ 56px`；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並註明丹麥適用地區（轉正式版摘 `Beta` 前須補齊 18 語 UI 與 `PERSONA-QA.md` 黑盒驗收）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首低調純文字顯示 `v001 · Beta by TaiOne`）。

## 核心功能與雙導流規範
- **丹麥 2025–2026 薪資精算引擎（`calc.js`）**：
  - 全程以整數 øre（`1 kr. = 100 øre`）運算，確保 `gross === net + atp + pension + totalTax` 零尾差守恆。
  - **2026 個人稅改新制（預設）**：`8%` AM-bidrag（於 ATP 與自提退休金後扣除，含未滿 18 歲免 AM 開關）、`ATP`（99 / 66 / 33 / 0 kr./md.）、`Bundskat`（12.01%）、可調式 `Kommuneskat`（預設全國平均 25.05% 與哥本哈根 / 奧胡斯 / 歐登塞快選）、選配 `Kirkeskat`、`Personfradrag`（54,100 kr.）、`Beskæftigelsesfradrag`（12.75%，上限 63,300 kr.）、`Jobfradrag`（4.5% 超出 235,200 kr.，上限 3,100 kr.），以及新制三級距：`Mellemskat`（7.5% > 641,200 kr.）、`Topskat`（7.5% > 777,900 kr.）、`Toptopskat`（5.0% > 2,592,700 kr.）。
  - **2025 舊制對照**：`Personfradrag` 51,600 kr.、`Beskæftigelsesfradrag` 12.3% 上限 55,600 kr.、`Jobfradrag` 4.5% 超出 224,500 kr. 上限 2,900 kr.、單一 `Topskat` 15%（> 611,800 kr.）。
  - **雙向與輸出**：支援「Brutto → Netto」與「Ønsket netto → Brutto（整數 øre 二分反推）」、月／年切換、UTF-8 BOM＋公式防護 CSV 匯出、`@media print` A4 薪資單直印與 4.2 秒可 Undo 之重設提示。
- **法規常數 `LAW_META` 與免責三要素（R130）**：`calc.js` 導出 `LAW_META`（`region: 'DK'`, `taxYear: '2025-2026'`, `effectiveFrom: '2026-01-01'`, `reviewDue: '2027-01-01'`），以 `Date.UTC()` 比對跨年度提示條 `#lawReviewBanner`；結果區下方與「？」彈窗齊備免責三要素。
- **雙導流按鈕（R110 / R053）**：`#moreApps` 僅置於「？」彈窗底部；`#share` 依純個人試算分流置於「？」彈窗頂端。

## 18 語系公開清單一句話簡介草稿（R040）
- **en**: Calculate Danish net take-home pay with 8% AM-bidrag, ATP, Kommuneskat, Bundskat, and 2026 Mellemskat/Topskat tax reform rules offline.
- **zh-TW**: 離線試算丹麥實領薪資與稅額，支援 8% AM-bidrag、ATP、地方稅與 2026 稅改新制級距。
- **zh-CN**: 离线测算丹麦实领工资与税额，支持 8% AM-bidrag、ATP、地方税及 2026 税改新制级距。
- **ja**: デンマークの8% AM-bidrag・ATP・地方税・2026年税制改正（中間/最高税率）対応の手取り給与計算ツール。
- **ko**: 덴마크 8% AM-bidrag, ATP, 지방세 및 2026년 소득세 개편 구간을 반영한 실수령액 오프라인 계산기.
- **es**: Calcula el salario neto en Dinamarca con AM-bidrag del 8%, ATP, impuesto municipal y la reforma fiscal 2026 sin conexión.
- **pt**: Calcule o salário líquido na Dinamarca com AM-bidrag de 8%, ATP, imposto municipal e reforma fiscal de 2026 offline.
- **fr**: Calculez votre salaire net au Danemark avec AM-bidrag 8 %, ATP, impôt communal et réforme fiscale 2026 hors ligne.
- **de**: Berechnet das Netto-Gehalt in Dänemark mit 8 % AM-bidrag, ATP, Kommunalsteuer und der Steuerreform 2026 offline.
- **it**: Calcola lo stipendio netto in Danimarca con AM-bidrag 8%, ATP, imposta comunale e riforma fiscale 2026 offline.
- **ru**: Офлайн-калькулятор чистой зарплаты в Дании с учётом 8% AM-bidrag, ATP, коммунального налога и реформы 2026 года.
- **tr**: Danimarka için %8 AM-bidrag, ATP, belediye vergisi ve 2026 vergi reformuyla net maaşı çevrimdışı hesaplayın.
- **ar**: احسب صافي الراتب في الدنمارك مع خصم 8% AM-bidrag وATP وضريبة البلدية وإصلاح الضرائب 2026 دون إنترنت.
- **hi**: डेनमार्क के लिए 8% AM-bidrag, ATP, स्थानीय कर और 2026 टैक्स सुधार के साथ शुद्ध वेतन की ऑफ़लाइन गणना करें।
- **bn**: ডেনমার্কের ৮% AM-bidrag, ATP, স্থানীয় কর এবং ২০২৬ কর সংস্কারসহ নিট বেতন অফলাইনে হিসাব করুন।
- **id**: Hitung gaji bersih di Denmark dengan AM-bidrag 8%, ATP, pajak daerah, dan reformasi pajak 2026 secara offline.
- **vi**: Tính lương thực lĩnh tại Đan Mạch với 8% AM-bidrag, ATP, thuế địa phương và cải cách thuế 2026 ngoại tuyến.
- **th**: คำนวณเงินเดือนสุทธิในเดนมาร์ก พร้อม AM-bidrag 8%, ATP, ภาษีท้องถิ่น และการปฏิรูปภาษี 2026 แบบออฟไลน์

## 本機驗收、評審團 2.1 與 GitHub 發布狀態
- **獨立唯讀評審團 2.1 最終分數**：**94 / 100**（第 1 輪 86 分 → 修繕桌機首屏與手機雙 Hero／Grænser → 第 2 輪 91 分發現 `@media print` `[hidden]` 漏印 P1 → 修補後複驗 **94 / 100、零 P0 / 零 P1 放行**）。
- **硬防線與雙端實測結果**：
  - `node tools/icons.mjs`：PASS（產出 180/192/512 PNG 圖示）
  - `node tools/prepare-preview.mjs`：PASS（`v001`，同步建置 `offline.html`）
  - `node --test tools/verify.mjs`：20/20 PASS（`LAW_META`、`reviewDue` UTC 比對、2025/2026 丹麥薪資與反推零尾差、雙語與回退、18 語 `directory-names.json`、白名單與 SW 一致性）
  - `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs C:\projects\webApp\dk-lon-netto --strict`：PASS（0 error, 0 warn）
  - `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs dk-lon-netto`：PASS（8/8 gates）
  - 無頭 Edge 實機截圖與版面指標：`desktop 1280×800` `shRatio=1`（`headerHeight=44`、`scrollWidth=1280`）；`mobile-calc 390×844` `shRatio=1.133`（`headerHeight=46.7`、`scrollWidth=390`）；`mobile-payslip 390×844` `shRatio=1.201`。
- **待辦（GH 單線解耦）**：**待 GH 發布員統一建倉（`peterkuo/dk-lon-netto`，Public）、推送 `main`、啟用 GitHub Pages（`main` `/` 根目錄）與投遞 `directory-queue`（標註 `data-region="DK"`、`Beta` 標籤）**。
- **預計 Pages 正式網址**：`https://peterkuo.github.io/dk-lon-netto/`
- **Local 測試清單**：將透過 `catalog.mjs --add dk-lon-netto "DK Net Salary & Tax Calc"` 登記。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T20:09:37.395Z
- **GitHub 儲存庫**：https://github.com/peterkuo/dk-lon-netto（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/dk-lon-netto/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs dk-lon-netto --sync --queue` 投遞至 `webApps` 待合批收錄。

## 2026-12-28 · v002 Beta · 修繕交接

- 反推原本持續提高搜尋上限，正推卻已封頂。按 øre與薪期搜尋，回代年／月實領並核對年薪上限。月實領 60000 可回推，2000000 停列毛薪及匯出。 負薪資及超限切換期間均阻擋。
- 保留 v001 歷史及 Beta 語系，修復版僅本機提交。待獨立驗收通過後由發布員更新 Pages 與上架。
- verify 與回歸 21 項通過，strict lint 0 error / 0 warn，smoke 8/8。Edge 1280×800、390×844 觸控模擬與單檔截圖，2.1 內評 94 分，零 P0／P1。
- R105、R110、R099、R053、R203 通過。正推填一欄，反推切一次方向。雙端 60000 回代與超限停算通過。P2 未勾選狀態仍有淡勾。
