import React, { useEffect, useMemo, useState } from 'react';
import { Search, Star, CheckCircle2, BookOpen, Volume2, Database, LayoutGrid } from 'lucide-react';
import { speak } from '../utils/speech.js';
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

const STAGES = ['國小', '國中', '高中', '升學衝刺'];
const CEFR_ORDER = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4 };
const CEFR_LIST = ['A1', 'A2', 'B1', 'B2', 'C1'];

function AllWordsView() {
  const { state, learnedSet, favoriteSet, toggleFavorite, toggleLearned } = useStore();
  const [bank, setBank] = useState(null);
  const [query, setQuery] = useState('');
  const [cefr, setCefr] = useState('All');
  const [origin, setOrigin] = useState('All');
  const [showCount, setShowCount] = useState(60);

  useEffect(() => {
    let alive = true;
    import('../data/wordBank.js').then((m) => { if (alive) setBank(m.WORD_BANK); });
    return () => { alive = false; };
  }, []);

  const all = useMemo(() => {
    if (!bank) return null;
    const core = VOCABULARY.map((v) => ({
      id: v.id, word: v.word, chinese: v.chinese, cefr: v.cefr, ipa: v.ipa, pos: v.partOfSpeech,
      example: v.example, exampleZh: v.exampleZh, author: null, origin: '核心', tier: v.level, rank: null,
    }));
    const ext = bank.map((w) => ({
      id: w.id, word: w.word, chinese: w.chinese, cefr: w.cefr, ipa: w.ipa, pos: w.partOfSpeech,
      example: w.example, exampleZh: w.exampleZh, author: w.example ? `Tatoeba @${w.exampleAuthor}` : null,
      origin: '擴充', tier: w.stage, rank: w.familiarityRank,
    }));
    return [...core, ...ext];
  }, [bank]);

  const filtered = useMemo(() => {
    if (!all) return [];
    const q = query.trim().toLowerCase();
    return all
      .filter((w) => {
        if (origin !== 'All' && w.origin !== origin) return false;
        if (cefr !== 'All' && w.cefr !== cefr) return false;
        if (q && !(w.word.toLowerCase().includes(q) || (w.chinese && w.chinese.includes(q)) || (w.example && w.example.toLowerCase().includes(q)))) return false;
        return true;
      })
      .sort((a, b) => (CEFR_ORDER[a.cefr] - CEFR_ORDER[b.cefr]) || a.word.localeCompare(b.word));
  }, [all, query, cefr, origin]);

  if (!all) return <EmptyState icon={Database} text="全部單字載入中（核心單字 + 擴充詞庫）…" />;

  const chip = (active) => `rounded-xl px-3.5 py-2 text-sm font-semibold transition active:scale-95 ${active ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-brand-50'}`;

  return (
    <div>
      <div className="mb-4 rounded-2xl border border-brand-100 bg-brand-50 px-5 py-4 text-sm leading-relaxed text-brand-900">
        <b>全部單字（{all.length} 個）</b>：核心單字（本站編寫，467 個，含音標/詞性/例句）與擴充詞庫（{bank.length} 個，Linguabase CC0 排名分級）合併檢視，不用再分開找。
        卡片會標明「核心」或「擴充」來源；擴充詞庫的中文為 CC-CEDICT 自動對照（可能不精確，待補者會標示），音標/詞性待補者可用喇叭聽發音。
      </div>
      <div className="mb-5 rounded-2xl bg-white p-4 shadow-card">
        <div className="flex flex-wrap gap-2">
          <button onClick={() => { setOrigin('All'); setShowCount(60); }} className={chip(origin === 'All')}>全部來源</button>
          <button onClick={() => { setOrigin('核心'); setShowCount(60); }} className={chip(origin === '核心')}>核心單字（{VOCABULARY.length}）</button>
          <button onClick={() => { setOrigin('擴充'); setShowCount(60); }} className={chip(origin === '擴充')}>擴充詞庫（{bank.length}）</button>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          <button onClick={() => { setCefr('All'); setShowCount(60); }} className={chip(cefr === 'All')}>全部程度</button>
          {CEFR_LIST.map((c) => (
            <button key={c} onClick={() => { setCefr(c); setShowCount(60); }} className={chip(cefr === c)}>CEFR {c}</button>
          ))}
        </div>
        <label className="relative mt-3 block">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(e) => { setQuery(e.target.value); setShowCount(60); }} placeholder="一次搜尋核心＋擴充（英文、中文或例句）…" className={`${inputCls} pl-9`} />
        </label>
        <p className="mt-2 text-sm text-slate-500">符合條件 <b className="text-slate-700">{filtered.length}</b> 個（依 CEFR 與字母排序，顯示前 {Math.min(showCount, filtered.length)} 個）</p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Search} text="找不到符合條件的單字，請調整搜尋、來源或程度篩選。" />
      ) : (
        <>
          <div className="grid gap-3 md:grid-cols-2">
            {filtered.slice(0, showCount).map((w) => {
              const learned = learnedSet.has(w.id);
              const fav = favoriteSet.has(w.id);
              return (
                <div key={w.id} className="rounded-2xl bg-white p-4 shadow-card">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-lg font-bold text-slate-800">{w.word}</span>
                      <span className={`ml-2 rounded-full px-2 py-0.5 text-xs font-semibold ${w.origin === '核心' ? 'bg-emerald-100 text-emerald-700' : 'bg-brand-50 text-brand-700'}`}>{w.origin}</span>
                      <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">{w.tier} · CEFR {w.cefr}</span>
                    </div>
                    <div className="flex shrink-0 gap-1.5">
                      <button onClick={() => speak(w.word, { rate: state.settings.speechRate })} className="rounded-full bg-brand-600 p-2 text-white transition hover:bg-brand-700 active:scale-90" aria-label="播放發音"><Volume2 size={16} /></button>
                      <button onClick={() => toggleFavorite(w.id)} className={`rounded-full p-2 transition active:scale-90 ${fav ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-400 hover:text-amber-500'}`} aria-label="收藏"><Star size={16} fill={fav ? 'currentColor' : 'none'} /></button>
                      <button onClick={() => toggleLearned(w.id)} className={`rounded-full p-2 transition active:scale-90 ${learned ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-400 hover:text-emerald-600'}`} aria-label="標記已學習"><CheckCircle2 size={16} /></button>
                    </div>
                  </div>
                  <div className="mt-1 text-xs text-slate-400">
                    {w.ipa ? `${w.ipa} · ${w.pos}` : '音標待補 · 詞性待補'}{w.rank ? ` · 熟悉度 #${w.rank}` : ''}
                  </div>
                  <div className="mt-1 text-slate-700">
                    {w.chinese ? <span className="font-semibold">{w.chinese}</span> : <span className="text-sm text-amber-600">中文對照待補</span>}
                  </div>
                  {w.example && (
                    <div className="mt-2 rounded-xl bg-slate-50 px-3 py-2">
                      <p className="text-sm text-slate-700">{w.example}<span className="text-slate-500">（{w.exampleZh}）</span></p>
                      {w.author && <p className="mt-0.5 text-xs text-slate-400">例句來源：{w.author}（CC BY 2.0 FR）</p>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {showCount < filtered.length && (
            <div className="mt-5 text-center">
              <button onClick={() => setShowCount((c) => c + 60)} className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 active:scale-95">顯示更多（剩餘 {filtered.length - showCount} 個）</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function WordBankView() {
  const { state, learnedSet, favoriteSet, toggleFavorite, toggleLearned } = useStore();
  const [bank, setBank] = useState(null);
  const [query, setQuery] = useState('');
  const [stage, setStage] = useState('All');
  const [showCount, setShowCount] = useState(60);

  useEffect(() => {
    let alive = true;
    import('../data/wordBank.js').then((m) => { if (alive) setBank(m.WORD_BANK); });
    return () => { alive = false; };
  }, []);

  const filtered = useMemo(() => {
    if (!bank) return [];
    const q = query.trim().toLowerCase();
    return bank.filter((w) => {
      if (stage !== 'All' && w.stage !== stage) return false;
      if (q && !(w.word.includes(q) || (w.chinese && w.chinese.includes(q)) || (w.example && w.example.toLowerCase().includes(q)))) return false;
      return true;
    });
  }, [bank, query, stage]);

  if (!bank) return <EmptyState icon={Database} text="擴充詞庫載入中…" />;

  const stageCounts = Object.fromEntries(STAGES.map((s) => [s, bank.filter((w) => w.stage === s).length]));

  return (
    <div>
      <div className="mb-4 rounded-2xl border border-brand-100 bg-brand-50 px-5 py-4 text-sm leading-relaxed text-brand-900">
        <b>擴充詞庫（{bank.length} 詞）</b>：詞形與排名來自 Linguabase（CC0），依熟悉度分成國小（約前 300）／國中（約前 2,000）／高中（約前 4,500）／升學衝刺（約前 7,000）階段（本站估計，非官方課綱）。
        中文對照由 CC-CEDICT（CC BY-SA 4.0）自動對照，僅收錄高頻主要義項，<b>可能不完全精確</b>；無對照者顯示「待補」。例句來自 Tatoeba（CC BY 2.0 FR）。音標/詞性來源未提供，顯示「待補」，請用右側喇叭聽發音。
      </div>
      <div className="mb-5 rounded-2xl bg-white p-4 shadow-card">
        <div className="flex flex-wrap gap-2">
          <button onClick={() => { setStage('All'); setShowCount(60); }} className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition active:scale-95 ${stage === 'All' ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-brand-50'}`}>全部階段（{bank.length}）</button>
          {STAGES.map((s) => (
            <button key={s} onClick={() => { setStage(s); setShowCount(60); }} className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition active:scale-95 ${stage === s ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-brand-50'}`}>{s}（{stageCounts[s]}）</button>
          ))}
        </div>
        <label className="relative mt-3 block">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(e) => { setQuery(e.target.value); setShowCount(60); }} placeholder="搜尋擴充詞庫（英文、中文對照或例句）…" className={`${inputCls} pl-9`} />
        </label>
        <p className="mt-2 text-sm text-slate-500">符合條件 <b className="text-slate-700">{filtered.length}</b> 個（依熟悉度排名顯示前 {Math.min(showCount, filtered.length)} 個）</p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Search} text="找不到符合條件的詞，請調整搜尋或階段。" />
      ) : (
        <>
          <div className="grid gap-3 md:grid-cols-2">
            {filtered.slice(0, showCount).map((w) => {
              const learned = learnedSet.has(w.id);
              const fav = favoriteSet.has(w.id);
              return (
                <div key={w.id} className="rounded-2xl bg-white p-4 shadow-card">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-lg font-bold text-slate-800">{w.word}</span>
                      <span className="ml-2 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">{w.stage} · CEFR {w.cefr}</span>
                      <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">熟悉度 #{w.familiarityRank}</span>
                    </div>
                    <div className="flex shrink-0 gap-1.5">
                      <button onClick={() => speak(w.word, { rate: state.settings.speechRate })} className="rounded-full bg-brand-600 p-2 text-white transition hover:bg-brand-700 active:scale-90" aria-label="播放發音"><Volume2 size={16} /></button>
                      <button onClick={() => toggleFavorite(w.id)} className={`rounded-full p-2 transition active:scale-90 ${fav ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-400 hover:text-amber-500'}`} aria-label="收藏"><Star size={16} fill={fav ? 'currentColor' : 'none'} /></button>
                      <button onClick={() => toggleLearned(w.id)} className={`rounded-full p-2 transition active:scale-90 ${learned ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-400 hover:text-emerald-600'}`} aria-label="標記已學習"><CheckCircle2 size={16} /></button>
                    </div>
                  </div>
                  <div className="mt-1.5 text-slate-700">
                    {w.chinese ? <><span className="font-semibold">{w.chinese}</span><span className="ml-1 text-xs text-slate-400">（{w.chineseSource}）</span></> : <span className="text-sm text-amber-600">中文對照待補（來源未提供自動對照）</span>}
                    <span className="ml-2 text-xs text-slate-400">音標待補 · 詞性待補</span>
                  </div>
                  {w.example && (
                    <div className="mt-2 rounded-xl bg-slate-50 px-3 py-2">
                      <p className="text-sm text-slate-700">{w.example}<span className="text-slate-500">（{w.exampleZh}）</span></p>
                      <p className="mt-0.5 text-xs text-slate-400">例句：Tatoeba CC BY 2.0 FR（@{w.exampleAuthor}／中文 @{w.exampleTransAuthor}）</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {showCount < filtered.length && (
            <div className="mt-5 text-center">
              <button onClick={() => setShowCount((c) => c + 60)} className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 active:scale-95">顯示更多（剩餘 {filtered.length - showCount} 個）</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function Vocabulary() {
  const { state, learnedSet, favoriteSet } = useStore();
  const [mode, setMode] = useState('all');
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('All');
  const [theme, setTheme] = useState('All');
  const [tab, setTab] = useState('all');
  const coreLearned = VOCABULARY.filter((v) => learnedSet.has(v.id)).length;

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
      <PageHeader title="單字學習 Vocabulary" subtitle={mode === 'all' ? '全部單字統一檢視：核心單字 + 擴充詞庫，一次搜尋全部' : mode === 'bank' ? '擴充詞庫：依熟悉度排名分階段的公開詞彙' : `核心單字 ${VOCABULARY.length} 個 · 點按卡片翻面查看中文與例句`}>
        <span className="rounded-full bg-brand-50 px-3 py-1.5 text-sm font-semibold text-brand-700">
          核心已學習 {coreLearned} · 收藏 {favoriteSet.size}
        </span>
        <span className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          <button onClick={() => setMode('all')} className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-bold transition active:scale-95 ${mode === 'all' ? 'bg-brand-600 text-white' : 'text-slate-500 hover:bg-brand-50'}`}><LayoutGrid size={15} /> 全部</button>
          <button onClick={() => setMode('core')} className={`rounded-lg px-3 py-1.5 text-sm font-bold transition active:scale-95 ${mode === 'core' ? 'bg-brand-600 text-white' : 'text-slate-500 hover:bg-brand-50'}`}>核心單字</button>
          <button onClick={() => setMode('bank')} className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-bold transition active:scale-95 ${mode === 'bank' ? 'bg-brand-600 text-white' : 'text-slate-500 hover:bg-brand-50'}`}><Database size={15} /> 擴充詞庫</button>
        </span>
      </PageHeader>

      {mode === 'bank' ? (
        <WordBankView />
      ) : mode === 'all' ? (
        <AllWordsView />
      ) : (
        <>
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
          <ProgressBar value={coreLearned} max={VOCABULARY.length} color="bg-emerald-500" />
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
        </>
      )}
    </div>
  );
}
