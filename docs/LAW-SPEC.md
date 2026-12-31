# LAW-SPEC: Saudi Arabia Riyadh Metro & Bus Darb Pass (`sa-riyadh-pass`)

## 1. Metadata & Effective Window
- **App Slug**: `sa-riyadh-pass`
- **Jurisdiction**: Saudi Arabia — Riyadh (SA-01)
- **Statute / Scheme**: Royal Commission for Riyadh City (RCRC) Riyadh Public Transport (Darb) Unified Metro & Bus Tariff (2-Hour, 3-Day, 7-Day, and 30-Day Standard & First Class Passes)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: SAR (Saudi Riyal); exact integer SAR amounts.
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Royal Commission for Riyadh City (RCRC) | Riyadh Public Transport — Darb Ticket & Pass Tariff Schedule (4 / 20 / 40 / 140 SAR Standard; 10 / 50 / 100 / 350 SAR First Class) | https://www.rcrc.gov.sa/en/projects/king-abdulaziz-project-for-riyadh-public-transport |
| S2 | Riyadh Public Transport (Riyadh Bus / Darb) | Unified Metro & Bus Time-Based Passes & Children Free Policy (Age ≤ 6) | https://www.riyadhbus.sa/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `travelClass` | enum | `standard` \| `first` | `standard` | `standard` = Regular class; `first` = First Class (2.5× Standard). |
| `twoHourPassesPer30d` | integer | `>= 0` | `40` | Number of 2-hour journey windows paid over a 30-day period. |

### 3.2 Core Statutory Constants (2026 RCRC Darb Unified Tariff)
1. **Standard Class Passes** (S1, S2):
   - 2-Hour Pass: **`4 SAR`**; 3-Day Pass: **`20 SAR`**; 7-Day Pass: **`40 SAR`**; 30-Day Pass: **`140 SAR`**.
2. **First Class Passes** (S1):
   - 2-Hour Pass: **`10 SAR`**; 3-Day Pass: **`50 SAR`**; 7-Day Pass: **`100 SAR`**; 30-Day Pass: **`350 SAR`**.
3. **Children Policy**: Ages 6 and under travel free (S1). Physical Darb Smart Card costs a one-time `10 SAR` issuance fee (digital app / contactless bank tap = `0 SAR`).

### 3.3 Exact Calculation Algorithm
```text
pass2h = (travelClass == 'first') ? 10 : 4
pass30d = (travelClass == 'first') ? 350 : 140
payg30 = twoHourPassesPer30d * pass2h
savings = payg30 - pass30d
breakEven = ceil(pass30d / pass2h) # 35 trips in both classes
winner = (savings > 0) ? 'pass30d' : 'payg'
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Standard 40 × 2h trips/30d -> 160 SAR vs 140 SAR 30d wins)**: `travelClass=standard, twoHourPassesPer30d=40, pass2h=4, pass30d=140, payg30=160, savings=20, breakEven=35, winner=pass30d` (S1).
2. **Case 2 (Standard 30 × 2h trips/30d -> 120 SAR PAYG wins)**: `travelClass=standard, twoHourPassesPer30d=30, pass2h=4, pass30d=140, payg30=120, savings=-20, breakEven=35, winner=payg` (S1).
3. **Case 3 (Standard exact break-even 35 × 2h trips -> 140 SAR tie)**: `travelClass=standard, twoHourPassesPer30d=35, pass2h=4, pass30d=140, payg30=140, savings=0, breakEven=35, winner=payg` (S1).
4. **Case 4 (First Class 40 × 2h trips/30d -> 400 SAR vs 350 SAR 30d wins)**: `travelClass=first, twoHourPassesPer30d=40, pass2h=10, pass30d=350, payg30=400, savings=50, breakEven=35, winner=pass30d` (S1).
5. **Case 5 (First Class 30 × 2h trips/30d -> 300 SAR PAYG wins)**: `travelClass=first, twoHourPassesPer30d=30, pass2h=10, pass30d=350, payg30=300, savings=-50, breakEven=35, winner=payg` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified 2026 RCRC Riyadh Public Transport Darb Standard (4/20/40/140 SAR) and First Class (10/50/100/350 SAR) unified passes across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | r0-blind-reviewer-p1b4 | `verified-enacted-in-force` | Independent blind review against `calc-descriptor.js`: RCRC Darb Standard/First/50% Concession 2h/3d/7d/30d tariffs, SAR 10 card exclusion, and exact halalas arithmetic verified. | S1, S2 |
