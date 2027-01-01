import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Star, NotebookPen, PenLine, Clock3, CalendarDays, BookX, Target } from 'lucide-react';
import { useStore } from '../hooks/useLearningState.jsx';
import { VOCABULARY } from '../data/vocabulary.js';
import { GRAMMAR_LESSONS } from '../data/grammar.js';
import { LEVELS, LEVEL_ZH } from '../utils/storage.js';
import { lastNDays, quizTotals, totalStudyMinutes, studyDayCount } from '../utils/statistics.js';
import { PageHeader, StatCard, EmptyState, LevelBadge, btnPrimary, btnGhost, Modal } from '../components/CommonComponents.jsx';
import { DailyStudyChart, WeeklyBarChart, QuizAccuracyChart, CompletionPie } from '../components/ProgressChart.jsx';
import { useState } from 'react';
import { speak } from '../utils/speech.js';
import { Volume2, Trash2 } from 'lucide-react';

export default function Progress() {
  const { state, learnedSet, removeWrong, clearWrongBook } = useStore();
  const [confirmClear, setConfirmClear] = useState(false);
  const qt = quizTotals(state.quizRecords);
  const coreLearned = VOCABULARY.filter((v) => learnedSet.has(v.id)).length;
  const days14 = lastNDays(14, state.dailyStats);
  const days7 = lastNDays(7, state.dailyStats);
  const accuracyData = [...state.quizRecords].slice(0, 12).reverse().map((r, i) => ({
    label: `#${i + 1}`,
    accuracy: r.accuracy,
    score: `${r.correct}/${r.total}`,
  }));
  const pieData = [
    { name: '已學習單字', value: state.learnedWords.length },
    { name: '收藏單字', value: state.favoriteWords.length },
    { name: '完成文法', value: state.completedGrammar.length * 5 },
    { name: '測驗答題', value: qt.totalQuestions },
    { name: '錯題', value: state.wrongBook.length },
  ];

  return (
    <div>
      <PageHeader title="學習紀錄 Progress" subtitle="所有數據都來自你的實際學習操作（保存在瀏覽器 LocalStorage）" />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={BookOpen} label="累積學習單字" value={`${coreLearned} / ${VOCABULARY.length}`} sub={`含擴充詞庫共 ${state.learnedWords.length} 個`} />
        <StatCard icon={Star} label="收藏單字數" value={state.favoriteWords.length} color="bg-amber-50 text-amber-600" />
        <StatCard icon={NotebookPen} label="完成文法課程" value={`${state.completedGrammar.length} / ${GRAMMAR_LESSONS.length}`} color="bg-violet-50 text-violet-600" />
        <StatCard icon={PenLine} label="測驗總次數" value={qt.attempts} sub={`平均正確率 ${qt.accuracy}%`} color="bg-emerald-50 text-emerald-600" />
        <StatCard icon={Clock3} label="累積學習時間" value={`${totalStudyMinutes(state)} 分鐘`} color="bg-cyan-50 text-cyan-600" />
        <StatCard icon={CalendarDays} label="學習天數" value={`${studyDayCount(state)} 天`} color="bg-indigo-50 text-indigo-600" />
        <StatCard icon={BookX} label="錯題數量" value={state.wrongBook.length} sub={state.wrongBook.length ? '到測驗頁重新練習' : '答錯的題目會自動加入'} color="bg-red-50 text-red-600" />
        <StatCard icon={Target} label="測驗總答題" value={`${qt.totalQuestions} 題`} sub={`答對 ${qt.correct} 題 · ${qt.accuracy}%`} color="bg-brand-50 text-brand-600" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl bg-white p-6 shadow-card">
          <h2 className="font-bold text-slate-800">每日學習時間（最近 14 天）</h2>
          <div className="mt-4"><DailyStudyChart data={days14} /></div>
        </section>
        <section className="rounded-2xl bg-white p-6 shadow-card">
          <h2 className="font-bold text-slate-800">每週學習統計（最近 7 天）</h2>
          <div className="mt-4"><WeeklyBarChart data={days7} /></div>
        </section>
        <section className="rounded-2xl bg-white p-6 shadow-card">
          <h2 className="font-bold text-slate-800">測驗正確率（最近 12 次）</h2>
          {accuracyData.length ? <div className="mt-4"><QuizAccuracyChart data={accuracyData} /></div>
            : <p className="mt-6 text-sm text-slate-500">還沒有測驗紀錄。<Link to="/quiz" className="font-semibold text-brand-600">去完成第一次測驗 →</Link></p>}
        </section>
        <section className="rounded-2xl bg-white p-6 shadow-card">
          <h2 className="font-bold text-slate-800">學習項目完成度</h2>
          <div className="mt-2"><CompletionPie data={pieData} /></div>
        </section>
      </div>

      <section className="mt-6 rounded-2xl bg-white p-6 shadow-card">
        <h2 className="font-bold text-slate-800">各程度學習進度</h2>
        <div className="mt-4 grid gap-5 md:grid-cols-2">
          {LEVELS.map((lv) => {
            const totalWords = VOCABULARY.filter((v) => v.level === lv).length;
            const learned = VOCABULARY.filter((v) => v.level === lv && learnedSet.has(v.id)).length;
            const lessons = GRAMMAR_LESSONS.filter((l) => l.level === lv);
            const doneLessons = lessons.filter((l) => state.completedGrammar.includes(l.id)).length;
            const pct = totalWords ? Math.round((learned / totalWords) * 100) : 0;
            return (
              <div key={lv}>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2"><LevelBadge level={lv} /><span className="text-sm text-slate-500">{LEVEL_ZH[lv]}</span></span>
                  <span className="text-sm font-bold text-slate-700">{pct}%</span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full bg-brand-500 transition-all duration-500" style={{ width: `${pct}%` }} />
                </div>
                <div className="mt-1 text-xs text-slate-500">單字 {learned}/{totalWords}{lessons.length ? ` · 文法課程 ${doneLessons}/${lessons.length}` : ''}</div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-6 rounded-2xl bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-bold text-slate-800">錯題本（{state.wrongBook.length} 題）</h2>
          <div className="flex gap-2">
            {state.wrongBook.length > 0 && <button onClick={() => setConfirmClear(true)} className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3 py-1.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 active:scale-95"><Trash2 size={15} /> 清空錯題本</button>}
            <Link to="/quiz" className={btnPrimary}>重新練習錯題</Link>
          </div>
        </div>
        {state.wrongBook.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">錯題本是空的。在測驗中答錯的題目會自動收錄到這裡，方便集中複習。</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {state.wrongBook.slice(0, 30).map((w) => {
              const word = VOCABULARY.find((v) => `vz-${v.id}` === w.key.split('-').slice(0, 2).join('-')) || null;
              return (
                <li key={w.key} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="whitespace-pre-line text-sm font-medium text-slate-700">{w.question}</p>
                    <p className="mt-1 text-sm text-emerald-700">正確答案：{w.correctText}</p>
                    <p className="text-xs text-slate-500">{w.explanation}</p>
                    {word && <p className="mt-0.5 text-xs text-slate-400">{word.word}（{word.ipa}）</p>}
                  </div>
                  <div className="flex gap-1.5">
                    {w.speakText && <button onClick={() => speak(w.speakText, { rate: state.settings.speechRate })} className="rounded-full bg-white p-2 text-brand-600 shadow-sm transition hover:bg-brand-600 hover:text-white active:scale-90" aria-label="播放發音"><Volume2 size={15} /></button>}
                    <button onClick={() => removeWrong(w.key)} className="rounded-full bg-white p-2 text-slate-400 shadow-sm transition hover:bg-red-500 hover:text-white active:scale-90" aria-label="從錯題本移除"><Trash2 size={15} /></button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <Modal open={confirmClear} onClose={() => setConfirmClear(false)} title="清空錯題本？"
        footer={<><button onClick={() => setConfirmClear(false)} className={btnGhost}>取消</button><button onClick={() => { clearWrongBook(); setConfirmClear(false); }} className="inline-flex items-center rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 active:scale-95">確定清空</button></>}>
        此動作會移除全部 {state.wrongBook.length} 題錯題，且無法復原。其他學習紀錄（單字、測驗成績等）不受影響。
      </Modal>
    </div>
  );
}
