// 依實際紀錄計算統計，不使用假資料
export function dateKey(d = new Date()) {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function lastNDays(n, dailyStats = {}) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const k = dateKey(d);
    const s = dailyStats[k] || {};
    out.push({
      date: k,
      label: `${d.getMonth() + 1}/${d.getDate()}`,
      studyMinutes: Math.round(((s.studySeconds || 0) + (s.listeningSeconds || 0)) / 60),
      newWords: s.newWords || 0,
      quizAnswered: s.quizAnswered || 0,
      grammarDone: s.grammarDone || 0,
      listeningMinutes: Math.round((s.listeningSeconds || 0) / 60),
    });
  }
  return out;
}

export function todayStats(dailyStats = {}) { return dailyStats[dateKey()] || { newWords: 0, grammarDone: 0, quizAnswered: 0, listeningSeconds: 0, studySeconds: 0 }; }

export function quizTotals(records = []) {
  const totalQuestions = records.reduce((a, r) => a + (r.total || 0), 0);
  const correct = records.reduce((a, r) => a + (r.correct || 0), 0);
  return {
    attempts: records.length,
    totalQuestions, correct,
    accuracy: totalQuestions ? Math.round((correct / totalQuestions) * 100) : 0,
  };
}

export function totalStudyMinutes(state) {
  const sum = Object.values(state.dailyStats || {}).reduce((a, s) => a + (s.studySeconds || 0) + (s.listeningSeconds || 0), 0);
  return Math.round(sum / 60);
}

export function studyDayCount(state) { return Object.keys(state.dailyStats || {}).length; }

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function pickRandom(arr, n) { return shuffle(arr).slice(0, Math.max(0, n)); }

// 每日推薦單字：依日期決定，同一天不變、隔天不同
export function dailyWord(list, date = new Date()) {
  if (!list.length) return null;
  const seed = date.getFullYear() * 372 + (date.getMonth() + 1) * 31 + date.getDate();
  return list[seed % list.length];
}

export function formatMinutes(sec) {
  const m = Math.round((sec || 0) / 60);
  if (m < 60) return `${m} 分鐘`;
  return `${Math.floor(m / 60)} 小時 ${m % 60} 分鐘`;
}
