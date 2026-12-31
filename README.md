# social-radar-frontend

目前僅初始化。規格見同層 social-radar-docs-hub，契約版本 0.1.0。

Next.js · TypeScript · 3000

- FE-01 前端基礎
- FE-02 即時總覽
- FE-03 議題探索
- FE-04 平台比較
- FE-05 異常中心
- FE-06 設定與發布
## 本機啟動
Node 24、pnpm 11。執行 pnpm install --frozen-lockfile，複製 .env.example 至 .env.local，接著 pnpm dev。瀏覽 http://localhost:3000 或 /system。

- DATA_MODE=mock 由 MSW 提供健康及議題樣本，僅用於獨立開發。
- DATA_MODE=hybrid 預設經同源代理連到 FastAPI 的健康檢查和 Prism 的議題清單。
- DATA_MODE=live 僅檢查真實 FastAPI，議題於 BE-04 後另行接入。
- API_URL 與 MOCK_URL 只在伺服器讀取。健康檢查每 30 秒更新，超過 60 秒時提醒過期。設定變更後重新啟動。

pnpm sync 從 Hub 的固定提交更新 OpenAPI 0.1.0 並產生型別。CI 以 pnpm lint、pnpm typecheck、pnpm test、pnpm build 驗證。安裝 Chromium 後執行 bash scripts/check.sh 測試三種模式（使用 3110–3112），可設定 CHROMIUM 指定瀏覽器執行檔。
