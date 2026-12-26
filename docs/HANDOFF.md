# 專案交接（trial-countdown）

> **狀態：本機已驗收提交，待 GH 發布員單線建倉與 Pages 發布**

## 目標與使用情境

- Top 100 #067「免費試用取消倒數 Trial Countdown」，對標 Free Trial Tracker / Bobby。
- 80/20 核心價值：登錄免費試用到期日、續訂金額、幣別、週期、退訂連結與備註，一鍵匯出預設**提前 2 天早上 09:00** 的標準 `.ics` 行事曆提醒（支援單筆匯出與全部進行中批次匯出），並內附 JSON 備份／匯入與 PWA 加入主畫面引導。
- 適用裝置：全裝置通用（行動裝置優先，支援 iOS/iPadOS Safari、Android Chrome 與桌面滑鼠鍵盤操作）。

## 使用者已確認的偏好、專案例外及原因

- **當次授權**：使用者於當次明確授權一次完成實作、自動化驗收、本機 `git init`（`main`）與首次提交、填妥 `tools/directory-names.json` 18 語系名稱、更新交接文件、登記 Local `catalog.mjs` 並釋放專案鎖；**嚴守新 App 首發 GH 單線解耦規範**，本對話未執行 `gh repo create`、未推送 GitHub、未修改 `webApps`。
- **Beta 標記**：`v001 · Beta`（`version.js` 為 `const RELEASE = 'v001';`，頁首純文字顯示 `v001 · Beta by TaiOne`）。
- **Beta 語系範圍**：介面採高品質 `en` + `zh-TW` 雙語 UI（依 `publishing.md` Beta 期規則，轉正前補齊全 18 語系 UI 與 5 角色黑盒假人驗貨）；`tools/directory-names.json` 已填妥全 18 語系公開名稱並通過校驗。
- **地區分類**：(C) 可泛化工具，不標記 `data-region`；`zh-TW` 預設幣別 `TWD`（明確顯示 `NT$`），`en` 預設 `USD`。
- **UI/UX 規範歸類**：
  - R053 分享：純個人紀錄型工具，分享按鈕收置於「？」說明頁頂端。
  - R100 頂列：語系選單收置於「？」說明頁頂端，主頁頂列極簡乾淨。
  - R098 / R099：Top Layer `#toast` (`popover="manual"`)；標記已取消、移回、刪除、清空、匯入、載入範例皆附 4.5 秒可點擊 **Undo**；刪除置於編輯彈窗內避免列表誤觸。

## 檔案分工、資料保存、版本與快取機制

- `index.html`：主畫面、編輯器 `<dialog>`、「？」說明與設定 `<dialog>`、Top Layer `#toast`。
- `style.css`：無印風格低彩度設計系統（CSS tokens、等寬數字、桌機 `56rem` 單列對齊、平板 `≤ 780px` 與手機 `≤ 640px` 堆疊排版、`prefers-reduced-motion`）。
- `ics.js`：純前端零依賴日期運算（UTC midnight 避免時區與 DST 偏移）與 RFC 5545 `.ics` 產生器（`\r\n` 換行、UTF-8 75 octets 安全折行、文字跳脫、逾期提醒自動夾回今日、`VALARM TRIGGER:PT9H`、`http/https` URL 過濾）。
- `app.js`：CRUD、分幣別加總、JSON 備份／匯入、範例種子、雙語切換、Undo 與安全儲存。
- `locales.js`：`en` 與 `zh-TW` 完整字典與主語言回退（明確字體標記 `zh-Hans` 優先於地區）。
- `site.js`：SW 註冊、安裝版手動更新（編輯器開啟中不自動重載）、GoatCounter `/trial-countdown/` 嚴格限定正式站計數。
- `download.js` / `versions.js` / `version.js` / `sw.js` / `manifest.webmanifest`：沿用 `webapp-kit` 範本機制（瀏覽器自動查版與安裝版手動更新快取隔離）。
- `localStorage` 鍵：`trial-countdown.data.v1`（含 `schemaVersion: 1`）、`trial-countdown.language`。
- `offline.html`：由 `tools/prepare-preview.mjs` 建置，內嵌 CSS 與應用腳本、完整 MIT 授權與離線白名單連結（`#feedback`、`#moreTools`）。

## 單檔離線版產生與驗收、授權和素材來源

- 執行 `node tools/prepare-preview.mjs` 產生 `v001` 與 `offline.html`（已確認與 `offlineHTML()` 逐字一致，含完整 MIT LICENSE，無外部 CDN / SW / GoatCounter）。
- 圖示：`tools/icons.mjs` 純 Node PNG 繪製（無第三方素材），產生 `icons/app-180.png`、`app-192.png`、`app-512.png`。
- 詳見 [RIGHTS.md](RIGHTS.md)。

## 施工前查核與本次規範對照

- 查核日期：2026-12-26
- 已閱讀並遵循：`C:\projects\webApp\AGENTS.md`、`webapp-kit/AGENTS.md`、`START.md`、`publishing.md`、`docs/TASTE.md`、`design.md`、`languages.md`、`legal.md`。
- 新建專案無先前快照，已內建 `docs/WEBAPP-RULES.md` 快照與 `.webapp-kit` 基準。

## 共用測試清單與 GitHub 公開目錄狀態

- **Local 清單（`webApps.html`）**：收尾時以 `node tools/catalog.mjs --add trial-countdown "試用取消倒數 Trial Countdown"` 與 `--refresh` 登記。
- **GitHub 公開目錄（`webApps`）**：**尚未同步（待 GH 發布員單線建倉、Pages 部署驗收後投遞 `directory-queue`）**。
- **`tools/directory-names.json`**：已填妥全部 18 語系當地名稱並通過 `validateDirectoryNames`。

## GitHub 儲存庫、分支、Pages 來源、正式網址（規劃）

- 儲存庫：`peterkuo/trial-countdown`（Public，尚未建立，**待 GH 發布員單線建倉**）
- 分支：`main`（根目錄部署 GitHub Pages）
- 規劃正式網址：`https://peterkuo.github.io/trial-countdown/`
- 規劃英文 About：`Track free trial end dates, renewal prices, and cancel links — export a 2-day advance .ics calendar reminder. Local-only, zero ads, offline ready.`
- GoatCounter 統計路徑：`/trial-countdown/`（`https://taione.goatcounter.com/count`，僅正式站連線頂層頁觸發一次）。

## 本機預覽、測試與建置指令

```powershell
Set-Location C:\projects\webApp\trial-countdown
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs trial-countdown
node tools/preview.mjs
```

## 已測項目與結果、實機待測項目

- **單元與靜態驗證**（`node --test tools/verify.mjs`）：**19 / 19 PASS**（含 18 語系目錄名、雙語字典與 `zh-Hans-HK` 主語言回退、RFC 5545 `.ics` 75-octet UTF-8 折行／跳脫／逾期夾回／`javascript:` 阻擋、GoatCounter 隱私隔離、離線單檔一致性、SW 隔離與快取清單、`preview.mjs` 放行清單、重複 ID 與孤兒控件、無寫死根路徑）。
- **語法快篩**（`node --check`）：全部 8 支 JS 通過，零語法錯誤。
- **靜態穩定性**（`webapp-kit/tools/stability-lint.mjs trial-countdown`）：**PASS（0 errors, 0 warnings）**。
- **無頭 Chromium（Microsoft Edge CDP）E2E 驗收**：**PASS**（桌機 `1280×800` `en`/`zh-TW`、手機 `390×844` `zh-TW` 與編輯器彈窗、`file://` 直開 `offline.html`；0 `console.error` / `pageerror` / HTTP 4xx+；無水平溢位；全可見控件 Hit-Test 通過；驗證新增／表單錯誤／危險 URL 攔截／`.ics` 匯出 Toast／標記取消／Undo／重整持久化／損毀 `localStorage` 容錯）。
- **視覺檢視**：已人工檢視桌機 `en`/`zh-TW`、手機 `zh-TW` 截圖及 `icons/app-192.png`，確認單列按鈕對齊、`NT$` 幣別辨識明確、首屏可見主按鈕與前兩張急迫卡片。
- **待實機驗收項目**（待 GH 發布後補測）：
  - iPhone / iPad Safari 下載 `.ics` 並直接匯入 Apple 行事曆確認 09:00 通知與 URL 可點擊。
  - iPhone Safari「加入主畫面」獨立啟動與 `v001 · Beta` 更新檢查按鈕。
  - Android Chrome 安裝與 `.ics` 匯入 Google 日曆體驗。
  - 正式站 GoatCounter `/trial-countdown/` 實際入帳查核。

## 已知限制與下一步

- **下一步**：由常駐窗口「**GH 發布員**」單線排隊執行 `gh repo create peterkuo/trial-countdown --public`、推送 `main`、啟用 GitHub Pages（`main` 根目錄）、設定 About/Website、驗收正式站與投遞 `directory-queue`。
- 轉正（移除 `Beta`）前須補齊：全 18 語系 UI 翻譯、5 角色黑盒假人驗貨（Persona QA）與上述實機 `.ics` 驗收。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T16:03:33.878Z
- **GitHub 儲存庫**：https://github.com/peterkuo/trial-countdown（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/trial-countdown/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs trial-countdown --sync --queue` 投遞至 `webApps` 待合批收錄。
