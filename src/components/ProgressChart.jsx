import React from 'react';
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts';

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4', '#ec4899'];

export function DailyStudyChart({ data }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} unit="分" />
          <Tooltip formatter={(v) => [`${v} 分鐘`, '學習時間']} />
          <Legend formatter={() => '每日學習時間（分鐘）'} />
          <Line type="monotone" dataKey="studyMinutes" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 3 }} name="studyMinutes" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function WeeklyBarChart({ data }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
          <Tooltip />
          <Legend />
          <Bar dataKey="newWords" name="新學單字" fill="#10b981" radius={[4, 4, 0, 0]} />
          <Bar dataKey="quizAnswered" name="測驗答題" fill="#2563eb" radius={[4, 4, 0, 0]} />
          <Bar dataKey="grammarDone" name="完成文法" fill="#f59e0b" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function QuizAccuracyChart({ data }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} unit="%" />
          <Tooltip formatter={(v, name) => [`${v}${name === 'accuracy' ? '%' : ''}`, name === 'accuracy' ? '正確率' : '分數']} />
          <Bar dataKey="accuracy" name="accuracy" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CompletionPie({ data }) {
  const clean = data.filter((d) => d.value > 0);
  if (!clean.length) return <div className="flex h-64 items-center justify-center text-sm text-slate-400">尚無學習紀錄，開始學習後這裡會顯示完成度。</div>;
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={clean} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={88} label={({ name, value }) => `${name}: ${value}`}>
            {clean.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
