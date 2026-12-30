# Handoff — `sa-riyadh-pass` (`v001 · Beta`)

- **App**: Riyadh Metro & Bus Darb Pass Calculator (`sa-riyadh-pass`)
- **Version**: `v001` (Beta, `(A)`-class `SA` / `SA-01` / `Asia/Riyadh`, `[en, ar]` LTR + RTL)
- **Test Profile**: [test-profile.json](../tools/test-profile.json) (`status: "confirmed"`, `checkedVersion: "v001"`)
- **Publish Status**: Codex Round-2 audited (`97/100 PASS: 0 P0 / 0 P1`, 17/17 Oracles, EN LTR + AR RTL), committed locally on `main`, registered in Local `catalog.mjs`, and unlocked for standing GH Publisher (`GH 發布員`).

## Verified Official Tariffs (Effective `2024-12-01`)

Official Sources:
- `https://rpt.sa/`
- `https://www.rcrc.gov.sa/en/faqs/`
- `https://www.rcrc.gov.sa/faqs/`
- `https://www.rcrc.gov.sa/en/rcrc-announces-sequential-operation-schedule-of-riyadh-metro-lines/`

- **Standard Class**: 2-Hour `SAR 4.00`, 3-Day `SAR 20.00`, 7-Day `SAR 40.00`, 30-Day `SAR 140.00`
- **First Class (2.5×)**: 2-Hour `SAR 10.00`, 3-Day `SAR 50.00`, 7-Day `SAR 100.00`, 30-Day `SAR 350.00`
- **Standard 50% Concession**: 2-Hour `SAR 2.00`, 3-Day `SAR 10.00`, 7-Day `SAR 20.00`, 30-Day `SAR 70.00`
- **First Class 50% Concession**: 2-Hour `SAR 5.00`, 3-Day `SAR 25.00`, 7-Day `SAR 50.00`, 30-Day `SAR 175.00`
- **Official RCRC 50% Concession Eligibility (All Fares)**: General education students (ages 6–18), university students, seniors 60+, persons with disabilities (+1 companion), cancer patients (+1 companion), and first-degree relatives of martyrs via a registered Darb card.
- **Rules**: 2-hour unlimited Metro & Bus transfers; children ≤ 6 free; physical Darb card SAR 10 one-time fee (digital Darb app / contactless SAR 0); 3-day & 7-day pass counts assume consecutive-day coverage.

## Hard-Gate Verification (Post-Codex R1 Fixes)

- `upgrade-fleet.mjs --apps sa-riyadh-pass --rebuild-offline --verify --smoke`: **PASS** (17/17 Oracles, 8/8 R230 probes, 0 lint errors/warnings, 8/8 smoke gates)
- `node --test tools/verify.mjs`: **PASS** (22/22 tests)
- `test-profile.mjs . --require-confirmed`: **PASS** (`planned v001 general`, 9/9 primary environments)
- Visual screenshots (EN LTR + AR RTL): `desktop` (`1280×800` EN LTR, 4-chip class selector in 1 row, 1-screen fit, 0px overflow), `mobile` (`390×844` AR RTL, 2×2 class selector, 44px header, ≥44px tap targets, 0px overflow), `print` (A4 clean 1-page fit), `offline` (`1280×800` `offline.html` AR RTL, 4-chip class selector in 1 row, 1-screen fit, 0px overflow).
