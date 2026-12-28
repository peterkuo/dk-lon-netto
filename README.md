# DK Net Salary & Tax (`dk-lon-netto`)

[Open the app](https://peterkuo.github.io/dk-lon-netto/)

An offline-first Danish payroll & net salary calculator (**Nettoløn**) implementing Denmark's 2025 and 2026 Skattestyrelsen / Skatteministeriet tax rules, including the 2026 personal tax reform (**Mellemskat**, **Topskat**, and **Toptopskat**).

> **Region scope:** Built specifically for **Denmark (`DK`)** employment payroll estimation. All calculations run 100% locally on your device in integer øre with zero data upload.

## Features

- **2026 Tax Reform & 2025 Comparison:**
  - **AM-bidrag:** 8% deducted after ATP and employee pension contributions (with optional under-18 2026 exemption).
  - **ATP-bidrag:** Standard employee share presets (`99 / 66 / 33 / 0 kr./mo`).
  - **Bundskat (12.01%)** & adjustable **Kommuneskat** (presets for national avg `25.05%`, København `23.39%`, Aarhus `24.52%`, Odense `25.50%`) + optional **Kirkeskat**.
  - **2026 Brackets (after AM-bidrag):** **Mellemskat** `7.5%` (> 641,200 kr.), **Topskat** `7.5%` (> 777,900 kr.), **Toptopskat** `5.0%` (> 2,592,700 kr.).
  - **2025 Brackets:** Classic `15%` Topskat (> 611,800 kr.).
  - **Allowances:** Automatic **Personfradrag** (54,100 kr. in 2026 / 51,600 kr. in 2025), **Beskæftigelsesfradrag** (12.75% up to 63,300 kr. in 2026), **Jobfradrag** (4.5% above 235,200 kr. up to 3,100 kr.), and optional extra *ligningsmæssige fradrag*.
- **Bidirectional Calculation:** Switch between **Gross → Net** (*Brutto → Netto*) and **Target Net → Gross** (*Ønsket netto → Brutto*), in monthly or annual mode.
- **Payslip Waterfall, CSV & A4 Print:** Copy summary, export UTF-8 BOM CSV, or print a clean A4 payslip breakdown directly from your browser.

## Languages & Offline Use

- Currently in **v001 · Beta** with **Danish (`da`)** and **English (`en`)** UI (unsupported browser languages fall back to English).
- Press Ctrl+S, ⌘S, or **? → Download offline HTML** to save a self-contained single-file offline copy (`offline.html`).

## Development

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author & License

Created by **TaiOne** · [MIT License](LICENSE) · [Handoff](docs/HANDOFF.md) · [Web Apps Directory](https://peterkuo.github.io/webApps/)
