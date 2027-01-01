import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, RotateCcw, Volume2, CheckCircle2, XCircle, Trophy, BookX, ChevronRight } from 'lucide-react';
import { buildQuestions, QUIZ_TYPES } from '../data/quiz.js';
import { VOCABULARY } from '../data/vocabulary.js';
import { GRAMMAR_LESSONS } from '../data/grammar.js';
import { LEVELS, LEVEL_ZH } from '../utils/storage.js';
import { useStore } from '../hooks/useLearningState.jsx';
import { speak, stopSpeech } from '../utils/speech.js';
import { PageHeader, EmptyState, ProgressBar, btnPrimary, btnGhost, selectCls, inputCls } from '../components/CommonComponents.jsx';
import QuizSummaryCard from '../components/QuizCard.jsx';

const TYPE_LABEL = Object.fromEntries(QUIZ_TYPES.map((t) => [t.id, t.label]));

export default function Quiz() {
  const store = useStore();
  const { state, addQuizRecord, addWrongItems } = store;
  const [mode, setMode] = useState('setup'); // setup | playing | result
  const [type, setType] = useState('vocab-en-zh');
  const [level, setLevel] = useState(state.settings.level);
  const [scope, setScope] = useState('all'); // all | learned | today
  const [count, setCount] = useState(10);
  const [questions, setQuestions] = useState([]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [input, setInput] = useState('');
  const [checked, setChecked] = useState(false);
  const [results, setResults] = useState([]); // boolean[]
  const [quizTypeLabel, setQuizTypeLabel] = useState('');
  const [fromWrong, setFromWrong] = useState(false);

  const current = questions[idx];
  const total = questions.length;
  const correctCount = results.filter(Boolean).length;

  const start = (qs, label, isWrong = false) => {
    if (!qs.length) return;
    stopSpeech();
    setQuestions(qs); setIdx(0); setPicked(null); setInput(''); setChecked(false);
    setResults([]); setQuizTypeLabel(label); setFromWrong(isWrong); setMode('playing');
  };

  const scopeOpts = {
    scope,
    learnedSet: store.learnedSet,
    learnedTodaySet: store.learnedTodaySet,
    learnedYesterdaySet: store.learnedYesterdaySet,
    completedSet: store.completedSet,
    completedTodaySet: store.completedTodaySet,
    completedYesterdaySet: store.completedYesterdaySet,
  };
  const SCOPE_LABEL = { all: '全部單字', learned: '已學習過', today: '今天已學習過', yesterday: '昨天學習過' };

  // 目前選擇（題型＋程度）下各範圍可用題目數，顯示在設定區並控制開始按鈕
  const poolCount = (() => {
    if (type === 'grammar') {
      const lessons = GRAMMAR_LESSONS.filter((l) => level === 'All' || l.level === level);
      if (scope === 'learned') return lessons.filter((l) => store.completedSet.has(l.id)).reduce((a, l) => a + l.exercises.length, 0);
      if (scope === 'today') return lessons.filter((l) => store.completedTodaySet.has(l.id)).reduce((a, l) => a + l.exercises.length, 0);
      if (scope === 'yesterday') return lessons.filter((l) => store.completedYesterdaySet.has(l.id)).reduce((a, l) => a + l.exercises.length, 0);
      return lessons.reduce((a, l) => a + l.exercises.length, 0);
    }
    const pool = VOCABULARY.filter((v) => level === 'All' || v.level === level);
    if (scope === 'learned') return pool.filter((v) => store.learnedSet.has(v.id)).length;
    if (scope === 'today') return pool.filter((v) => store.learnedTodaySet.has(v.id)).length;
    if (scope === 'yesterday') return pool.filter((v) => store.learnedYesterdaySet.has(v.id)).length;
    return pool.length;
  })();

  const startNormal = () => start(
    buildQuestions(type, level, count, scopeOpts),
    `${TYPE_LABEL[type]} · ${level}${scope !== 'all' ? ` · ${SCOPE_LABEL[scope]}` : ''}`,
  );
  const startWrong = () => {
    const qs = state.wrongBook.map((w) => ({
      key: w.key, kind: w.kind || 'choice', type: w.type, question: w.question,
      options: w.options, answer: w.answer, correctText: w.correctText,
      explanation: w.explanation, speakText: w.speakText,
    }));
    start(qs.filter((q) => q.options ? q.options.length > 1 : true), '錯題練習', true);
  };

  const isCorrect = () => {
    if (!current) return false;
    if (current.kind === 'input') return input.trim().toLowerCase() === String(current.answer).toLowerCase();
    return picked === current.answer;
  };

  const submit = () => {
    if (checked) return;
    const ok = current.kind === 'input' ? input.trim() !== '' : picked !== null;
    if (!ok) return;
    const right = isCorrect();
    setResults((r) => [...r, right]);
    setChecked(true);
    if (!right) {
      addWrongItems([{
        key: `wrong-${current.type}-${current.correctText}-${String(current.question).slice(0, 48)}`, kind: current.kind, type: 'quiz', question: current.question,
        options: current.options, answer: current.answer, correctText: current.correctText,
        explanation: current.explanation, speakText: current.speakText,
        createdAt: new Date().toISOString(),
      }]);
    }
  };

  const next = () => {
    if (idx + 1 >= total) {
      const correct = results.filter(Boolean).length;
      addQuizRecord({ type: quizTypeLabel, level: fromWrong ? 'WrongBook' : level, total, correct, accuracy: total ? Math.round((correct / total) * 100) : 0 });
      stopSpeech();
      setMode('result');
    } else {
      setIdx(idx + 1); setPicked(null); setInput(''); setChecked(false);
    }
  };

  const playCurrent = () => { if (current?.speakText) speak(current.speakText, { rate: state.settings.speechRate }); };

  if (mode === 'setup') {
    return (
      <div>
        <PageHeader title="英文測驗 Quiz" subtitle="選擇題型、程度與題目數量，答錯的題目會自動加入錯題本">
          <Link to="/progress" className={btnGhost}>查看測驗紀錄</Link>
        </PageHeader>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            <div className="grid gap-3 sm:grid-cols-2">
              {QUIZ_TYPES.map((t) => (
                <button key={t.id} onClick={() => setType(t.id)}
                  className={`rounded-2xl p-4 text-left shadow-card transition active:scale-[0.98] ${type === t.id ? 'bg-brand-600 text-white' : 'bg-white hover:ring-2 hover:ring-brand-200'}`}>
                  <div className={`font-bold ${type === t.id ? 'text-white' : 'text-slate-800'}`}>{t.label}</div>
                  <div className={`mt-0.5 text-sm ${type === t.id ? 'text-brand-100' : 'text-slate-500'}`}>{t.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <aside className="h-fit rounded-2xl bg-white p-6 shadow-card">
            <h2 className="font-bold text-slate-800">測驗設定</h2>
            <label className="mt-4 block text-sm font-medium text-slate-600">英文程度
              <select value={level} onChange={(e) => setLevel(e.target.value)} className={`${selectCls} mt-1.5`}>
                <option value="All">全部程度（混合）</option>
                {LEVELS.map((l) => <option key={l} value={l}>{l}（{LEVEL_ZH[l]}）</option>)}
              </select>
            </label>
            <div className="mt-4">
              <span className="block text-sm font-medium text-slate-600">題目範圍</span>
              <div className="mt-1.5 grid grid-cols-4 gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
                {[
                  { id: 'all', label: '全部單字' },
                  { id: 'learned', label: type === 'grammar' ? '已完成章節' : '已學習過' },
                  { id: 'today', label: type === 'grammar' ? '今天完成' : '今天學習過' },
                  { id: 'yesterday', label: type === 'grammar' ? '昨天完成' : '昨天學習過' },
                ].map((o) => (
                  <button key={o.id} onClick={() => setScope(o.id)}
                    className={`rounded-lg px-2 py-2 text-xs font-bold transition active:scale-95 ${scope === o.id ? 'bg-brand-600 text-white shadow' : 'text-slate-600 hover:bg-white'}`}>{o.label}</button>
                ))}
              </div>
              <p className="mt-1.5 text-xs text-slate-400">
                {scope === 'all' && `依上方程度出題（${level === 'All' ? '全部程度' : level}）`}
                {scope === 'learned' && (type === 'grammar' ? `只考已完成章節的練習題（此程度共 ${poolCount} 題）` : `只考你已標記學習過的單字（此程度共 ${poolCount} 個）`)}
                {scope === 'today' && (type === 'grammar' ? `只考今天完成的章節（共 ${poolCount} 題）` : `只考今天標記學習過的單字（共 ${poolCount} 個）`)}
                {scope === 'yesterday' && (type === 'grammar' ? `只考昨天完成的章節，隔天複習（共 ${poolCount} 題）` : `只考昨天標記學習過的單字，隔天複習（共 ${poolCount} 個）`)}
              </p>
            </div>
            <label className="mt-4 block text-sm font-medium text-slate-600">題目數量
              <select value={count} onChange={(e) => setCount(Number(e.target.value))} className={`${selectCls} mt-1.5`}>
                {[5, 10, 15, 20, 30].map((n) => <option key={n} value={n}>{n} 題</option>)}
              </select>
            </label>
            <button onClick={startNormal} disabled={poolCount === 0} className={`${btnPrimary} mt-6 w-full justify-center py-3`}><Play size={17} /> 開始測驗</button>
            {poolCount === 0 && (
              <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-700">
                {scope === 'yesterday'
                  ? '昨天沒有標記任何' + (type === 'grammar' ? '文法章節完成' : '單字為已學習') + '，所以今天沒有可複習的範圍。'
                  : scope === 'today'
                    ? '今天還沒有標記任何' + (type === 'grammar' ? '文法章節完成' : '單字為已學習') + '。先去單字頁或文法頁學習並標記，之後就能在這裡複習今天學過的內容。'
                    : '這個程度還沒有已' + (type === 'grammar' ? '完成任何章節' : '學習過的單字') + '。先去學習並標記，或把範圍切回「全部單字」。'}
              </p>
            )}
            <div className="mt-6 border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700"><BookX size={16} className="text-red-500" /> 錯題本</span>
                <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-bold text-red-600">{state.wrongBook.length} 題</span>
              </div>
              {state.wrongBook.length > 0 && (
                <button onClick={startWrong} className={`${btnGhost} mt-3 w-full justify-center`}><RotateCcw size={15} /> 重新練習錯題</button>
              )}
              <p className="mt-3 text-xs leading-relaxed text-slate-400">測驗完成後，成績會保存到學習紀錄；答錯的題目會自動加入錯題本，之後可隨時重新練習。</p>
            </div>
          </aside>
        </div>
        <div className="mt-6"><QuizSummaryCard records={state.quizRecords} /></div>
      </div>
    );
  }

  if (mode === 'result') {
    const acc = total ? Math.round((correctCount / total) * 100) : 0;
    return (
      <div className="mx-auto max-w-2xl animate-fadeUp">
        <div className="rounded-3xl bg-white p-8 text-center shadow-card">
          <Trophy size={52} className="mx-auto text-amber-500" />
          <h1 className="mt-3 text-2xl font-bold text-slate-800">測驗完成！</h1>
          <p className="mt-1 text-slate-500">{quizTypeLabel}</p>
          <div className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-3">
            <div className="rounded-2xl bg-brand-50 py-4"><div className="text-2xl font-bold text-brand-700">{correctCount}</div><div className="text-xs text-slate-500">答對題數</div></div>
            <div className="rounded-2xl bg-red-50 py-4"><div className="text-2xl font-bold text-red-600">{total - correctCount}</div><div className="text-xs text-slate-500">答錯題數</div></div>
            <div className="rounded-2xl bg-emerald-50 py-4"><div className="text-2xl font-bold text-emerald-600">{acc}%</div><div className="text-xs text-slate-500">正確率</div></div>
          </div>
          <div className="mt-6"><ProgressBar value={correctCount} max={Math.max(total, 1)} color={acc >= 60 ? 'bg-emerald-500' : 'bg-amber-500'} /></div>
          <p className="mt-4 text-sm text-slate-500">本次成績已保存到學習紀錄，答錯的題目已加入錯題本（共 {state.wrongBook.length} 題）。</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button onClick={() => setMode('setup')} className={btnGhost}><RotateCcw size={16} /> 回到測驗設定</button>
            {total - correctCount > 0 && state.wrongBook.length > 0 && (
              <button onClick={startWrong} className={btnPrimary}>練習錯題（{state.wrongBook.length}）</button>
            )}
            <button onClick={startNormal} className={btnPrimary}><RotateCcw size={16} /> 再測驗一次</button>
          </div>
        </div>
      </div>
    );
  }

  // playing
  if (!current) return <EmptyState text="沒有可用的題目，請更換程度或題型再試一次。" />;
  const right = checked && isCorrect();
  return (
    <div className="mx-auto max-w-2xl animate-fadeUp">
      <div className="mb-4 flex items-center justify-between text-sm text-slate-500">
        <span className="font-semibold">{quizTypeLabel}</span>
        <span>第 {idx + 1} / {total} 題 · 已答對 {correctCount} 題</span>
      </div>
      <ProgressBar value={idx} max={total} />
      <div className="mt-4 rounded-3xl bg-white p-6 shadow-card md:p-8">
        <div className="flex items-start justify-between gap-3">
          <h2 className="whitespace-pre-line text-lg font-bold leading-relaxed text-slate-800">{current.question}</h2>
          {current.speakText && (
            <button onClick={playCurrent} className="shrink-0 rounded-full bg-brand-600 p-2.5 text-white transition hover:bg-brand-700 active:scale-90" aria-label="播放題目發音"><Volume2 size={18} /></button>
          )}
        </div>

        {current.kind === 'input' ? (
          <div className="mt-5">
            <input value={input} disabled={checked} onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              placeholder="在這裡輸入英文拼字…" className={inputCls} autoFocus />
          </div>
        ) : (
          <div className="mt-5 grid gap-2.5">
            {current.options.map((o, i) => {
              let cls = 'border-slate-200 hover:border-brand-400 hover:bg-brand-50';
              if (checked && i === current.answer) cls = 'border-emerald-500 bg-emerald-50 text-emerald-800';
              else if (checked && i === picked) cls = 'border-red-400 bg-red-50 text-red-700';
              else if (picked === i && !checked) cls = 'border-brand-500 bg-brand-50 text-brand-800 ring-2 ring-brand-100';
              return (
                <button key={i} disabled={checked} onClick={() => setPicked(i)}
                  className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left font-medium transition active:scale-[0.99] ${cls}`}>
                  <span>{String.fromCharCode(65 + i)}. {o}</span>
                  {checked && i === current.answer && <CheckCircle2 size={19} className="text-emerald-600" />}
                  {checked && i === picked && i !== current.answer && <XCircle size={19} className="text-red-500" />}
                </button>
              );
            })}
          </div>
        )}

        {checked && (
          <div className={`mt-5 rounded-2xl px-4 py-3 animate-popIn ${right ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}>
            <div className="flex items-center gap-2 font-bold">{right ? <><CheckCircle2 size={18} /> 回答正確！</> : <><XCircle size={18} /> 回答錯誤，正確答案：{current.correctText}</>}</div>
            <p className="mt-1.5 text-sm leading-relaxed">解析：{current.explanation}</p>
          </div>
        )}

        <div className="mt-6 flex justify-between gap-3">
          <button onClick={() => { stopSpeech(); setMode('setup'); }} className={btnGhost}>結束測驗</button>
          {!checked ? (
            <button onClick={submit} disabled={current.kind === 'input' ? !input.trim() : picked === null} className={btnPrimary}>提交答案 <ChevronRight size={16} /></button>
          ) : (
            <button onClick={next} className={btnPrimary}>{idx + 1 >= total ? '查看成績' : '下一題'} <ChevronRight size={16} /></button>
          )}
        </div>
      </div>
    </div>
  );
}
