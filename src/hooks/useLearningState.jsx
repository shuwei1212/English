import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { loadState, saveState, defaultState, parseImport, exportJSON } from '../utils/storage.js';
import { dateKey } from '../utils/statistics.js';

function yesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return dateKey(d);
}

const Ctx = createContext(null);
export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore must be used within StoreProvider');
  return v;
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(() => loadState());
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => { saveState(state); }, [state]);

  const mutate = useCallback((fn) => setState((s) => fn(structuredClone(s))), []);

  const addActivity = useCallback((patch) => {
    mutate((s) => {
      const k = dateKey();
      s.dailyStats[k] = s.dailyStats[k] || { newWords: 0, grammarDone: 0, quizAnswered: 0, listeningSeconds: 0, studySeconds: 0 };
      for (const [key, v] of Object.entries(patch)) s.dailyStats[k][key] = (s.dailyStats[k][key] || 0) + v;
      return s;
    });
  }, [mutate]);

  const api = useMemo(() => ({
    state,
    learnedSet: new Set(state.learnedWords),
    favoriteSet: new Set(state.favoriteWords),
    completedSet: new Set(state.completedGrammar),
    learnedTodaySet: new Set(Object.entries(state.learnedAt || {}).filter(([, d]) => d === dateKey()).map(([id]) => id)),
    completedTodaySet: new Set(Object.entries(state.completedGrammarAt || {}).filter(([, d]) => d === dateKey()).map(([id]) => id)),
    learnedYesterdaySet: new Set(Object.entries(state.learnedAt || {}).filter(([, d]) => d === yesterdayKey()).map(([id]) => id)),
    completedYesterdaySet: new Set(Object.entries(state.completedGrammarAt || {}).filter(([, d]) => d === yesterdayKey()).map(([id]) => id)),

    updateSettings(patch) { mutate((s) => { s.settings = { ...s.settings, ...patch }; return s; }); },

    toggleFavorite(id) {
      mutate((s) => {
        s.favoriteWords = s.favoriteWords.includes(id)
          ? s.favoriteWords.filter((x) => x !== id) : [...s.favoriteWords, id];
        return s;
      });
    },

    toggleLearned(id) {
      const wasLearned = stateRef.current.learnedWords.includes(id);
      mutate((s) => {
        s.learnedAt = s.learnedAt || {};
        if (s.learnedWords.includes(id)) {
          s.learnedWords = s.learnedWords.filter((x) => x !== id);
          delete s.learnedAt[id];
        } else {
          s.learnedWords = [...s.learnedWords, id];
          s.learnedAt[id] = dateKey();
        }
        return s;
      });
      if (!wasLearned) addActivity({ newWords: 1 });
    },

    markLearned(id) {
      if (stateRef.current.learnedWords.includes(id)) return;
      mutate((s) => {
        if (!s.learnedWords.includes(id)) s.learnedWords = [...s.learnedWords, id];
        s.learnedAt = s.learnedAt || {};
        s.learnedAt[id] = dateKey();
        return s;
      });
      addActivity({ newWords: 1 });
    },

    completeGrammar(id) {
      if (stateRef.current.completedGrammar.includes(id)) return;
      mutate((s) => {
        if (!s.completedGrammar.includes(id)) s.completedGrammar = [...s.completedGrammar, id];
        s.completedGrammarAt = s.completedGrammarAt || {};
        s.completedGrammarAt[id] = dateKey();
        return s;
      });
      addActivity({ grammarDone: 1 });
    },

    addQuizRecord(rec) {
      mutate((s) => { s.quizRecords = [{ id: `${Date.now()}`, date: new Date().toISOString(), ...rec }, ...s.quizRecords].slice(0, 500); return s; });
      addActivity({ quizAnswered: rec.total || 0 });
    },

    addWrongItems(items) {
      if (!items.length) return;
      mutate((s) => {
        const keys = new Set(s.wrongBook.map((w) => w.key));
        for (const it of items) if (!keys.has(it.key)) { s.wrongBook = [it, ...s.wrongBook]; keys.add(it.key); }
        s.wrongBook = s.wrongBook.slice(0, 500);
        return s;
      });
    },

    removeWrong(key) { mutate((s) => { s.wrongBook = s.wrongBook.filter((w) => w.key !== key); return s; }); },
    clearWrongBook() { mutate((s) => { s.wrongBook = []; return s; }); },

    addListeningRecord(seconds, kind) {
      const sec = Math.round(seconds);
      if (sec <= 0) return;
      mutate((s) => { s.listeningRecords = [{ id: `${Date.now()}`, date: new Date().toISOString(), seconds: sec, kind }, ...s.listeningRecords].slice(0, 1000); return s; });
      addActivity({ listeningSeconds: sec });
    },

    exportData() { return exportJSON(stateRef.current); },

    importData(text) {
      const res = parseImport(text);
      if (!res.ok) return res;
      setState(res.state);
      return { ok: true };
    },

    clearRecords() {
      mutate((s) => {
        const keep = s.settings;
        return { ...defaultState(), settings: keep, createdAt: s.createdAt };
      });
    },

    resetSettings() {
      mutate((s) => { s.settings = defaultState().settings; return s; });
    },

    replaceAll(next) { setState(next); },
  }), [state, mutate, addActivity]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
