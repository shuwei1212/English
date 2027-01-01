import React from 'react';
import { Link } from 'react-router-dom';

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3 animate-fadeUp">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, sub, color = 'bg-brand-50 text-brand-600' }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className={`inline-flex rounded-xl p-2.5 ${color}`}><Icon size={22} /></div>
      <div className="mt-3 text-2xl font-bold text-slate-800">{value}</div>
      <div className="text-sm text-slate-500">{label}</div>
      {sub && <div className="mt-1 text-xs text-brand-600">{sub}</div>}
    </div>
  );
}

export function ProgressBar({ value, max, color = 'bg-brand-500' }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div>
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-200">
        <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-1 text-xs text-slate-500">{value} / {max}（{pct}%）</div>
    </div>
  );
}

export const LEVEL_COLORS = {
  Beginner: 'bg-emerald-100 text-emerald-700',
  Elementary: 'bg-teal-100 text-teal-700',
  Intermediate: 'bg-brand-100 text-brand-700',
  'Upper-Intermediate': 'bg-indigo-100 text-indigo-700',
  Advanced: 'bg-purple-100 text-purple-700',
};

export function LevelBadge({ level }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${LEVEL_COLORS[level] || 'bg-slate-100 text-slate-600'}`}>{level}</span>;
}

export function EmptyState({ icon: Icon, text, action }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white/60 px-6 py-14 text-center">
      {Icon && <Icon className="mx-auto text-slate-300" size={44} />}
      <p className="mt-3 text-slate-500">{text}</p>
      {action}
    </div>
  );
}

export function Modal({ open, onClose, title, children, footer }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl animate-popIn" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-bold text-slate-800">{title}</h2>
        <div className="mt-3 text-sm text-slate-600">{children}</div>
        {footer && <div className="mt-5 flex justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}

export const btnPrimary = 'inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 active:scale-95 disabled:opacity-50 disabled:pointer-events-none';
export const btnGhost = 'inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-brand-300 hover:text-brand-700 active:scale-95 disabled:opacity-50 disabled:pointer-events-none';
export const btnDanger = 'inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 active:scale-95';
export const inputCls = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100';
export const selectCls = inputCls;

export function QuickLink({ to, icon: Icon, title, desc, color }) {
  return (
    <Link to={to} className="group rounded-2xl bg-white p-5 shadow-card transition hover:-translate-y-1 hover:shadow-lg">
      <div className={`inline-flex rounded-xl p-2.5 ${color}`}><Icon size={22} /></div>
      <div className="mt-3 font-bold text-slate-800 group-hover:text-brand-700">{title}</div>
      <div className="mt-0.5 text-sm text-slate-500">{desc}</div>
    </Link>
  );
}
