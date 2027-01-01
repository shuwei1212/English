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
    name: 'Tatoeba 例句資料庫',
    author: 'Tatoeba 社群貢獻者',
    type: '未使用',
    license: '目前未使用',
    description:
      '本網站目前未使用 Tatoeba（CC BY）資料，因此無 CC BY 署名義務。若未來引入，必須在本頁補上資料來源、原作者與 CC BY 授權連結，並在網站畫面上顯示署名。',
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
  '教材來源：單字、文法、例句、聽力與測驗均為本站原創編寫；程度分級僅參考 CEFR 架構（非官方分級）。未使用 Tatoeba 等 CC BY 資料，無需額外署名。完整紀錄見 src/data/sources.js。';
