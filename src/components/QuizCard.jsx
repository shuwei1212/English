import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';

// 測驗結果摘要卡：顯示分數、正確率與每種題型的對錯統計
export default function QuizSummaryCard({ records }) {
  const total = records.reduce((a, r) => a + (r.total || 0), 0);
  const correct = records.reduce((a, r) => a + (r.correct || 0), 0);
  const acc = total ? Math.round((correct / total) * 100) : 0;
  return (
    <div className="rounded-2xl bg-white p-5 shadow-card">
      <div className="flex items-center gap-3">
        {acc >= 60
          ? <CheckCircle2 className="text-emerald-500" size={34} />
          : <XCircle className="text-amber-500" size={34} />}
        <div>
          <div className="text-xl font-bold text-slate-800">答對 {correct} / {total} 題</div>
          <div className="text-sm text-slate-500">正確率 {acc}%</div>
        </div>
      </div>
    </div>
  );
}
