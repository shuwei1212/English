// 統一 LocalStorage 資料管理：單一使用者、版本化、可匯出/匯入、損壞時安全還原
export const STORAGE_KEY = 'english-learning:v1';
export const DATA_VERSION = 1;

export const LEVELS = ['Beginner', 'Elementary', 'Intermediate', 'Upper-Intermediate', 'Advanced'];
export const LEVEL_ZH = {
  Beginner: '初級', Elementary: '基礎', Intermediate: '中級',
  'Upper-Intermediate': '中高級', Advanced: '進階',
};

export function defaultState() {
  return {
    version: DATA_VERSION,
    settings: {
      level: 'Beginner',
      dailyWords: 25,
      dailyGrammar: 1,
      dailyQuiz: 10,
      dailyListeningMinutes: 5,
      speechRate: 1,
    },
    learnedWords: [],        // word id[]
    learnedAt: {},           // {wordId: 'YYYY-MM-DD'} 標記已學習的日期（供測驗「今天已學習過」篩選；舊紀錄無日期者不在此表）
    favoriteWords: [],       // word id[]
    wrongBook: [],           // {key, question, correctAnswer, options, type, level, explanation, createdAt}
    completedGrammar: [],    // lesson id[]
    completedGrammarAt: {},  // {lessonId: 'YYYY-MM-DD'}
    quizRecords: [],         // {id, date, type, level, total, correct, accuracy}
    listeningRecords: [],    // {id, date, seconds, kind}
    dailyStats: {},          // { 'YYYY-MM-DD': {newWords, grammarDone, quizAnswered, listeningSeconds, studySeconds} }
    dailyWordsDefaultMigrated: true, // 新使用者預設已是 25，不需遷移
    createdAt: new Date().toISOString(),
  };
}

function toArray(v) { return Array.isArray(v) ? v : []; }

export function validateState(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  if (raw.version !== DATA_VERSION) return null;
  if (!raw.settings || typeof raw.settings !== 'object') return null;
  const d = defaultState();
  const s = { ...d.settings, ...raw.settings };
  if (!LEVELS.includes(s.level)) s.level = 'Beginner';
  s.dailyWords = clampInt(s.dailyWords, 1, 500, 25);
  s.dailyGrammar = clampInt(s.dailyGrammar, 0, 50, 1);
  s.dailyQuiz = clampInt(s.dailyQuiz, 1, 500, 10);
  s.dailyListeningMinutes = clampInt(s.dailyListeningMinutes, 0, 480, 5);
  if (![0.75, 1, 1.25, 1.5].includes(Number(s.speechRate))) s.speechRate = 1;
  const dailyStats = {};
  if (raw.dailyStats && typeof raw.dailyStats === 'object') {
    for (const [k, v] of Object.entries(raw.dailyStats)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && v && typeof v === 'object') {
        dailyStats[k] = {
          newWords: clampInt(v.newWords, 0, 99999, 0),
          grammarDone: clampInt(v.grammarDone, 0, 99999, 0),
          quizAnswered: clampInt(v.quizAnswered, 0, 999999, 0),
          listeningSeconds: clampInt(v.listeningSeconds, 0, 9999999, 0),
          studySeconds: clampInt(v.studySeconds, 0, 9999999, 0),
        };
      }
    }
  }
  const dateMap = (v) => {
    const out = {};
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      for (const [k, val] of Object.entries(v)) {
        if (typeof k === 'string' && typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val)) out[k] = val;
      }
    }
    return out;
  };
  return {
    version: DATA_VERSION,
    settings: s,
    learnedWords: [...new Set(toArray(raw.learnedWords).filter((x) => typeof x === 'string'))],
    learnedAt: dateMap(raw.learnedAt),
    favoriteWords: [...new Set(toArray(raw.favoriteWords).filter((x) => typeof x === 'string'))],
    wrongBook: toArray(raw.wrongBook).filter((x) => x && typeof x.question === 'string'),
    completedGrammar: [...new Set(toArray(raw.completedGrammar).filter((x) => typeof x === 'string'))],
    completedGrammarAt: dateMap(raw.completedGrammarAt),
    quizRecords: toArray(raw.quizRecords).filter((x) => x && typeof x.date === 'string' && typeof x.total === 'number'),
    listeningRecords: toArray(raw.listeningRecords).filter((x) => x && typeof x.date === 'string'),
    dailyStats,
    dailyWordsDefaultMigrated: raw.dailyWordsDefaultMigrated === true,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
  };
}

function clampInt(v, min, max, fallback) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const valid = validateState(parsed);
    if (!valid) {
      // 資料損壞或版本不符：備份原始字串後還原預設值，不讓網站白畫面
      try { localStorage.setItem(STORAGE_KEY + ':corrupted-backup', raw); } catch { /* ignore */ }
      return defaultState();
    }
    // 一次性遷移：舊預設值 20 的存量設定升為新預設 25；遷移後使用者自行改回 20 不會被改回來
    if (!valid.dailyWordsDefaultMigrated) {
      if (valid.settings.dailyWords === 20) valid.settings.dailyWords = 25;
      valid.dailyWordsDefaultMigrated = true;
      saveState(valid);
    }
    return valid;
  } catch {
    return defaultState();
  }
}

export function saveState(state) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); return true; }
  catch { return false; } // 儲存空間不足等情況：不拋錯中斷操作
}

export function exportJSON(state) {
  return JSON.stringify({ app: 'english-learning', exportedAt: new Date().toISOString(), data: state }, null, 2);
}

/** 回傳 {ok:true, state} 或 {ok:false, error}；失敗時呼叫端不得覆蓋現有資料 */
export function parseImport(text) {
  let parsed;
  try { parsed = JSON.parse(text); }
  catch { return { ok: false, error: '檔案不是有效的 JSON 格式。' }; }
  const data = parsed && parsed.data ? parsed.data : parsed;
  if (!data || typeof data !== 'object') return { ok: false, error: '資料格式錯誤：找不到學習資料。' };
  if (data.version !== DATA_VERSION) {
    return { ok: false, error: `資料版本不符（檔案版本：${data.version ?? '未知'}，本網站版本：${DATA_VERSION}）。為保護你的紀錄，已停止匯入。` };
  }
  const valid = validateState(data);
  if (!valid) return { ok: false, error: '資料格式錯誤或已損壞，為保護你的紀錄，已停止匯入。' };
  return { ok: true, state: valid };
}

export function storageSizeBytes() {
  try { const v = localStorage.getItem(STORAGE_KEY); return v ? new Blob([v]).size : 0; }
  catch { return 0; }
}
