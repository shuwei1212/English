import React, { useState } from 'react';
import { Volume2, Star, Check, RotateCw } from 'lucide-react';
import { LevelBadge } from './CommonComponents.jsx';
import { THEME_ZH } from '../data/vocabulary.js';
import { speak } from '../utils/speech.js';
import { useStore } from '../hooks/useLearningState.jsx';

export default function WordCard({ word }) {
  const [flipped, setFlipped] = useState(false);
  const { favoriteSet, learnedSet, toggleFavorite, toggleLearned, state } = useStore();
  const isFav = favoriteSet.has(word.id);
  const isLearned = learnedSet.has(word.id);

  const play = (e) => { e.stopPropagation(); speak(word.word, { rate: state.settings.speechRate }); };

  return (
    <div className="flip-scene h-52 animate-fadeUp">
      <div className={`flip-inner h-full ${flipped ? 'flipped' : ''}`}>
        {/* 正面：單字 */}
        <div className="flip-face flex cursor-pointer flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-card transition hover:border-brand-300" onClick={() => setFlipped(true)}>
          <div className="flex items-start justify-between">
            <span className="flex flex-wrap gap-1.5">
              <LevelBadge level={word.level} />
              <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">CEFR {word.cefr}</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">{THEME_ZH[word.theme] || word.theme}</span>
            </span>
            <button onClick={(e) => { e.stopPropagation(); toggleFavorite(word.id); }} aria-label="收藏"
              className={`rounded-full p-1.5 transition active:scale-90 ${isFav ? 'text-amber-500' : 'text-slate-300 hover:text-amber-500'}`}>
              <Star size={20} fill={isFav ? 'currentColor' : 'none'} />
            </button>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <div className="text-3xl font-bold tracking-wide text-slate-800">{word.word}</div>
            <div className="mt-1 text-sm text-slate-400">{word.ipa} · {word.partOfSpeech}</div>
          </div>
          <div className="flex items-center justify-between">
            <span className={`inline-flex items-center gap-1 text-xs font-medium ${isLearned ? 'text-emerald-600' : 'text-slate-400'}`}>
              <Check size={14} /> {isLearned ? '已學習' : '未學習'}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-brand-600"><RotateCw size={13} /> 點按翻面</span>
          </div>
        </div>

        {/* 背面：中文與例句 */}
        <div className="flip-face flip-back flex cursor-pointer flex-col rounded-2xl border border-brand-200 bg-brand-50 p-4 shadow-card" onClick={() => setFlipped(false)}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-xl font-bold text-slate-800">{word.word}</span>
              <span className="ml-2 text-xs text-slate-500">{word.ipa} · {word.partOfSpeech}</span>
            </div>
            <button onClick={play} aria-label="播放發音" className="rounded-full bg-brand-600 p-2 text-white transition hover:bg-brand-700 active:scale-90">
              <Volume2 size={17} />
            </button>
          </div>
          <div className="mt-2 text-lg font-semibold text-brand-700">{word.chinese}</div>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">{word.example}</p>
          <p className="text-sm text-slate-500">{word.exampleZh}</p>
          {word.source === 'linguabase-cc0' && (
            <p className="mt-1 text-xs text-slate-400">詞形來源：Linguabase (CC0)；中文與例句為本站編寫</p>
          )}
          <div className="mt-auto flex gap-2 pt-2" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => toggleLearned(word.id)}
              className={`inline-flex flex-1 items-center justify-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${isLearned ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-white text-brand-700 ring-1 ring-brand-300 hover:bg-brand-100'}`}>
              <Check size={14} /> {isLearned ? '已學習（點按取消）' : '標記已學習'}
            </button>
            <button onClick={() => toggleFavorite(word.id)}
              className={`inline-flex items-center justify-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${isFav ? 'bg-amber-500 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-300 hover:bg-slate-50'}`}>
              <Star size={14} fill={isFav ? 'currentColor' : 'none'} /> {isFav ? '已收藏' : '收藏'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
