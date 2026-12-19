# MoneySwap — 匯率計算機

一款極簡暗色系網頁版即時匯率換算與計算機應用。採用零相依的原生 HTML / CSS / ES Modules 打造，兼具行動裝置原生手感與桌面鍵盤操作體驗。

<p align="center">
  <img src="assets/preview.png" alt="MoneySwap 匯率計算機介面預覽" width="380">
</p>

## 功能特色

- **極簡暗色系介面**：雙幣別顯示面板搭配滿版 `4 × 5` 計算機鍵盤；行動裝置滿版顯示（`100dvh`），桌面裝置居中卡片呈現。
- **即時匯率與離線備援**：
  - 自動向 [ExchangeRate-API Open Access](https://open.er-api.com/) 同步最新匯率，並內建 jsDelivr `currency-api` 作為備援來源。
  - 透過 `localStorage` 自動快取匯率（有效期限 1 小時），無網路環境亦可透過內建預設匯率離線使用。
- **32 種常見世界貨幣與圓形 SVG 國旗**：
  - 內建歐元、新台幣、美元、日圓、韓元、英鎊、人民幣、港幣、新加坡幣、澳幣等 32 種貨幣。
  - 所有國旗皆以純內嵌圓形 SVG 繪製，在 macOS、Windows、iOS、Android 上均能銳利一致呈現。
  - 支援以幣別代碼、中文名稱或英文名稱即時搜尋切換，點擊 `↑↓` 可快速交換上下幣別，點擊任一金額欄可切換輸入基準列。
- **完整四則運算計算機引擎**：
  - 支援 `+`、`−`、`×`、`÷` 標準先乘除後加減運算，輸入算式期間同步即時顯示換算結果。
  - 支援直覺式百分比運算（例如 `200 + 10%` 自動計算為 `220`，單獨輸入 `50%` 轉為 `0.5`）。
  - 內建浮點精度修正、除以零錯誤恢復與長數值字體自動縮放。
- **自訂匯率與進階設定**：
  - 支援針對當前幣別組合設定**自訂匯率**（適合旅途換匯或銀行牌告匯率），並自動支援反向換算與一鍵恢復即時匯率。
  - 可自由切換換算小數位數：`自動`、`整數`、`2 位`、`4 位`。
  - 一鍵複製／分享換算結果（優先使用 Clipboard API，並支援行動端 Web Share API）。

## 鍵盤快捷鍵（桌面版）

| 按鍵 | 功能 |
| --- | --- |
| `0` – `9` | 輸入數字 |
| `.` 或 `,` | 輸入小數點 |
| `+` `-` `*` `/` | 四則運算子 |
| `%` | 百分比運算 |
| `Enter` 或 `=` | 計算結果 |
| `Backspace` | 退格刪除 |
| `Esc` / `C` / `Delete` | 清除歸零 |
| `S` | 交換上下貨幣 |

## 專案結構

```text
moneyswap/
├── index.html              # 主介面與原生 <dialog> 幣別選擇／設定視窗
├── styles.css              # 暗色系主題、響應式排版與互動動畫
├── favicon.svg             # 應用程式 SVG 圖示
├── manifest.webmanifest    # PWA 設定檔
├── package.json            # 開發伺服器與單元測試腳本
├── assets/
│   └── preview.png         # 應用程式介面預覽圖
├── src/
│   ├── app.js              # 主控制器（狀態管理、DOM 綁定、快捷鍵與偏好儲存）
│   ├── calculator.js       # 計算機運算核心與數值格式化模組
│   ├── rates.js            # 即時匯率串接、快取與自訂匯率管理
│   ├── currencies.js       # 32 種世界貨幣中英文資訊與離線備援匯率
│   └── flags.js            # 圓形 SVG 國旗繪製器
└── tests/
    └── calculator.test.js  # Node 內建測試框架單元測試
```

## 本機執行與測試

本專案無需任何編譯或安裝第三方套件，直接透過靜態伺服器即可執行。

### 啟動本機預覽

```bash
npm run dev
```

啟動後於瀏覽器開啟 `http://127.0.0.1:4173/`（需安裝 Python 3，或改用任意靜態伺服器如 `npx serve .`）。

### 執行單元測試

需要 Node.js 18+（使用內建 `node:test`）：

```bash
npm test
```

## 部署方式

因為是純靜態網頁專案，可直接部署至以下任一平台（無需建置步驟，發布目錄設為根目錄 `.` 即可）：

- **GitHub Pages**：在 Repository 的 `Settings → Pages` 選擇 `Deploy from a branch`（`main` / `/ (root)`）。
- **Cloudflare Pages / Netlify / Vercel**：直接連結 GitHub Repository，Build command 留空、Output directory 設為 `.`。

## 匯率資料來源

- 主要即時匯率：[ExchangeRate-API Open Access](https://www.exchangerate-api.com/)
- 備援匯率來源：[fawazahmed0/exchange-api](https://github.com/fawazahmed0/exchange-api)（via jsDelivr）

> 匯率資訊僅供參考，實際交易請以各金融機構或換匯櫃檯牌告為準；您亦可透過內建「自訂匯率」功能手動鎖定實際換匯利率。
