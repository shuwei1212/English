// 測驗題目生成：單字題來自 vocabulary，文法題來自 grammar 課程練習，填空題來自單字例句
import { VOCABULARY } from './vocabulary.js';
import { GRAMMAR_LESSONS } from './grammar.js';
import { shuffle, pickRandom } from '../utils/statistics.js';

function levelPool(level) {
  if (!level || level === 'All') return VOCABULARY;
  return VOCABULARY.filter((v) => v.level === level);
}

function distractors(item, pool, key, n = 3) {
  const others = shuffle(pool.filter((v) => v.id !== item.id && v[key] !== item[key]));
  return others.slice(0, n);
}

// 每題格式：{kind:'choice'|'input'|'listen', question, options?, answer, correctText, explanation, speakText?}
// opts.scope: 'all'（依程度）| 'learned'（已學習過）| 'today'（今天已學習過）| 'yesterday'（昨天學習過，隔天複習）
// opts.learnedSet / learnedTodaySet / learnedYesterdaySet：單字 id Set；completed*Set：文法章節 id Set
export function buildQuestions(type, level, count, opts = {}) {
  const scope = opts.scope || 'all';
  let pool = levelPool(level);
  if (scope === 'learned' && opts.learnedSet) pool = pool.filter((v) => opts.learnedSet.has(v.id));
  if (scope === 'today' && opts.learnedTodaySet) pool = pool.filter((v) => opts.learnedTodaySet.has(v.id));
  if (scope === 'yesterday' && opts.learnedYesterdaySet) pool = pool.filter((v) => opts.learnedYesterdaySet.has(v.id));
  let byLevelGrammar = GRAMMAR_LESSONS.filter((l) => !level || level === 'All' || l.level === level);
  if (scope === 'learned' && opts.completedSet) byLevelGrammar = byLevelGrammar.filter((l) => opts.completedSet.has(l.id));
  if (scope === 'today' && opts.completedTodaySet) byLevelGrammar = byLevelGrammar.filter((l) => opts.completedTodaySet.has(l.id));
  if (scope === 'yesterday' && opts.completedYesterdaySet) byLevelGrammar = byLevelGrammar.filter((l) => opts.completedYesterdaySet.has(l.id));

  const vocabEnZh = () => {
    const items = pickRandom(pool, count);
    return items.map((v, i) => {
      const opts = shuffle([v, ...distractors(v, pool, 'chinese')]);
      return {
        key: `vz-${v.id}-${i}`, kind: 'choice', type,
        question: `「${v.word}」的中文意思是？`,
        options: opts.map((o) => o.chinese),
        answer: opts.findIndex((o) => o.id === v.id),
        correctText: v.chinese,
        explanation: `${v.word}（${v.partOfSpeech} ${v.ipa}）= ${v.chinese}。例句：${v.example}（${v.exampleZh}）`,
        speakText: v.word,
      };
    });
  };

  const vocabZhEn = () => pickRandom(pool, count).map((v, i) => {
    const opts = shuffle([v, ...distractors(v, pool, 'word')]);
    return {
      key: `zv-${v.id}-${i}`, kind: 'choice', type,
      question: `「${v.chinese}」對應的英文單字是？`,
      options: opts.map((o) => o.word),
      answer: opts.findIndex((o) => o.id === v.id),
      correctText: v.word,
      explanation: `${v.chinese} = ${v.word}（${v.partOfSpeech}）。例句：${v.example}（${v.exampleZh}）`,
      speakText: v.word,
    };
  });

  const spelling = () => pickRandom(pool, count).map((v, i) => ({
    key: `sp-${v.id}-${i}`, kind: 'input', type,
    question: `聽發音或看提示，拼出「${v.chinese}」的英文單字（提示：${v.partOfSpeech}，${v.word.length} 個字母）`,
    answer: v.word.toLowerCase(),
    correctText: v.word,
    explanation: `正確拼字：${v.word}。例句：${v.example}（${v.exampleZh}）`,
    speakText: v.word,
  }));

  const grammar = () => {
    const all = byLevelGrammar.flatMap((l) => l.exercises.map((e) => ({ ...e, lesson: l })));
    if (!all.length) return [];
    return pickRandom(all, count)
      .map((e, i) => ({
        key: `gr-${i}-${e.lesson.id}`, kind: 'choice', type,
        question: e.question,
        options: e.options, answer: e.answer, correctText: e.options[e.answer],
        explanation: `${e.explain}（${e.lesson.title}：${e.lesson.zhTitle}）`,
      }));
  };

  const fillBlank = () => pickRandom(pool.filter((v) => v.example.toLowerCase().includes(v.word.toLowerCase())), count)
    .map((v, i) => {
      const blanked = v.example.replace(new RegExp(v.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), '_____');
      const opts = shuffle([v, ...distractors(v, pool, 'word')]);
      return {
        key: `fb-${v.id}-${i}`, kind: 'choice', type,
        question: `填入正確單字：${blanked}\n（${v.exampleZh}）`,
        options: opts.map((o) => o.word),
        answer: opts.findIndex((o) => o.id === v.id),
        correctText: v.word,
        explanation: `「${v.example}」= ${v.exampleZh}，空格填 ${v.word}。`,
      };
    });

  const listeningQ = () => pickRandom(pool, count).map((v, i) => {
    const opts = shuffle([v, ...distractors(v, pool, 'chinese')]);
    return {
      key: `ls-${v.id}-${i}`, kind: 'listen-choice', type,
      question: '聽英文發音，選出正確的中文意思（可按「播放」重聽）',
      options: opts.map((o) => o.chinese),
      answer: opts.findIndex((o) => o.id === v.id),
      correctText: v.chinese,
      explanation: `你聽到的單字是 ${v.word}（${v.ipa}）= ${v.chinese}。例句：${v.example}`,
      speakText: v.word,
    };
  });

  const random = () => {
    const kinds = ['vocab-en-zh', 'vocab-zh-en', 'spelling', 'grammar', 'fillblank', 'listening'];
    const per = Math.max(1, Math.ceil(count / kinds.length));
    const mixed = kinds.flatMap((k) => buildQuestions(k, level, per, opts));
    return pickRandom(mixed, count);
  };

  switch (type) {
    case 'vocab-zh-en': return vocabZhEn();
    case 'spelling': return spelling();
    case 'grammar': return grammar();
    case 'fillblank': return fillBlank();
    case 'listening': return listeningQ();
    case 'random': return random();
    case 'vocab-en-zh':
    default: return vocabEnZh();
  }
}

export const QUIZ_TYPES = [
  { id: 'vocab-en-zh', label: '英文 → 中文', desc: '看英文單字，選中文意思' },
  { id: 'vocab-zh-en', label: '中文 → 英文', desc: '看中文，選正確英文單字' },
  { id: 'spelling', label: '拼字測驗', desc: '聽發音並拼出英文單字' },
  { id: 'grammar', label: '文法測驗', desc: '文法選擇題，附中文解析' },
  { id: 'fillblank', label: '句子填空', desc: '由例句情境選出正確單字' },
  { id: 'listening', label: '聽力測驗', desc: '聽發音後選出中文意思' },
  { id: 'random', label: '隨機綜合', desc: '混合以上所有題型' },
];
