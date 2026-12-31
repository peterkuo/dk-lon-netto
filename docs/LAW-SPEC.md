# LAW-SPEC: Denmark 2026 Net Salary & Tax Reform (Mellemskat, Topskat, Toptopskat) (`dk-lon-netto`)

## 1. Metadata & Effective Window
- **App Slug**: `dk-lon-netto`
- **Jurisdiction**: Denmark (DK — Skattestyrelsen / Skatteministeriet)
- **Statute / Scheme**: 2026 Skattereform — 8% AM-Bidrag, Personfradrag (DKK 54,100), Beskæftigelsesfradrag (Max DKK 63,300), Bundskat (12.01%), Municipal Tax (~25.07%), Mellemskat (7.5% > DKK 641,200), Topskat (+7.5% > DKK 777,900), & Toptopskat (+5% > DKK 2,592,700)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: DKK (kr); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Skatteministeriet (SKM.dk) | Beløbsgrænser i skattelovgivningen 2026 (Personfradrag 54.100 kr, Beskæftigelsesfradrag max 63.300 kr, Mellemskat 641.200 kr, Topskat 777.900 kr, Toptopskat 2.592.700 kr) | https://skm.dk/tal-og-metode/satser/satser-og-beloebsgraenser-i-lovgivningen/personskatteloven |
| S2 | Skattestyrelsen (Skat.dk) | Skattesatser og fradrag 2026 (AM-bidrag 8%, Bundskat, Kommuneskat) | https://skat.dk/hjaelp/satser |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `annualGrossDkk` | number | `>= 0` | `500000` | Annual gross employment salary (after ATP if modeled) in DKK. |
| `municipalRatePct` | number | `22..28` | `25.07` | Municipal income tax rate (*kommuneskat*, 2026 national average ~`25.07%`). |
| `churchTaxPct` | number | `0..2` | `0` | Optional church tax (*kirkeskat*, avg ~`0.68%` if member, `0%` if non-member). |

### 3.2 Core Statutory Constants (2026 Danish Tax Reform, S1, S2)
1. **AM-Bidrag**: **`8%`** of gross salary (`incomeAfterAM = annualGrossDkk × 0.92`).
2. **Personfradrag (Personal Allowance)**: **`DKK 54,100`** (adult >= 18).
3. **Beskæftigelsesfradrag (Employment Deduction)**: `12.75%` of gross income, capped at **`DKK 63,300`** (tax value = municipal + church tax rate only, *ligningsmæssigt fradrag*).
4. **State Progressive Brackets (applied to `incomeAfterAM`)**:
   - **Bundskat**: `12.01%` above `personfradrag` (`DKK 54,100`).
   - **Mellemskat** (new 2026): **`+7.5%`** on `incomeAfterAM` above **`DKK 641,200`**.
   - **Topskat** (reformed 2026): **`+7.5%`** on `incomeAfterAM` above **`DKK 777,900`**.
   - **Toptopskat** (new 2026): **`+5.0%`** on `incomeAfterAM` above **`DKK 2,592,700`**.

### 3.3 Exact Calculation Algorithm
```text
amDkk = round2(annualGrossDkk * 0.08)
incAfterAm = round2(annualGrossDkk - amDkk)
empDed = min(63300, round2(annualGrossDkk * 0.1275))
bundskat = round2(max(0, incAfterAm - 54100) * 0.1201)
mellemskat = round2(max(0, incAfterAm - 641200) * 0.075)
topskat = round2(max(0, incAfterAm - 777900) * 0.075)
toptopskat = round2(max(0, incAfterAm - 2592700) * 0.05)
muniChurchTax = round2(max(0, incAfterAm - 54100 - empDed) * ((municipalRatePct + churchTaxPct) / 100))
totalTaxDkk = round2(amDkk + bundskat + mellemskat + topskat + toptopskat + muniChurchTax)
netAnnualDkk = round2(annualGrossDkk - totalTaxDkk)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Low salary DKK 50,000 -> 8% AM = DKK 4,000, below DKK 54,100 personfradrag -> DKK 0 A-tax, net DKK 46,000)**: `annualGrossDkk=50000, amDkk=4000, totalTaxDkk=4000, netAnnualDkk=46000` (S1, S2).
2. **Case 2 (Mid salary DKK 500,000, 25.07% muni, 0% church -> AM 40,000, incAfterAm 460,000, empDed capped 63,300 -> no mellemskat)**: `annualGrossDkk=500000, amDkk=40000, incAfterAm=460000, empDed=63300, mellemskat=0, bundskat=48748.59, muniChurchTax=85889.82, totalTaxDkk=174638.41, netAnnualDkk=325361.59` (S1, S2).
3. **Case 3 (Mellemskat band: gross DKK 800,000 -> incAfterAm DKK 736,000 -> mellemskat 7.5% on 94,800 = DKK 7,110, topskat DKK 0)**: `annualGrossDkk=800000, incAfterAm=736000, mellemskat=7110, topskat=0` (S1).
4. **Case 4 (Topskat band: gross DKK 1,000,000 -> incAfterAm DKK 920,000 -> mellemskat 20,910 + topskat 10,657.50, toptopskat DKK 0)**: `annualGrossDkk=1000000, incAfterAm=920000, mellemskat=20910, topskat=10657.5, toptopskat=0` (S1).
5. **Case 5 (Toptopskat band: gross DKK 3,000,000 -> incAfterAm DKK 2,760,000 -> toptopskat 5% on 167,300 = DKK 8,365)**: `annualGrossDkk=3000000, incAfterAm=2760000, toptopskat=8365` (S1).

## 5. Uncertainties & Open Questions
- Runtime discrepancy (`MISMATCH`, `MED`): `calc.js` (`TAX_YEARS[2026]`) matches 2026 brackets and Cases 1/3/4/5 at `atpMonthlyKr=0`, but Case 2 diverges by `DKK 777.17` (`totalTaxOre=17386124` vs `174,638.41`, `netOre=32613876` vs `325,361.59`) because `calc.js` also deducts statutory *jobfradrag* (`DKK 3,100` cap) omitted from this simplified spec and defaults to `defaultKommuneskatPct=25.05` and `atpMonthlyKr=99`.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Denmark 2026 Tax Reform (8% AM, DKK 54,100 personfradrag, DKK 63,300 max beskæftigelsesfradrag, mellemskat/topskat/toptopskat) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T3-B9 DK-NL | `implementation-bug` | MISMATCH (MED): calc.js matches 2026 brackets and Cases 1/3/4/5 at atp=0, but Case 2 differs by DKK 777.17 due to statutory jobFradragOre (DKK 3,100 cap) and default atpMonthlyKr=99 / muni 25.05%. | S1, S2 |
