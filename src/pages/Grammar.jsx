import React, { useMemo, useState } from 'react';
import { Search, CheckCircle2, Volume2, ArrowLeft, Lightbulb, AlertTriangle, ListChecks, BookOpenCheck } from 'lucide-react';
import { GRAMMAR_LESSONS, GRAMMAR_CATEGORIES } from '../data/grammar.js';
import { useStore } from '../hooks/useLearningState.jsx';
import { speak } from '../utils/speech.js';
import { PageHeader, EmptyState, ProgressBar, LevelBadge, inputCls, btnPrimary, btnGhost } from '../components/CommonComponents.jsx';

function Exercise({ ex, lessonId }) {
  const [picked, setPicked] = useState(null);
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="font-medium text-slate-800">{ex.question}</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {ex.options.map((o, i) => {
          const isRight = i === ex.answer;
          const chosen = picked === i;
          let cls = 'border-slate-200 bg-white hover:border-brand-400 hover:bg-brand-50';
          if (picked !== null && isRight) cls = 'border-emerald-500 bg-emerald-50 text-emerald-800';
          else if (picked !== null && chosen) cls = 'border-red-400 bg-red-50 text-red-700';
          return (
            <button key={i} disabled={picked !== null} onClick={() => setPicked(i)}
              className={`rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition active:scale-[0.98] ${cls}`}>{o}</button>
          );
        })}
      </div>
      {picked !== null && (
        <p className={`mt-3 rounded-lg px-3 py-2 text-sm ${picked === ex.answer ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
          {picked === ex.answer ? '✓ 回答正確！' : `✗ 正確答案：${ex.options[ex.answer]}。`} {ex.explain}
        </p>
      )}
    </div>
  );
}

function LessonDetail({ lesson, onBack }) {
  const { completedSet, completeGrammar, state } = useStore();
  const done = completedSet.has(lesson.id);
  const rate = state.settings.speechRate;
  return (
    <div className="animate-fadeUp">
      <button onClick={onBack} className={btnGhost}><ArrowLeft size={16} /> 返回課程列表</button>
      <div className="mt-4 rounded-2xl bg-white p-6 shadow-card md:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <LevelBadge level={lesson.level} />
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-500">{lesson.category} · {GRAMMAR_CATEGORIES.find((c) => c.id === lesson.category)?.zh}</span>
          {done && <span className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-600"><CheckCircle2 size={16} /> 已完成</span>}
        </div>
        <h2 className="mt-3 text-2xl font-bold text-slate-800">{lesson.title} <span className="text-lg font-medium text-slate-500">{lesson.zhTitle}</span></h2>
        <p className="mt-2 leading-relaxed text-slate-600">{lesson.intro}</p>

        <h3 className="mt-7 flex items-center gap-2 font-bold text-slate-800"><ListChecks size={19} className="text-brand-600" /> 文法規則</h3>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-slate-700">
          {lesson.rules.map((r, i) => <li key={i}>{r}</li>)}
        </ul>

        <h3 className="mt-7 flex items-center gap-2 font-bold text-slate-800"><BookOpenCheck size={19} className="text-brand-600" /> 英文例句</h3>
        <div className="mt-2 space-y-2">
          {lesson.examples.map((e, i) => (
            <div key={i} className="flex items-start justify-between gap-3 rounded-xl bg-brand-50 px-4 py-3">
              <div>
                <p className="font-medium text-slate-800">{e.en}</p>
                <p className="text-sm text-slate-500">{e.zh}</p>
              </div>
              <button onClick={() => speak(e.en, { rate })} aria-label="播放例句" className="shrink-0 rounded-full bg-white p-2 text-brand-600 shadow-sm transition hover:bg-brand-600 hover:text-white active:scale-90"><Volume2 size={16} /></button>
            </div>
          ))}
        </div>

        <h3 className="mt-7 flex items-center gap-2 font-bold text-slate-800"><AlertTriangle size={19} className="text-amber-500" /> 常見錯誤</h3>
        <ul className="mt-2 space-y-1.5">
          {lesson.mistakes.map((m, i) => <li key={i} className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">✗ {m}</li>)}
        </ul>

        <h3 className="mt-7 flex items-center gap-2 font-bold text-slate-800"><Lightbulb size={19} className="text-yellow-500" /> 重點整理</h3>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-slate-700">
          {lesson.keyPoints.map((k, i) => <li key={i}>{k}</li>)}
        </ul>

        <h3 className="mt-7 font-bold text-slate-800">章節練習</h3>
        <div className="mt-3 space-y-3">
          {lesson.exercises.map((e, i) => <Exercise key={i} ex={e} lessonId={lesson.id} />)}
        </div>

        <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
          <button onClick={() => completeGrammar(lesson.id)} disabled={done} className={btnPrimary}>
            <CheckCircle2 size={17} /> {done ? '已標記為完成' : '標記本課已完成'}
          </button>
          <button onClick={onBack} className={btnGhost}>回課程列表</button>
        </div>
      </div>
    </div>
  );
}

export default function Grammar() {
  const { completedSet } = useStore();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');
  const [selectedId, setSelectedId] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GRAMMAR_LESSONS.filter((l) => {
      if (cat !== 'All' && l.category !== cat) return false;
      if (q && !(l.title.toLowerCase().includes(q) || l.zhTitle.includes(q) || l.intro.includes(q))) return false;
      return true;
    });
  }, [query, cat]);

  const selected = GRAMMAR_LESSONS.find((l) => l.id === selectedId);
  if (selected) return <LessonDetail lesson={selected} onBack={() => setSelectedId(null)} />;

  return (
    <div>
      <PageHeader title="文法 Grammar" subtitle="從基礎名詞、動詞到進階假設語氣，共 22 堂完整課程" />
      <div className="mb-5 rounded-2xl bg-white p-4 shadow-card">
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setCat('All')} className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition active:scale-95 ${cat === 'All' ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-brand-50'}`}>全部課程</button>
          {GRAMMAR_CATEGORIES.map((c) => (
            <button key={c.id} onClick={() => setCat(c.id)} className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition active:scale-95 ${cat === c.id ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-brand-50'}`}>
              {c.zh} · {c.id}
            </button>
          ))}
        </div>
        <div className="relative mt-3">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜尋課程（例如：過去式、假設、定冠詞）…" className={`${inputCls} pl-9`} />
        </div>
        <div className="mt-4"><ProgressBar value={completedSet.size} max={GRAMMAR_LESSONS.length} color="bg-violet-500" /></div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Search} text="找不到符合條件的課程，請調整搜尋關鍵字或分類。" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((l) => {
            const done = completedSet.has(l.id);
            return (
              <button key={l.id} onClick={() => setSelectedId(l.id)} className="rounded-2xl bg-white p-5 text-left shadow-card transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg animate-fadeUp">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex gap-1.5"><LevelBadge level={l.level} /><span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">{l.category}</span></span>
                  {done && <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600"><CheckCircle2 size={15} /> 已完成</span>}
                </div>
                <div className="mt-3 text-lg font-bold text-slate-800">{l.title}</div>
                <div className="text-sm font-medium text-brand-600">{l.zhTitle}</div>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-500">{l.intro}</p>
                <div className="mt-3 text-xs text-slate-400">{l.rules.length} 條規則 · {l.examples.length} 個例句 · {l.exercises.length} 題練習</div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
