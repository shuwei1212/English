import React, { useEffect, useRef, useState } from 'react';
import { Volume2, Square, Eye, EyeOff, Repeat, Shuffle, CheckCircle2, XCircle, Headphones, MessageCircle } from 'lucide-react';
import { VOCABULARY } from '../data/vocabulary.js';
import { SENTENCES, CONVERSATIONS } from '../data/listening.js';
import { LEVELS, LEVEL_ZH } from '../utils/storage.js';
import { useStore } from '../hooks/useLearningState.jsx';
import { speak, stopSpeech, isSpeechSupported } from '../utils/speech.js';
import { pickRandom, shuffle } from '../utils/statistics.js';
import { PageHeader, LevelBadge, btnPrimary, btnGhost, selectCls, inputCls, EmptyState } from '../components/CommonComponents.jsx';

const TABS = [
  { id: 'vocab', label: '單字聽力' },
  { id: 'sentence', label: '句子聽力' },
  { id: 'conversation', label: '英文對話' },
  { id: 'quiz', label: '聽音選答案' },
  { id: 'dictation', label: '英文聽寫' },
];
const RATES = [0.75, 1, 1.25, 1.5];

export default function Listening() {
  const { state, updateSettings, addListeningRecord } = useStore();
  const [tab, setTab] = useState('vocab');
  const [level, setLevel] = useState(state.settings.level);
  const [playingKey, setPlayingKey] = useState(null);
  const [showText, setShowText] = useState({});
  const [supported] = useState(isSpeechSupported());
  const [dialoguePlaying, setDialoguePlaying] = useState(null);
  const startRef = useRef(null);
  const tokenRef = useRef(0); // 每次播放/停止遞增，使舊語音的結束回呼失效，避免競態

  const rate = state.settings.speechRate;

  const finishTracking = (kind) => {
    if (startRef.current) {
      const sec = Math.round((Date.now() - startRef.current) / 1000);
      if (sec >= 1) addListeningRecord(sec, kind);
    }
    startRef.current = null;
    setPlayingKey(null); setDialoguePlaying(null);
  };
  const stopTracking = (record = true) => {
    tokenRef.current += 1;
    if (record && startRef.current) finishTracking('manual-stop');
    else { startRef.current = null; setPlayingKey(null); setDialoguePlaying(null); }
    stopSpeech();
  };
  useEffect(() => () => { tokenRef.current += 1; stopSpeech(); }, []);

  const play = (text, key, kind = 'single') => {
    if (playingKey === key) { stopTracking(); return; }
    tokenRef.current += 1;
    const token = tokenRef.current;
    stopSpeech();
    setPlayingKey(key);
    startRef.current = Date.now();
    const ok = speak(text, { rate, onEnd: () => { if (tokenRef.current === token) finishTracking(kind); } });
    if (!ok) { setPlayingKey(null); startRef.current = null; }
  };

  const playDialogue = (conv) => {
    tokenRef.current += 1;
    const token = tokenRef.current;
    stopSpeech();
    setDialoguePlaying(conv.id);
    startRef.current = Date.now();
    let i = 0;
    const nextLine = () => {
      if (tokenRef.current !== token) return;
      if (i >= conv.lines.length) { finishTracking('conversation'); return; }
      const line = conv.lines[i++];
      speak(line.en, { rate, onEnd: () => setTimeout(nextLine, 350) });
    };
    nextLine();
  };

  const pool = level === 'All' ? VOCABULARY : VOCABULARY.filter((v) => v.level === level);
  const sentences = level === 'All' ? SENTENCES : SENTENCES.filter((s) => s.level === level);
  const conversations = level === 'All' ? CONVERSATIONS : CONVERSATIONS.filter((c) => c.level === level);

  return (
    <div>
      <PageHeader title="聽力練習 Listening" subtitle="使用瀏覽器英文語音（Web Speech API），可調整播放速度">
        <select value={level} onChange={(e) => setLevel(e.target.value)} className={`${selectCls} w-auto`} aria-label="聽力程度">
          <option value="All">全部程度</option>
          {LEVELS.map((l) => <option key={l} value={l}>{l}（{LEVEL_ZH[l]}）</option>)}
        </select>
        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
          {RATES.map((r) => (
            <button key={r} onClick={() => updateSettings({ speechRate: r })}
              className={`rounded-lg px-2.5 py-1.5 text-sm font-bold transition active:scale-95 ${rate === r ? 'bg-brand-600 text-white' : 'text-slate-500 hover:bg-brand-50'}`}>{r}x</button>
          ))}
        </div>
      </PageHeader>

      {!supported && (
        <div className="mb-5 rounded-2xl bg-amber-50 px-5 py-4 text-sm text-amber-800">
          你的瀏覽器不支援 Web Speech API，語音播放無法使用。建議改用 Chrome、Edge 或 Safari（需有英文語音引擎）再試一次；文字內容仍可正常閱讀練習。
        </div>
      )}

      <div className="mb-5 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => { setTab(t.id); stopTracking(); }}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition active:scale-95 ${tab === t.id ? 'bg-brand-600 text-white shadow' : 'bg-white text-slate-600 shadow-card hover:text-brand-700'}`}>{t.label}</button>
        ))}
      </div>

      {tab === 'vocab' && (
        pool.length === 0 ? <EmptyState icon={Headphones} text="這個程度沒有單字資料。" /> : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pool.slice(0, 30).map((v) => (
              <div key={v.id} className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-card">
                <div className="min-w-0">
                  <div className="truncate font-bold text-slate-800">{v.word} <span className="text-xs font-normal text-slate-400">{v.ipa}</span></div>
                  <div className="truncate text-sm text-slate-500">{showText[v.id] ? v.chinese : '— 點擊眼睛查看中文 —'}</div>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <button onClick={() => setShowText((s) => ({ ...s, [v.id]: !s[v.id] }))} className="rounded-full bg-slate-100 p-2 text-slate-500 transition hover:bg-slate-200 active:scale-90" aria-label="顯示/隱藏中文">
                    {showText[v.id] ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                  <button onClick={() => play(v.word, `v-${v.id}`, 'vocabulary')} disabled={!supported} className={`rounded-full p-2 text-white transition active:scale-90 ${playingKey === `v-${v.id}` ? 'bg-red-500' : 'bg-brand-600 hover:bg-brand-700'}`} aria-label="播放單字">
                    {playingKey === `v-${v.id}` ? <Square size={17} /> : <Volume2 size={17} />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'sentence' && (
        sentences.length === 0 ? <EmptyState icon={Headphones} text="這個程度沒有句子資料。" /> : (
          <div className="space-y-3">
            {sentences.map((s) => (
              <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-5 shadow-card">
                <div className="min-w-0 flex-1">
                  <LevelBadge level={s.level} />
                  <p className="mt-2 font-medium text-slate-800">{showText[s.id] ? s.en : '🔊 聽完後再顯示英文，或點「顯示文字」'}</p>
                  <p className="text-sm text-slate-500">{showText[s.id] ? s.zh : ''}</p>
                  {s.attribution && <p className="mt-1 text-xs text-slate-400">來源：{s.attribution}</p>}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setShowText((x) => ({ ...x, [s.id]: !x[s.id] }))} className={btnGhost}>{showText[s.id] ? <EyeOff size={16} /> : <Eye size={16} />} {showText[s.id] ? '隱藏文字' : '顯示文字'}</button>
                  <button onClick={() => play(s.en, `s-${s.id}`, 'sentence')} disabled={!supported} className={`${btnPrimary}`} aria-label="播放句子">
                    {playingKey === `s-${s.id}` ? <><Square size={16} /> 停止</> : <><Volume2 size={16} /> 播放</>}
                  </button>
                  <button onClick={() => play(s.en, `s-${s.id}`, 'sentence')} disabled={!supported || playingKey === `s-${s.id}`} className={btnGhost} aria-label="重播"><Repeat size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'conversation' && (
        conversations.length === 0 ? <EmptyState icon={MessageCircle} text="這個程度沒有對話資料。" /> : (
          <div className="space-y-4">
            {conversations.map((c) => (
              <div key={c.id} className="rounded-2xl bg-white p-5 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2"><LevelBadge level={c.level} /><h3 className="font-bold text-slate-800">{c.title}</h3></div>
                  <div className="flex gap-2">
                    <button onClick={() => setShowText((x) => ({ ...x, [`conv-${c.id}`]: !x[`conv-${c.id}`] }))} className={btnGhost}>{showText[`conv-${c.id}`] ? <EyeOff size={16} /> : <Eye size={16} />} {showText[`conv-${c.id}`] ? '隱藏文字' : '顯示文字'}</button>
                    {dialoguePlaying === c.id ? (
                      <button onClick={() => stopTracking()} className="inline-flex items-center gap-1.5 rounded-xl bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-600 active:scale-95"><Square size={16} /> 停止</button>
                    ) : (
                      <button onClick={() => playDialogue(c)} disabled={!supported} className={btnPrimary}><Volume2 size={16} /> 播放整段對話</button>
                    )}
                  </div>
                </div>
                <div className="mt-4 space-y-2.5">
                  {c.lines.map((line, i) => (
                    <div key={i} className={`flex items-start gap-3 ${i % 2 ? 'flex-row-reverse text-right' : ''}`}>
                      <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${i % 2 ? 'bg-emerald-50' : 'bg-brand-50'}`}>
                        <div className="text-xs font-bold text-slate-500">{line.speaker}</div>
                        <div className="text-slate-800">{showText[`conv-${c.id}`] ? line.en : '··············'}</div>
                        {showText[`conv-${c.id}`] && <div className="text-sm text-slate-500">{line.zh}</div>}
                      </div>
                      <button onClick={() => play(line.en, `c-${c.id}-${i}`, 'conversation-line')} disabled={!supported} className="mt-1 shrink-0 rounded-full bg-white p-2 text-brand-600 shadow-card transition hover:bg-brand-600 hover:text-white active:scale-90" aria-label="播放這句對話"><Volume2 size={15} /></button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'quiz' && <ListeningQuiz pool={pool} rate={rate} supported={supported} addListeningRecord={addListeningRecord} />}
      {tab === 'dictation' && <Dictation sentences={sentences} rate={rate} supported={supported} addListeningRecord={addListeningRecord} />}
    </div>
  );
}

function ListeningQuiz({ pool, rate, supported, addListeningRecord }) {
  const [word, setWord] = useState(() => pickRandom(pool, 1)[0]);
  const [options, setOptions] = useState([]);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  const make = () => {
    const w = pickRandom(pool, 1)[0];
    setWord(w);
    setOptions(shuffle([w, ...pickRandom(pool.filter((v) => v.id !== w.id), 3)]));
    setPicked(null);
  };
  useEffect(() => { make(); /* eslint-disable-next-line */ }, [pool.length]);

  if (!pool.length) return <EmptyState icon={Headphones} text="這個程度沒有題目資料。" />;
  if (!word || !options.length) return null;

  const choose = (id) => {
    if (picked !== null) return;
    setPicked(id);
    const right = id === word.id;
    setScore((s) => ({ correct: s.correct + (right ? 1 : 0), total: s.total + 1 }));
    addListeningRecord(3, 'listening-quiz');
  };

  return (
    <div className="mx-auto max-w-xl rounded-3xl bg-white p-6 shadow-card md:p-8">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-slate-800">聽音選答案</h3>
        <span className="text-sm text-slate-500">答對 {score.correct} / {score.total}</span>
      </div>
      <div className="mt-5 text-center">
        <button onClick={() => speak(word.word, { rate })} disabled={!supported} className="mx-auto flex rounded-full bg-brand-600 p-5 text-white shadow-lg transition hover:bg-brand-700 active:scale-90" aria-label="播放單字">
          <Volume2 size={30} />
        </button>
        <p className="mt-2 text-xs text-slate-400">點按播放，聽清楚後選擇正確的中文意思</p>
      </div>
      <div className="mt-5 grid gap-2.5">
        {options.map((o) => {
          let cls = 'border-slate-200 hover:border-brand-400 hover:bg-brand-50';
          if (picked !== null && o.id === word.id) cls = 'border-emerald-500 bg-emerald-50 text-emerald-800';
          else if (picked === o.id) cls = 'border-red-400 bg-red-50 text-red-700';
          return (
            <button key={o.id} disabled={picked !== null} onClick={() => choose(o.id)} className={`rounded-2xl border px-4 py-3 text-left font-medium transition active:scale-[0.99] ${cls}`}>
              {o.chinese}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <div className="mt-4 animate-popIn">
          <p className={`flex items-center gap-2 font-semibold ${picked === word.id ? 'text-emerald-600' : 'text-red-600'}`}>
            {picked === word.id ? <><CheckCircle2 size={18} /> 正確！</> : <><XCircle size={18} /> 不正確</>}
            <span className="text-slate-600">發音是 {word.word}（{word.ipa}）＝ {word.chinese}。例句：{word.example}</span>
          </p>
          <button onClick={make} className={`${btnPrimary} mt-4 w-full justify-center`}><Shuffle size={16} /> 下一題</button>
        </div>
      )}
    </div>
  );
}

const normalize = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();

function Dictation({ sentences, rate, supported, addListeningRecord }) {
  const [item, setItem] = useState(null);
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);

  const next = () => {
    setItem(pickRandom(sentences, 1)[0] || null);
    setAnswer(''); setChecked(false);
  };
  useEffect(() => { next(); /* eslint-disable-next-line */ }, [sentences.length]);

  if (!sentences.length) return <EmptyState icon={Headphones} text="這個程度沒有句子可聽寫。" />;
  const right = item && normalize(answer) === normalize(item.en);

  return (
    <div className="mx-auto max-w-xl rounded-3xl bg-white p-6 shadow-card md:p-8">
      <h3 className="font-bold text-slate-800">英文聽寫 Dictation</h3>
      <p className="mt-1 text-sm text-slate-500">播放句子後，憑聽力寫出整句英文，再按「檢查答案」。</p>
      <div className="mt-5 flex justify-center gap-3">
        <button onClick={() => item && speak(item.en, { rate })} disabled={!supported || !item} className="flex rounded-full bg-brand-600 p-5 text-white shadow-lg transition hover:bg-brand-700 active:scale-90" aria-label="播放句子"><Volume2 size={30} /></button>
        <button onClick={() => { if (item) { speak(item.en, { rate: Math.max(0.75, rate - 0.25) }); } }} disabled={!supported || !item} className="flex items-center gap-1 self-center rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 active:scale-95"><Repeat size={15} /> 慢速重播</button>
      </div>
      <input value={answer} disabled={checked} onChange={(e) => setAnswer(e.target.value)} placeholder="在此輸入你聽到的英文句子…"
        onKeyDown={(e) => e.key === 'Enter' && answer.trim() && setChecked(true)}
        className={`${inputCls} mt-5`} />
      {checked && item && (
        <div className={`mt-4 rounded-2xl px-4 py-3 animate-popIn ${right ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>
          <p className="font-bold">{right ? '✓ 完全正確！' : '還差一點，再聽一次或看正確答案：'}</p>
          <p className="mt-1">{item.en}</p>
          <p className="text-sm opacity-80">{item.zh}</p>
        </div>
      )}
      <div className="mt-5 flex gap-2">
        {!checked ? (
          <button onClick={() => { setChecked(true); addListeningRecord(5, 'dictation'); }} disabled={!answer.trim()} className={`${btnPrimary} flex-1 justify-center`}>檢查答案</button>
        ) : (
          <button onClick={next} className={`${btnPrimary} flex-1 justify-center`}><Shuffle size={16} /> 下一題</button>
        )}
      </div>
    </div>
  );
}
