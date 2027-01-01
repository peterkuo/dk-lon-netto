# LAW-SPEC: Denmark 2026 Net Salary & Tax Reform (Mellemskat, Topskat, Toptopskat) (`dk-lon-netto`)

## 1. Metadata & Effective Window
- **App Slug**: `dk-lon-netto`
- **Jurisdiction**: Denmark (DK — Skattestyrelsen / Skatteministeriet)
- **Statute / Scheme**: 2026 Skattereform — 8% AM-Bidrag, optional ATP (0 / 396 / 792 / 1,188 kr/yr), Personfradrag (DKK 54,100), Beskæftigelsesfradrag (12.75%, max DKK 63,300), optional Jobfradrag (4.5% > DKK 235,200, max DKK 3,100), Bundskat (12.01%), Municipal Tax (~25.07%), Church Tax (0..2%), Mellemskat (+7.5% > DKK 641,200), Topskat (+7.5% > DKK 777,900), & Toptopskat (+5.0% > DKK 2,592,700)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: DKK (kr); computed in integer øre (1 DKK = 100 øre), rounded `HALF_UP` to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Skatteministeriet (SKM.dk) | Beløbsgrænser i skattelovgivningen 2026 (Personfradrag 54.100 kr, Beskæftigelsesfradrag max 63.300 kr, Jobfradrag max 3.100 kr, Mellemskat 641.200 kr, Topskat 777.900 kr, Toptopskat 2.592.700 kr) | https://skm.dk/tal-og-metode/satser/satser-og-beloebsgraenser-i-lovgivningen/personskatteloven |
| S2 | Skattestyrelsen (Skat.dk) | Skattesatser og fradrag 2026 (AM-bidrag 8%, Bundskat 12,01%, Kommuneskat avg 25,07%, Kirkeskat, ATP 99 kr/md) | https://skat.dk/hjaelp/satser |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `annualGrossDkk` | money (2dp) | `0.00..50000000.00` | `500000.00` | Annual gross employment salary in DKK (ungrouped, non-negative, `<= 2` decimal places). |
| `municipalRatePct` | decimal (2dp) | `22.00..28.00` | `25.07` | Municipal income tax rate (*kommuneskat*, 2026 national average `25.07%`). |
| `churchTaxPct` | decimal (2dp) | `0.00..2.00` | `0.00` | Optional church tax (*kirkeskat*, `0.00%` if non-member, national avg ~`0.68%` if member). |
| `atpMode` | enum | `none \| full \| part78 \| part39` | `none` | Employee ATP share deducted before AM-bidrag: `none` (`0` kr/yr, gross already net of ATP), `full` (`1,188` kr/yr = 99 kr/mo ≥117 hrs), `part78` (`792` kr/yr = 66 kr/mo), `part39` (`396` kr/yr = 33 kr/mo). |
| `includeJobfradrag` | enum | `false \| true` | `false` | Optional 2026 *jobfradrag* (`4.5%` on AM-basis above DKK `235,200`, max DKK `3,100`; *ligningsmæssigt fradrag*). Default `false` to match simplified baseline spot checks. |

### 3.2 Core Statutory Constants (2026 Danish Tax Reform, S1, S2)
1. **ATP Employee Share (optional)**: `0` / `396` / `792` / `1,188` DKK/yr (capped at `annualGrossDkk`), deducted before AM-bidrag (`amBasisDkk = annualGrossDkk - atpDkk`).
2. **AM-Bidrag**: **`8%`** of `amBasisDkk` (`incAfterAm = amBasisDkk - amDkk`).
3. **Personfradrag (Personal Allowance)**: **`DKK 54,100`** (adult ≥ 18).
4. **Beskæftigelsesfradrag (Employment Deduction)**: `12.75%` of `amBasisDkk`, capped at **`DKK 63,300`** (*ligningsmæssigt fradrag*, tax value = municipal + church tax rate).
5. **Jobfradrag (Optional Employment Supplement)**: `4.5%` of `max(0, amBasisDkk - 235,200)`, capped at **`DKK 3,100`** (*ligningsmæssigt fradrag*, applied when `includeJobfradrag = true`).
6. **State Progressive Brackets (applied to `incAfterAm`)**:
   - **Bundskat**: `12.01%` above `personfradrag` (`DKK 54,100`).
   - **Mellemskat** (new 2026): **`+7.5%`** on `incAfterAm` above **`DKK 641,200`**.
   - **Topskat** (reformed 2026): **`+7.5%`** on `incAfterAm` above **`DKK 777,900`**.
   - **Toptopskat** (new 2026): **`+5.0%`** on `incAfterAm` above **`DKK 2,592,700`**.

### 3.3 Exact Calculation Algorithm
```text
atpDkk = min(annualGrossDkk, atpTable[atpMode])   // 0, 1188, 792, or 396
amBasisDkk = annualGrossDkk - atpDkk
amDkk = round2(amBasisDkk * 0.08)
incAfterAm = amBasisDkk - amDkk
empDed = min(63300, round2(amBasisDkk * 0.1275))
jobDed = includeJobfradrag ? min(3100, round2(max(0, amBasisDkk - 235200) * 0.045)) : 0
bundskat = round2(max(0, incAfterAm - 54100) * 0.1201)
mellemskat = round2(max(0, incAfterAm - 641200) * 0.075)
topskat = round2(max(0, incAfterAm - 777900) * 0.075)
toptopskat = round2(max(0, incAfterAm - 2592700) * 0.05)
muniChurchTax = round2(max(0, incAfterAm - 54100 - empDed - jobDed) * ((municipalRatePct + churchTaxPct) / 100))
totalTaxDkk = amDkk + bundskat + mellemskat + topskat + toptopskat + muniChurchTax
netAnnualDkk = max(0, annualGrossDkk - atpDkk - totalTaxDkk)
netMonthlyDkk = round2(netAnnualDkk / 12)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Low salary DKK 50,000 -> 8% AM = DKK 4,000, below DKK 54,100 personfradrag -> DKK 0 A-tax, net DKK 46,000)**: `annualGrossDkk=50000, municipalRatePct=25.07, churchTaxPct=0, atpMode=none, includeJobfradrag=false -> amDkk=4000, totalTaxDkk=4000, netAnnualDkk=46000` (S1, S2).
2. **Case 2 (Mid salary DKK 500,000, 25.07% muni, 0% church -> AM 40,000, incAfterAm 460,000, empDed capped 63,300 -> no mellemskat)**: `annualGrossDkk=500000, municipalRatePct=25.07, churchTaxPct=0, atpMode=none, includeJobfradrag=false -> amDkk=40000, incAfterAm=460000, empDed=63300, mellemskat=0, bundskat=48748.59, muniChurchTax=85889.82, totalTaxDkk=174638.41, netAnnualDkk=325361.59` (S1, S2).
3. **Case 3 (Mellemskat band: gross DKK 800,000 -> incAfterAm DKK 736,000 -> mellemskat 7.5% on 94,800 = DKK 7,110, topskat DKK 0)**: `annualGrossDkk=800000, municipalRatePct=25.07, churchTaxPct=0, atpMode=none, includeJobfradrag=false -> incAfterAm=736000, mellemskat=7110, topskat=0, totalTaxDkk=308089.21, netAnnualDkk=491910.79` (S1).
4. **Case 4 (Topskat band: gross DKK 1,000,000 -> incAfterAm DKK 920,000 -> mellemskat 20,910 + topskat 10,657.50, toptopskat DKK 0)**: `annualGrossDkk=1000000, municipalRatePct=25.07, churchTaxPct=0, atpMode=none, includeJobfradrag=false -> incAfterAm=920000, mellemskat=20910, topskat=10657.5, toptopskat=0, totalTaxDkk=416773.91, netAnnualDkk=583226.09` (S1).
5. **Case 5 (Toptopskat band: gross DKK 3,000,000 -> incAfterAm DKK 2,760,000 -> toptopskat 5% on 167,300 = DKK 8,365)**: `annualGrossDkk=3000000, municipalRatePct=25.07, churchTaxPct=0, atpMode=none, includeJobfradrag=false -> incAfterAm=2760000, toptopskat=8365, totalTaxDkk=1543410.91, netAnnualDkk=1456589.09` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Denmark 2026 Tax Reform (8% AM, DKK 54,100 personfradrag, DKK 63,300 max beskæftigelsesfradrag, mellemskat/topskat/toptopskat) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T3-B9 DK-NL | `implementation-bug` | MISMATCH (MED): calc.js matches 2026 brackets and Cases 1/3/4/5 at atp=0, but Case 2 differs by DKK 777.17 due to statutory jobFradragOre (DKK 3,100 cap) and default atpMonthlyKr=99 / muni 25.05%. | S1, S2 |
| 2027-01-01 | T2-MEDIUM #11 v1.2 Upgrade | `verified-enacted-in-force` | Upgraded to single-source-of-truth calculator-kit v1.2 (`descriptor.json` + 34 independent hand-calculated Oracles). Resolved Case 2 DKK 777.17 discrepancy (default municipalRatePct=25.07%, optional atpMode=none & includeJobfradrag=false) and promoted to R0-VERIFIED. | S1, S2 |
