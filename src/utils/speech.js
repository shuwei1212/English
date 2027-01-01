// Web Speech API 英文語音：處理不支援、無英文語音、取消與結束回呼
export function isSpeechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

let cachedVoice = null;
function pickEnglishVoice() {
  if (cachedVoice) return cachedVoice;
  const voices = window.speechSynthesis.getVoices();
  cachedVoice =
    voices.find((v) => /^en[-_]/i.test(v.lang) && /female|samantha|zira|google us english/i.test(v.name)) ||
    voices.find((v) => /^en[-_]/i.test(v.lang)) ||
    voices.find((v) => /^en/i.test(v.lang)) ||
    null;
  return cachedVoice;
}
if (isSpeechSupported() && window.speechSynthesis.onvoiceschanged !== undefined) {
  window.speechSynthesis.onvoiceschanged = () => { cachedVoice = null; };
}

/**
 * speak(text, {rate, onEnd, onError}) -> boolean 是否成功開始播放
 * Chrome 長句偶爾會卡住：超過 10 秒自動 cancel 並視為結束。
 */
export function speak(text, { rate = 1, onEnd, onError } = {}) {
  if (!isSpeechSupported() || !text) { onError?.(new Error('unsupported')); return false; }
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = rate;
    const voice = pickEnglishVoice();
    if (voice) u.voice = voice;
    let done = false;
    const finish = () => { if (!done) { done = true; onEnd?.(); } };
    u.onend = finish;
    u.onerror = (e) => { if (e.error !== 'interrupted' && e.error !== 'canceled') onError?.(e); finish(); };
    window.speechSynthesis.speak(u);
    const estMs = Math.min(30000, 1500 + text.length * (110 / Math.max(rate, 0.1)));
    setTimeout(() => { if (!done) { try { window.speechSynthesis.cancel(); } catch { /* ignore */ } finish(); } }, estMs);
    // Chrome 有時需 resume 才會出聲
    if (window.speechSynthesis.paused) window.speechSynthesis.resume();
    return true;
  } catch (e) {
    onError?.(e);
    return false;
  }
}

export function stopSpeech() {
  if (isSpeechSupported()) { try { window.speechSynthesis.cancel(); } catch { /* ignore */ } }
}
