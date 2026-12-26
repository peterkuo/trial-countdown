# trial-countdown 專案規則

此為獨立的 GitHub Pages Web App（`C:\projects\webApp\trial-countdown`）。先讀全域指示指定的共用庫，或相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文（台灣）溝通。

- 每次施工先依共用開工流程檢查規範更新，再依序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。保留既有修改。
- App 交付內容修改後先核對 `origin/main`，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置單檔，再跑 `node --test tools/verify.mjs` 與產品驗證，確認離線檔與來源同步。
- 版號用小寫 `v` 加至少三位十進位整數（`version.js` 嚴格保持 `const RELEASE = 'v001';`），Beta 期間於頁首顯示低調的 `v001 · Beta by TaiOne`（不可點擊純文字）。
- 嚴守新 App 首發 GH 單線解耦規範：未經 GH 發布員單線排隊或使用者另行明確授權，開發對話不自行執行 `gh repo create` 或修改 `webApps` 公開清單。

## 本專案特有規格與例外

- **產品定位**：Top 100 #067「免費試用取消倒數 Trial Countdown」，對標 Free Trial Tracker / Bobby 的 80/20 純淨核心（登錄試用到期日、扣款額與退訂連結，一鍵匯出提前 2 天 `.ics` 行事曆提醒，附 JSON 備份與 PWA 加入主畫面引導）。
- **地區分類**：(C) 可泛化工具（不標記 `data-region`），依語系預設幣別（`zh-TW` → `TWD`、`en` → `USD`），支援 11 種常用幣別與分幣別加總不混算。
- **Beta 語系例外（依 `publishing.md` Beta 條款）**：`v001 · Beta` 介面先提供高品質 **繁體中文（`zh-TW`）＋ 英文（`en`）雙語 UI**，轉正（移除 Beta 標記）前補齊全 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。`tools/directory-names.json` 已提前填妥全部 18 語系公開名稱。
- **R053 分享配置**：純個人紀錄型工具，分享按鈕收置於「？」說明頁頂端，不增加主頁按鈕。
- **R100 頂列減肥**：語系下拉選單收置於「？」說明頁頂端，主頁頂列僅留標題、`v001 · Beta by TaiOne` 與「？」按鈕。
- **R098 / R099 安全防呆**：全域 `#toast` 使用 `popover="manual"` Top Layer；刪除、標記取消、清空皆支援 4.5 秒可點擊 **Undo**；編輯與退訂連結僅放行 `http:` / `https:`，禁用 `innerHTML`。
