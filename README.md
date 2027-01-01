# English Learning

**Learn English, Your Way.**

個人英文學習平台（單一使用者、純前端）：單字學習、文法教學、英文測驗、聽力練習、學習進度追蹤與個人設定，全部資料保存在瀏覽器 LocalStorage，不需要會員系統或後端伺服器。

線上版（GitHub Pages）：<https://shuwei1212.github.io/English/>

## 功能總覽

| 頁面 | 功能 |
|---|---|
| 首頁 Home | 歡迎與程度、今日學習計畫（單字/文法/測驗/聽力目標進度）、累積單字與收藏數、最近測驗、每日推薦單字、快捷入口 |
| 單字 Vocabulary | 467 個核心單字（5 程度 × 10 主題，每個標示 CEFR 程度），翻卡、發音、收藏、標記已學習、搜尋與程度/主題篩選；另有 3,213 詞擴充詞庫（Linguabase CC0 排名分國小/國中/高中/升學衝刺階段，中文對照 CC-CEDICT CC BY-SA 自動對照加本站人工補譯、例句 Tatoeba CC BY，音標待補） |
| 文法 Grammar | 32 堂課程（基礎 9 / 中級 15 / 進階 8），規則、例句、常見錯誤、重點整理、章節練習、完成標記 |
| 測驗 Quiz | 英翻中、中翻英、拼字、文法、填空、聽力、隨機綜合；即時判題與中文解析、成績保存、錯題本與錯題重練 |
| 聽力 Listening | 單字/句子/對話聽力、聽音選答案、英文聽寫；Web Speech API 語音、0.75–1.5 倍速、顯示/隱藏文字；含 200 句 Tatoeba（CC BY 2.0 FR）英中句子，逐句署名 |
| 學習紀錄 Progress | 累積單字/收藏/文法/測驗次數、平均正確率、學習時間與天數、每日/每週圖表、正確率圖、完成度圓餅圖、各程度進度、錯題本 |
| 設定 Settings | 程度、每日目標、發音速度、儲存狀態、JSON 匯出/匯入（版本驗證）、清除紀錄、重設設定 |

## 本機開發

需求：Node.js 18 以上與 npm。

```bash
npm install
npm run dev      # 本機開發伺服器（預設 http://localhost:5173/）
npm run build    # 生產建置，輸出到 dist/
npm run preview  # 預覽建置結果
```

## 技術架構

- React 18 + Vite 5（JavaScript）
- React Router `HashRouter`（GitHub Pages 子路徑下不需額外伺服器設定）
- Tailwind CSS 3
- Recharts（統計圖表）
- Web Speech API（`speechSynthesis` 英文語音；不支援的瀏覽器會顯示提示）
- LocalStorage 統一資料管理（`src/utils/storage.js`，含版本 `v1`、損壞還原、匯出/匯入驗證）

## 資料夾架構

```
src/
├── components/   Navbar / Sidebar / WordCard / QuizCard / ProgressChart / CommonComponents
├── pages/        Home / Vocabulary / Grammar / Quiz / Listening / Progress / Settings
├── data/         vocabulary.js / grammar.js / quiz.js / listening.js / sources.js（教材來源與授權紀錄）
├── hooks/        useLearningState.jsx（全域學習狀態 + LocalStorage 同步）
├── utils/        storage.js / speech.js / statistics.js
├── App.jsx / main.jsx / index.css
.github/workflows/deploy.yml   GitHub Actions 自動部署到 GitHub Pages
```

## GitHub Pages 部署

採用「Deploy from a branch」模式：GitHub Actions 建置後，把 `dist/` 內容發佈到 `gh-pages` 分支，Pages 直接託管該分支的靜態檔案。

1. 專案已設定 Vite `base: '/English/'`（build 時），頁面路由使用 `HashRouter`。
2. 將程式碼 push 到 `main` 分支，`.github/workflows/deploy.yml` 會自動建置並將成果推送到 `gh-pages` 分支。
3. 在 GitHub Repository 的 **Settings → Pages → Build and deployment → Source** 選擇 **Deploy from a branch**，Branch 選擇 **`gh-pages`**、Folder **`/(root)`**，按 Save。
4. 部署完成後，網站網址為 `https://shuwei1212.github.io/English/`。

若 Repository 改名，請同步修改 `vite.config.js` 中的 `base`（改成 `/<新的 repo 名稱>/`）。

## 教材來源

- 單字、文法、例句、聽力對話與測驗題目主要為本專案原創編寫，未複製任何字典定義或詞表。
- 選字與程度規劃參考 CEFR／Oxford 分級概念；每個單字標示的 CEFR 為本站五程度的對照近似值（Beginner=A1 … Advanced=C1），非官方 Oxford 分級。
- 文法章節分類參考公開教育資源（如 British Council）的教學架構，解說文字為自行撰寫。
- Tatoeba 句子（CC BY 2.0 FR）：經 `scripts/build-public-materials.py` 自官方下載資料集篩選、去重與簡繁轉換後整合至聽力練習，每句在畫面顯示英文/中文作者署名與授權；音訊為個別授權，未下載使用。
- Linguabase 詞彙（CC0）：以 `vocabulary.core` 熟悉度排名挑選候選詞形（`source: linguabase-cc0`），中文、CEFR 與例句由本站補寫，原始資料未提供的欄位不假裝存在。
- 擴充詞庫（`scripts/build-wordbank.py`）：Linguabase 排名前 7,000 的詞（去核心已收錄與屈折形）依名次分 國小（≈300）／國中（≈2,000）／高中（≈4,500）／升學衝刺（≈7,000）四階段（本站估計，非官方課綱）；中文對照來自 CC-CEDICT（CC BY-SA 4.0）英文 gloss 反查並以 Tatoeba 中文語料詞頻把關，只收高頻主要義項，音標/詞性來源未提供故標示待補，例句來自 Tatoeba（CC BY 2.0 FR）。
- WortUniversum（CC BY-SA）與 Wiktionary（CC BY-SA/GFDL）經評估後本輪未整合，理由記錄於 `src/data/sources.js`，設定頁也有「教材來源與授權」區塊。

重新產生公開資料（需 Python 3，Tatoeba 完整流程另需 opencc 套件做簡繁轉換）：

```bash
python scripts/build-public-materials.py --linguabase   # Linguabase 候選詞（scripts/output/）
python scripts/build-public-materials.py --tatoeba      # Tatoeba 英中配對 -> src/data/tatoebaSentences.js
```

## 資料說明

- 所有學習紀錄只存放在瀏覽器 LocalStorage（key: `english-learning:v1`），不經過任何伺服器。
- 換裝置或清除瀏覽器資料前，請在「設定」頁匯出 JSON 備份，再到新裝置匯入還原。
- 每日學習計畫的完成進度依日期分開計算；跨日重新計算當日進度，過去紀錄保留在統計圖表中。
