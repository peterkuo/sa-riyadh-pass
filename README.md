# Riyadh Metro & Bus Darb Pass Calculator (`sa-riyadh-pass`)

> **Version**: `v001 · Beta` · `(A)`-class Saudi Arabia (`SA`, `SA-01`, `Asia/Riyadh`) · Bilingual `[en, ar]` with full Arabic RTL & Bidi support

100% offline-first calculator comparing **Riyadh Public Transport (RPT / Darb)** integrated Riyadh Metro & Riyadh Bus fares: **2-Hour Tickets vs 3-Day Pass vs 7-Day Pass vs 30-Day Pass** across **Standard Class**, **First Class (2.5×)**, **Standard 50% Concession**, and **First Class 50% Concession** tiers.

## Official Fare Table (Effective 2024-12-01, Verified 2025/2026)

Sources:
- [Riyadh Public Transport (`rpt.sa`)](https://rpt.sa/)
- [RCRC Official FAQs — English (`rcrc.gov.sa/en/faqs/`)](https://www.rcrc.gov.sa/en/faqs/)
- [RCRC Official FAQs — Arabic (`rcrc.gov.sa/faqs/`)](https://www.rcrc.gov.sa/faqs/)
- [RCRC Riyadh Metro Sequential Operation Schedule (`rcrc.gov.sa`)](https://www.rcrc.gov.sa/en/rcrc-announces-sequential-operation-schedule-of-riyadh-metro-lines/)

| Tier | 2-Hour Ticket | 3-Day Pass | 7-Day Pass | 30-Day Pass |
| --- | ---: | ---: | ---: | ---: |
| **Standard Class** | SAR 4.00 | SAR 20.00 | SAR 40.00 | SAR 140.00 |
| **First Class (2.5×)** | SAR 10.00 | SAR 50.00 | SAR 100.00 | SAR 350.00 |
| **Standard 50% Concession** | SAR 2.00 | SAR 10.00 | SAR 20.00 | SAR 70.00 |
| **First Class 50% Concession** | SAR 5.00 | SAR 25.00 | SAR 50.00 | SAR 175.00 |

- **2-Hour Unlimited Transfers**: Unlimited transfers between Riyadh Metro and Riyadh Bus within 2 hours of first validation count as 1 ticket.
- **50% Concession Eligibility (All Fares)**: General education students (ages 6–18), university students, seniors 60+, persons with disabilities (+1 companion), cancer patients (+1 companion), and first-degree relatives of martyrs via a registered Darb card.
- **Children Policy**: Children aged 6 and under ride free when accompanied by a fare-paying adult.
- **Darb Card Fee**: Digital QR tickets (Darb App) and contactless bank cards / mada / Apple Pay have **SAR 0** issuance fee; optional physical Darb smartcard carries a one-time **SAR 10** fee (excluded from fare comparison).

## Technical Architecture

- **Exact `BigInt` Halalas Engine**: Powered by `calculator-kit` (`moneyDigits: 2`, `HALF_UP` / `CEIL`), zero floating-point drift.
- **RTL & Bidi Safety**: Dynamic `dir="rtl"` when switched to Arabic (`ar`), `CalculatorKit.formatMoneyBidi` for SAR amounts, `CalculatorKit.isolateLtr` for mixed-direction numbers/formulas, `.ck-ltr-field` on numeric steppers, and Eastern Arabic digit (`٠-٩`) normalization.
- **Privacy by Default**: `privacy.share: "none"` with opt-in `#shareIncludeScenarioBtn`; 100% local execution, standalone `offline.html` single-file download.

## Verification

```powershell
node --test tools/verify.mjs
node ../webapp-kit/tools/test-profile.mjs . --require-confirmed
node ../webapp-kit/tools/stability-lint.mjs . --strict
node ../webapp-kit/tools/stability-smoke.mjs .
```

MIT License · by TaiOne
