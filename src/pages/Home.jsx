import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, NotebookPen, PenLine, Headphones, Star, Clock3, Target, Flame, Volume2, CheckCircle2, Circle, ArrowRight } from 'lucide-react';
import { useStore } from '../hooks/useLearningState.jsx';
import { VOCABULARY } from '../data/vocabulary.js';
import { GRAMMAR_LESSONS } from '../data/grammar.js';
import { todayStats, dailyWord, totalStudyMinutes, quizTotals } from '../utils/statistics.js';
import { speak } from '../utils/speech.js';
import { PageHeader, StatCard, ProgressBar, QuickLink, LevelBadge } from '../components/CommonComponents.jsx';
import { LEVEL_ZH } from '../utils/storage.js';

export default function Home() {
  const { state, learnedSet } = useStore();
  const coreLearned = VOCABULARY.filter((v) => learnedSet.has(v.id)).length;
  const t = todayStats(state.dailyStats);
  const { dailyWords, dailyGrammar, dailyQuiz, dailyListeningMinutes } = state.settings;
  const listeningMin = Math.round((t.listeningSeconds || 0) / 60);
  const qt = quizTotals(state.quizRecords);
  const lastQuiz = state.quizRecords[0];
  const word = dailyWord(VOCABULARY);
  const studyMin = totalStudyMinutes(state);

  const plan = [
    { label: `學習 ${dailyWords} 個單字`, done: t.newWords, goal: dailyWords, to: '/vocabulary' },
    { label: `完成 ${dailyGrammar} 個文法章節`, done: t.grammarDone, goal: dailyGrammar, to: '/grammar' },
    { label: `完成 ${dailyQuiz} 題英文測驗`, done: t.quizAnswered, goal: dailyQuiz, to: '/quiz' },
    { label: `練習 ${dailyListeningMinutes} 分鐘聽力`, done: listeningMin, goal: dailyListeningMinutes, to: '/listening' },
  ];
  const allDone = plan.every((p) => p.goal > 0 && p.done >= p.goal);

  return (
    <div>
      <PageHeader title={`歡迎回來！👋`} subtitle="Learn English, Your Way. — 今天也一起進步一點點">
        <LevelBadge level={state.settings.level} />
        <span className="text-sm font-medium text-slate-500">目前程度：{LEVEL_ZH[state.settings.level]}</span>
      </PageHeader>

      {allDone && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl bg-emerald-50 px-5 py-4 text-emerald-700 animate-popIn">
          <Flame size={22} /> <span className="font-semibold">今日學習計畫全部完成！太棒了，繼續保持！</span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={BookOpen} label="累積學習單字" value={`${coreLearned} / ${VOCABULARY.length}`} sub={VOCABULARY.length ? `核心完成率 ${Math.round((coreLearned / VOCABULARY.length) * 100)}%（含擴充詞庫共 ${state.learnedWords.length} 個）` : ''} />
        <StatCard icon={Star} label="已收藏單字" value={state.favoriteWords.length} color="bg-amber-50 text-amber-600" />
        <StatCard icon={NotebookPen} label="完成文法課程" value={`${state.completedGrammar.length} / ${GRAMMAR_LESSONS.length}`} color="bg-violet-50 text-violet-600" />
        <StatCard icon={Clock3} label="累積學習時間" value={`${studyMin} 分鐘`} sub={`測驗 ${qt.attempts} 次 · 平均正確率 ${qt.accuracy}%`} color="bg-cyan-50 text-cyan-600" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        {/* 今日學習計畫 */}
        <section className="rounded-2xl bg-white p-6 shadow-card lg:col-span-2">
          <h2 className="flex items-center gap-2 font-bold text-slate-800"><Target className="text-brand-600" size={20} /> 今日學習計畫</h2>
          <p className="mt-1 text-xs text-slate-400">目標可在「設定」頁調整；每日紀錄分開計算，不影響歷史資料。</p>
          <ul className="mt-4 space-y-4">
            {plan.map((p) => {
              const done = p.goal > 0 && p.done >= p.goal;
              return (
                <li key={p.label}>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
                      {done ? <CheckCircle2 className="text-emerald-500" size={18} /> : <Circle className="text-slate-300" size={18} />}
                      {p.label}
                    </span>
                    <Link to={p.to} className="inline-flex items-center gap-0.5 text-xs font-semibold text-brand-600 hover:text-brand-800">去完成 <ArrowRight size={13} /></Link>
                  </div>
                  <ProgressBar value={p.done} max={Math.max(p.goal, 1)} color={done ? 'bg-emerald-500' : 'bg-brand-500'} />
                </li>
              );
            })}
          </ul>
          <div className="mt-5 rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">
            今日已學習 <b>{Math.round(((t.studySeconds || 0) + (t.listeningSeconds || 0)) / 60)} 分鐘</b>，答題 {t.quizAnswered} 題。
          </div>
        </section>

        {/* 每日推薦單字 + 最近測驗 */}
        <div className="space-y-6 lg:col-span-3">
          {word && (
            <section className="rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 p-6 text-white shadow-card">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-brand-200">今日推薦單字 · Word of the Day</div>
                  <div className="mt-2 flex items-center gap-3">
                    <span className="text-3xl font-bold">{word.word}</span>
                    <button onClick={() => speak(word.word, { rate: state.settings.speechRate })} className="rounded-full bg-white/20 p-2 transition hover:bg-white/30 active:scale-90" aria-label="播放發音"><Volume2 size={18} /></button>
                  </div>
                  <div className="mt-1 text-sm text-brand-100">{word.ipa} · {word.partOfSpeech} · {word.chinese}</div>
                  <p className="mt-3 text-sm">{word.example}<span className="text-brand-200">（{word.exampleZh}）</span></p>
                </div>
                <LevelBadge level={word.level} />
              </div>
              <Link to="/vocabulary" className="mt-4 inline-flex items-center gap-1 rounded-xl bg-white px-4 py-2 text-sm font-bold text-brand-700 transition hover:bg-brand-50 active:scale-95">開始學習單字 <ArrowRight size={15} /></Link>
            </section>
          )}

          <section className="rounded-2xl bg-white p-6 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-bold text-slate-800"><PenLine className="text-brand-600" size={20} /> 最近測驗成績</h2>
              <Link to="/quiz" className="text-sm font-semibold text-brand-600 hover:text-brand-800">進行測驗 →</Link>
            </div>
            {lastQuiz ? (
              <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600">
                <span>最近一次：<b className="text-slate-800">{lastQuiz.correct} / {lastQuiz.total}</b> 題正確</span>
                <span>正確率 <b className="text-brand-700">{lastQuiz.accuracy}%</b></span>
                <span className="text-slate-400">{new Date(lastQuiz.date).toLocaleString('zh-TW')}</span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs">{lastQuiz.type} · {lastQuiz.level}</span>
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-500">還沒有測驗紀錄。完成一次測驗後，成績會顯示在這裡。</p>
            )}
            <div className="mt-4 border-t border-slate-100 pt-3 text-sm text-slate-500">
              錯題本目前有 <b className="text-slate-800">{state.wrongBook.length}</b> 題；已完成課程 <b className="text-slate-800">{state.completedGrammar.length}</b> 堂。
            </div>
          </section>
        </div>
      </div>

      <h2 className="mb-3 mt-8 text-lg font-bold text-slate-800">快捷入口</h2>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <QuickLink to="/vocabulary" icon={BookOpen} title="單字學習" desc={`${VOCABULARY.length} 個單字 · 翻卡與收藏`} color="bg-brand-50 text-brand-600" />
        <QuickLink to="/grammar" icon={NotebookPen} title="文法課程" desc={`${GRAMMAR_LESSONS.length} 堂完整課程`} color="bg-violet-50 text-violet-600" />
        <QuickLink to="/quiz" icon={PenLine} title="英文測驗" desc="7 種題型 · 錯題本" color="bg-amber-50 text-amber-600" />
        <QuickLink to="/listening" icon={Headphones} title="聽力練習" desc="單字 / 句子 / 對話 / 聽寫" color="bg-cyan-50 text-cyan-600" />
      </div>
    </div>
  );
}
