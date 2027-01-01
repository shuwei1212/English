// 教材來源與授權紀錄
// 原則：本站教材均為原創編寫；外部資源僅作教學架構參考，不複製受著作權保護的定義、詞表或例句。
// 若未來引入 CC BY 資料（如 Tatoeba），必須在此補上來源、作者與授權連結，並於網站上顯示。
export const SOURCES = [
  {
    id: 'original-content',
    name: '本站原創教材（單字、文法、例句、聽力句子與對話）',
    author: 'English Learning 專案編寫',
    type: '原創內容',
    license: '專案自有內容，僅供本站學習使用',
    description:
      '所有中文翻譯、詞性、音標、原創例句、文法解說、練習題、測驗解析與聽力台詞，皆為本專案自行撰寫與整理，未複製任何字典定義或例句。',
  },
  {
    id: 'cefr-framework',
    name: 'CEFR 與 Oxford 3000 / 5000 分級概念（僅規劃參考）',
    author: 'CEFR（歐洲語言共同參考架構）／ Oxford University Press 詞彙分級架構',
    type: '教學架構參考',
    license: '未複製受著作權保護的詞表、定義或例句',
    description:
      '本網站僅借用 CEFR 程度概念作為選字與學習順序的規劃參考。每個單字標示的 CEFR 為依本站五個程度對照的近似值（Beginner=A1、Elementary=A2、Intermediate=B1、Upper-Intermediate=B2、Advanced=C1），不是 Oxford 官方分級結果。',
  },
  {
    id: 'grammar-framework',
    name: 'British Council LearnEnglish（教學架構參考）',
    author: 'British Council',
    type: '教學架構參考',
    license: '未複製其文章、例句、圖片或測驗題目',
    description:
      '文法章節的分類與教學順序（名詞、動詞、時態、被動語態、假設語氣等）參考公開教育資源的常見架構，所有規則說明、例句、常見錯誤與練習題均為自行撰寫的繁體中文內容。',
  },
  {
    id: 'tatoeba',
    name: 'Tatoeba 例句資料庫（已整合，CC BY 2.0 FR）',
    author: 'Tatoeba 社群貢獻者（每句作者逐句保留於資料中）',
    type: '已使用',
    license: 'CC BY 2.0 FR（https://creativecommons.org/licenses/by/2.0/fr/）',
    description:
      '聽力句子中的 Tatoeba 條目（id 以 tb- 開頭）來自官方公開下載的 eng/cmn detailed TSV 與 links 資料集，經 scripts/build-public-materials.py 篩選、去重與簡繁轉換後整合。畫面上逐句顯示英文作者、中文作者與授權；音訊為個別授權，本站未下載使用任何音訊。',
  },
  {
    id: 'linguabase',
    name: 'Linguabase 詞彙熟悉度資料（已整合，CC0）',
    author: 'Linguabase 專案（IDEA.org）',
    type: '已使用',
    license: 'CC0 1.0 公共領域（https://github.com/michaeldouma/linguabase）',
    description:
      '以 vocabulary.core 的熟悉度排名作為選字依據（source = linguabase-cc0 的單字）。原始資料不含中文、CEFR 與例句，這些欄位均為本站自行編寫，單字卡上會標示來源。',
  },
  {
    id: 'wortuniversum',
    name: 'WortUniversum 分級詞彙（CC BY-SA 4.0，評估後未整合）',
    author: 'WortUniversum',
    type: '未使用',
    license: 'CC BY-SA 4.0（若引入，衍生資料須以相同方式分享）',
    description:
      '經查公開搜尋（GitHub 等）未找到可驗證授權與下載格式的公開資料集，因此本輪未整合，避免抓取授權不明內容；未來若取得官方資料集，須逐字保留來源與 BY-SA 標示後才可入庫。',
  },
  {
    id: 'wiktionary',
    name: 'Wiktionary（CC BY-SA / GFDL，評估後未整合）',
    author: 'Wiktionary 社群貢獻者',
    type: '未使用',
    license: 'CC BY-SA / GFDL 雙授權',
    description:
      'Wiktionary dump 體積龐大且需逐條保留作者與授權、遵守相同方式分享，處理成本高；本輪未整合、未抓取頁面內容。若未來引入，將以官方 dump 為來源並逐條標示。',
  },
  {
    id: 'cedict',
    name: 'CC-CEDICT 中英對照（擴充詞庫中文對照，CC BY-SA 4.0）',
    author: 'MDBG／CC-CEDICT 社群貢獻者',
    type: '已使用',
    license: 'CC BY-SA 4.0（https://creativecommons.org/licenses/by-sa/4.0/）',
    description:
      '擴充詞庫的中文對照由英文 gloss 反查 CC-CEDICT 詞頭取得，僅收錄高頻主要義項對照（其餘標示待補），衍生部分同樣以 CC BY-SA 4.0 分享並保留本署名。原始資料：https://www.mdbg.net/chinese/dictionary?page=cc-cedict',
  },
  {
    id: 'web-speech',
    name: 'Web Speech API（瀏覽器語音合成）',
    author: '使用者瀏覽器內建功能',
    type: '執行期工具',
    license: '由瀏覽器提供，無需 API Key',
    description:
      '聽力與單字發音在執行時由瀏覽器內建的 speechSynthesis 朗讀本站原創文字，不下載外部音訊、不呼叫任何需 API Key 的服務；不支援的瀏覽器會顯示提示。',
  },
];

export const SOURCES_NOTE =
  '教材來源：本站原創編寫的單字、文法與對話，及經授權整合的 Tatoeba 句子（CC BY 2.0 FR，逐句署名）與 Linguabase 詞形（CC0）；程度分級僅參考 CEFR 架構（非官方分級）。完整紀錄見 src/data/sources.js。';
