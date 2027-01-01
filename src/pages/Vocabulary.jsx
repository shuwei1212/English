import React, { useMemo, useState } from 'react';
import { Search, Star, CheckCircle2, BookOpen } from 'lucide-react';
import { VOCABULARY, THEMES, THEME_ZH } from '../data/vocabulary.js';
import { LEVELS, LEVEL_ZH } from '../utils/storage.js';
import { useStore } from '../hooks/useLearningState.jsx';
import WordCard from '../components/WordCard.jsx';
import { PageHeader, EmptyState, ProgressBar, inputCls, selectCls } from '../components/CommonComponents.jsx';

const TABS = [
  { id: 'all', label: '全部單字', icon: BookOpen },
  { id: 'fav', label: '我的收藏', icon: Star },
  { id: 'learned', label: '已學習', icon: CheckCircle2 },
  { id: 'new', label: '尚未學習', icon: BookOpen },
];

export default function Vocabulary() {
  const { state, learnedSet, favoriteSet } = useStore();
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('All');
  const [theme, setTheme] = useState('All');
  const [tab, setTab] = useState('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VOCABULARY.filter((v) => {
      if (tab === 'fav' && !favoriteSet.has(v.id)) return false;
      if (tab === 'learned' && !learnedSet.has(v.id)) return false;
      if (tab === 'new' && learnedSet.has(v.id)) return false;
      if (level !== 'All' && v.level !== level) return false;
      if (theme !== 'All' && v.theme !== theme) return false;
      if (q && !(v.word.toLowerCase().includes(q) || v.chinese.includes(q) || v.example.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [query, level, theme, tab, learnedSet, favoriteSet]);

  return (
    <div>
      <PageHeader title="單字學習 Vocabulary" subtitle={`共 ${VOCABULARY.length} 個單字 · 點按卡片翻面查看中文與例句`}>
        <span className="rounded-full bg-brand-50 px-3 py-1.5 text-sm font-semibold text-brand-700">
          已學習 {learnedSet.size} · 收藏 {favoriteSet.size}
        </span>
      </PageHeader>

      <div className="mb-5 rounded-2xl bg-white p-4 shadow-card">
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition active:scale-95 ${tab === t.id ? 'bg-brand-600 text-white shadow' : 'bg-slate-100 text-slate-600 hover:bg-brand-50 hover:text-brand-700'}`}>
              <t.icon size={16} /> {t.label}
            </button>
          ))}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <label className="relative md:col-span-1">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜尋英文、中文或例句…" className={`${inputCls} pl-9`} />
          </label>
          <select value={level} onChange={(e) => setLevel(e.target.value)} className={selectCls} aria-label="程度篩選">
            <option value="All">全部程度</option>
            {LEVELS.map((l) => <option key={l} value={l}>{l}（{LEVEL_ZH[l]}）</option>)}
          </select>
          <select value={theme} onChange={(e) => setTheme(e.target.value)} className={selectCls} aria-label="主題篩選">
            <option value="All">全部主題</option>
            {THEMES.map((t) => <option key={t} value={t}>{t}（{THEME_ZH[t]}）</option>)}
          </select>
        </div>
        <div className="mt-4">
          <ProgressBar value={learnedSet.size} max={VOCABULARY.length} color="bg-emerald-500" />
        </div>
        <p className="mt-2 text-sm text-slate-500">目前顯示 <b className="text-slate-700">{filtered.length}</b> 個單字</p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Search} text={tab === 'fav' ? '還沒有收藏的單字。翻開單字卡後點選星號即可收藏。' : tab === 'learned' ? '還沒有已學習的單字，翻開卡片後標記「已學習」吧。' : '找不到符合條件的單字，請調整搜尋或篩選條件。'} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((v) => <WordCard key={v.id} word={v} />)}
        </div>
      )}
    </div>
  );
}
