# dk-lon-netto 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

## 本專案分類與規格

- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，適用國家／地區：**Denmark (DK)**，`index.html` 標註 `data-region="DK"`，`calc.js` 導出標準 `LAW_META`（`region: 'DK'`, `taxYear: '2025-2026'`, `reviewDue: '2027-01-01'`）。
- **語言政策（Beta 豁免）**：目前為 `v001 · Beta`，UI 支援丹麥文（`da`）與英文（`en`），其餘首選語系依規定一律回退至 `en`；`#language` 依 R127 收折進「？」彈窗頂端，不置於 `<header>`。摘除 `Beta` 轉正式版前須依 `languages.md` 補齊全 18 語系 UI 與 `PERSONA-QA.md` 黑盒驗收。
- **核心法規與精度**：所有金額採整數 øre（`1 kr. = 100 øre`）運算並保證 `gross === net + atp + pension + totalTax` 零尾差守恆；跨過 `LAW_META.reviewDue` 時透過 `Date.UTC()` 比對顯示低調黃色警示條並保持開放試算。
- **雙導流與免責**：`#moreApps` 置於「？」彈窗底部；`#share` 依 R053 純個人試算工具分流置於「？」頂端；結果區與「？」均齊備免責三要素（僅供本機試算參考／非正式法律或稅務意見／2025–2026 Skattestyrelsen 來源）。

## 協作與交付流程

- 每次施工先從共用庫檢查規範更新並查本專案 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（必先完整讀完第一層與第二層）。
- 變更後執行：
  1. `node tools/prepare-preview.mjs`
  2. `node --test tools/verify.mjs`
  3. `node ../webapp-kit/tools/stability-lint.mjs . --strict`
  4. `node ../webapp-kit/tools/stability-smoke.mjs .`
- 相關規範細則見 `docs/WEBAPP-RULES.md` 與 `../webapp-kit/NEW-APP-PLAYBOOK.md`。
