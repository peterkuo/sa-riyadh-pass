# Knowledge — `sa-riyadh-pass`

## 🎯 願景、憲法與真人原話

- 本工具為沙烏地阿拉伯利雅德公共運輸（Riyadh Metro & Riyadh Bus / Darb）專屬 `(A)` 類票卡比較試算機（`data-region="SA"`、`SA-01`、`Asia/Riyadh`、`SAR`），支援英文 LTR 與阿拉伯文 RTL 雙語一鍵切換，100% 離線本機運算。
- 嚴守 R266 全套護欄：Exact `BigInt` halalas（`moneyDigits: 2`）、`lookup.exact`、無效草稿時連同 `traceRuleVal` 與動態條目標籤原子撤回、單步 30 天取整、`weekdayDays (0..5) + weekendDays (0..2) <= 7`、明確揭露 3 日／7 日票連續日數假設、平手感知提示、動態次優方案名稱、預設不外洩行程分享（`privacy.share: "none"`）。

## 💡 給人看的技術真相與決策依據

- **官方費率來源與生效日**：利雅德地鐵於 `2024-12-01` 正式啟用，由利雅德市皇家委員會（RCRC：`https://www.rcrc.gov.sa/en/faqs/`、`https://www.rcrc.gov.sa/faqs/`、`https://www.rcrc.gov.sa/en/rcrc-announces-sequential-operation-schedule-of-riyadh-metro-lines/`）與利雅德公共運輸（RPT / Darb, `https://rpt.sa/`）發布地鐵＋公車整合票價：
  - Standard Class：2 小時 `4 SAR`、3 天 `20 SAR`、7 天 `40 SAR`、30 天 `140 SAR`
  - First Class（地鐵頭等車廂＋公車，精確 2.5×）：2 小時 `10 SAR`、3 天 `50 SAR`、7 天 `100 SAR`、30 天 `350 SAR`
  - 50% Concession（RCRC 明定適用所有票價，包含 Standard `2 / 10 / 20 / 70 SAR` 與 First Class `5 / 25 / 50 / 175 SAR`；法定資格為一般教育學生 6–18 歲、大學生、60+ 長者、身障者含 1 名陪同、癌症病患含 1 名陪同、烈士一等親，需註冊 Darb 卡）
  - 6 歲以下兒童由付費成人陪同免費；實體 Darb 卡一次性製卡費 `10 SAR`（Darb App 數位 QR 與感應式銀行卡 / mada / Apple Pay 為 `0 SAR`），已於說明與免責條文清楚揭露且不混入純票價比較。
- **沙烏地週制**：沙烏地阿拉伯標準工作日為週日至週四（Sun–Thu, 0–5 天），週末為週五與週六（Fri–Sat, 0–2 天），故介面明確標示 `(Sun–Thu)` 與 `(Fri–Sat)`（阿拉伯文 `أحد–خميس` 與 `جمعة–سبت`）。
- **RTL 與雙向排版防護**：參照 `ae-nol-pass`，所有 `SAR` 金額使用 `CalculatorKit.formatMoneyBidi`、混排數字使用 `CalculatorKit.isolateLtr`、數值輸入步進器固定 `.ck-ltr-field`（`dir="ltr"`），並支援東部阿拉伯數字（`٠-٩`）正規化。

## ⭐ 核心決策與踩坑解法

- 將 3 種資格設計為互斥 `fareTier`（`standard` / `first` / `concession`），避免出現「頭等艙＋50% 優待」的非法組合，同時以 `lookup.exact` 精確查表確保無誤差。
- 4 組情境預設各自對應明確贏家（Occasional 2-Hour → 2 小時票、3-Day Visitor → 3 天票、Daily 30d Std → 30 天標準票、First Class 30d → 30 天頭等票），另有 7 天票與 21 天／22 天轉折點納入 16 組獨立手算 Oracle 與 R230 探針驗證。

## 📥 近期收件區

- `2026-12-30`：建立 `sa-riyadh-pass` `v001 · Beta` 完整程式碼、16 組獨立手算 Oracle、8 組 R230 探針與英阿雙語 RTL 介面。
