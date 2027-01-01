import React, { useRef, useState } from 'react';
import { Download, Upload, Trash2, RotateCcw, Database, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useStore } from '../hooks/useLearningState.jsx';
import { LEVELS, LEVEL_ZH, storageSizeBytes } from '../utils/storage.js';
import { totalStudyMinutes, studyDayCount } from '../utils/statistics.js';
import { PageHeader, Modal, btnPrimary, btnGhost, btnDanger, inputCls, selectCls } from '../components/CommonComponents.jsx';
import { SOURCES } from '../data/sources.js';

export default function Settings() {
  const { state, updateSettings, exportData, importData, clearRecords, resetSettings } = useStore();
  const [msg, setMsg] = useState(null); // {type:'ok'|'err', text}
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmImport, setConfirmImport] = useState(null); // 待匯入的文字
  const fileRef = useRef(null);
  const s = state.settings;

  const doExport = () => {
    const blob = new Blob([exportData()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `english-learning-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMsg({ type: 'ok', text: '學習資料已匯出為 JSON 檔案，請妥善保管備份。' });
  };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const text = await file.text();
    setConfirmImport(text);
  };

  const doImport = () => {
    const res = importData(confirmImport);
    setConfirmImport(null);
    setMsg(res.ok
      ? { type: 'ok', text: '匯入成功！所有學習資料已更新為匯入檔案的內容。' }
      : { type: 'err', text: `匯入失敗：${res.error} 原有資料未被更動。` });
  };

  const numField = (label, key, min, max, suffix) => (
    <label className="block">
      <span className="text-sm font-medium text-slate-600">{label}</span>
      <div className="mt-1.5 flex items-center gap-2">
        <input type="number" min={min} max={max} value={s[key]}
          onChange={(e) => updateSettings({ [key]: Number(e.target.value) })}
          className={inputCls} />
        <span className="shrink-0 text-sm text-slate-400">{suffix}</span>
      </div>
    </label>
  );

  return (
    <div>
      <PageHeader title="個人設定 Settings" subtitle="單人使用設定，資料僅保存在這台裝置的瀏覽器中" />

      {msg && (
        <div className={`mb-5 flex items-start gap-2 rounded-2xl px-5 py-4 text-sm animate-popIn ${msg.type === 'ok' ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}>
          {msg.type === 'ok' ? <CheckCircle2 size={18} className="mt-0.5 shrink-0" /> : <AlertTriangle size={18} className="mt-0.5 shrink-0" />}
          <span>{msg.text}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl bg-white p-6 shadow-card">
          <h2 className="font-bold text-slate-800">學習設定</h2>
          <div className="mt-4 space-y-4">
            <label className="block">
              <span className="text-sm font-medium text-slate-600">目前英文程度</span>
              <select value={s.level} onChange={(e) => updateSettings({ level: e.target.value })} className={`${selectCls} mt-1.5`}>
                {LEVELS.map((l) => <option key={l} value={l}>{l}（{LEVEL_ZH[l]}）</option>)}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-4">
              {numField('每日單字目標', 'dailyWords', 1, 500, '個')}
              {numField('每日文法目標', 'dailyGrammar', 0, 50, '章')}
              {numField('每日測驗目標', 'dailyQuiz', 1, 500, '題')}
              {numField('每日聽力目標', 'dailyListeningMinutes', 0, 480, '分鐘')}
            </div>
            <label className="block">
              <span className="text-sm font-medium text-slate-600">英文發音速度</span>
              <select value={s.speechRate} onChange={(e) => updateSettings({ speechRate: Number(e.target.value) })} className={`${selectCls} mt-1.5`}>
                <option value={0.75}>0.75 倍（慢速）</option>
                <option value={1}>1.0 倍（正常）</option>
                <option value={1.25}>1.25 倍</option>
                <option value={1.5}>1.5 倍（快速）</option>
              </select>
            </label>
            <p className="text-xs leading-relaxed text-slate-400">設定會立即儲存。每日目標用於首頁「今日學習計畫」；跨日後當日進度重新計算，歷史紀錄會保留。</p>
          </div>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-card">
          <h2 className="flex items-center gap-2 font-bold text-slate-800"><Database size={19} className="text-brand-600" /> 資料儲存狀態</h2>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-slate-50 px-4 py-3"><dt className="text-slate-400">儲存大小</dt><dd className="font-bold text-slate-800">{(storageSizeBytes() / 1024).toFixed(1)} KB</dd></div>
            <div className="rounded-xl bg-slate-50 px-4 py-3"><dt className="text-slate-400">資料版本</dt><dd className="font-bold text-slate-800">v{state.version}</dd></div>
            <div className="rounded-xl bg-slate-50 px-4 py-3"><dt className="text-slate-400">已學習單字</dt><dd className="font-bold text-slate-800">{state.learnedWords.length}</dd></div>
            <div className="rounded-xl bg-slate-50 px-4 py-3"><dt className="text-slate-400">測驗紀錄</dt><dd className="font-bold text-slate-800">{state.quizRecords.length} 次</dd></div>
            <div className="rounded-xl bg-slate-50 px-4 py-3"><dt className="text-slate-400">累積學習時間</dt><dd className="font-bold text-slate-800">{totalStudyMinutes(state)} 分鐘</dd></div>
            <div className="rounded-xl bg-slate-50 px-4 py-3"><dt className="text-slate-400">學習天數</dt><dd className="font-bold text-slate-800">{studyDayCount(state)} 天</dd></div>
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">資料建立於 {new Date(state.createdAt).toLocaleString('zh-TW')}。清除瀏覽器資料或換裝置時，請先匯出 JSON 備份。</p>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-card">
          <h2 className="font-bold text-slate-800">備份與還原</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-500">匯出後可得到一份完整 JSON 備份；在另一台裝置或還原時，選擇「匯入」該檔案即可。匯入前會再次確認，格式或版本不符時不會覆蓋現有資料。</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={doExport} className={btnPrimary}><Download size={16} /> 匯出學習資料（JSON）</button>
            <button onClick={() => fileRef.current?.click()} className={btnGhost}><Upload size={16} /> 匯入 JSON 資料</button>
            <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={onFile} />
          </div>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-card lg:col-span-2">
          <h2 className="font-bold text-slate-800">教材來源與授權</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">本站教材均為原創編寫；CEFR 程度為學習規劃參考的近似標示。完整紀錄維護於 `src/data/sources.js`。</p>
          <ul className="mt-4 space-y-3">
            {SOURCES.map((src) => (
              <li key={src.id} className="rounded-xl bg-slate-50 px-4 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-slate-800">{src.name}</span>
                  <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">{src.type}</span>
                </div>
                <div className="mt-1 text-xs text-slate-500">作者／來源：{src.author} · 授權：{src.license}</div>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{src.description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-red-100 bg-white p-6 shadow-card">
          <h2 className="font-bold text-red-700">危險操作</h2>
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><div className="text-sm font-semibold text-slate-700">重設個人設定</div><div className="text-xs text-slate-400">只還原程度與每日目標，學習紀錄保留。</div></div>
              <button onClick={() => setConfirmReset(true)} className={btnGhost}><RotateCcw size={15} /> 重設設定</button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
              <div><div className="text-sm font-semibold text-slate-700">清除全部學習紀錄</div><div className="text-xs text-slate-400">單字、測驗、文法、聽力與錯題本將全部刪除（設定保留）。</div></div>
              <button onClick={() => setConfirmClear(true)} className={btnDanger}><Trash2 size={15} /> 清除學習紀錄</button>
            </div>
          </div>
        </section>
      </div>

      <Modal open={!!confirmImport} onClose={() => setConfirmImport(null)} title="確認匯入資料？"
        footer={<><button onClick={() => setConfirmImport(null)} className={btnGhost}>取消</button><button onClick={doImport} className={btnPrimary}>確定匯入</button></>}>
        匯入後，現有的學習紀錄與設定將被檔案內容<b>完全取代</b>。建議先匯出目前資料備份。確定要繼續嗎？
      </Modal>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="重設個人設定？"
        footer={<><button onClick={() => setConfirmReset(false)} className={btnGhost}>取消</button><button onClick={() => { resetSettings(); setConfirmReset(false); setMsg({ type: 'ok', text: '個人設定已重設為預設值（初級、每日 25 單字 / 1 文法 / 10 測驗 / 5 分鐘聽力）。' }); }} className={btnPrimary}>確定重設</button></>}>
        程度將改回 Beginner，每日目標與發音速度恢復預設。已學習的單字、測驗成績等紀錄不受影響。
      </Modal>

      <Modal open={confirmClear} onClose={() => setConfirmClear(false)} title="清除全部學習紀錄？"
        footer={<><button onClick={() => setConfirmClear(false)} className={btnGhost}>取消</button><button onClick={() => { clearRecords(); setConfirmClear(false); setMsg({ type: 'ok', text: '學習紀錄已清除。個人設定已保留，可重新開始學習。' }); }} className="inline-flex items-center rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 active:scale-95">確定清除</button></>}>
        此動作會刪除已學習/收藏單字、文法完成紀錄、測驗與聽力紀錄、錯題本與每日統計，<b>無法復原</b>。建議先匯出 JSON 備份。
      </Modal>
    </div>
  );
}
