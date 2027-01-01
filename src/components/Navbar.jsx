import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import { NAV_ITEMS } from './Sidebar.jsx';
import { LEVEL_ZH } from '../utils/storage.js';
import { useStore } from '../hooks/useLearningState.jsx';

// 平板/手機頂部列 + 底部觸控導覽列；桌面版使用 Sidebar
export default function Navbar() {
  const { state } = useStore();
  const linkCls = ({ isActive }) =>
    `flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 text-[11px] font-medium transition ${
      isActive ? 'text-brand-700' : 'text-slate-500 hover:text-brand-600'}`;

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <span className="rounded-lg bg-brand-600 p-1.5 text-white"><GraduationCap size={20} /></span>
            <span>
              <span className="block text-sm font-bold leading-tight text-slate-800">English Learning</span>
              <span className="block text-[10px] italic text-brand-600">Learn English, Your Way.</span>
            </span>
          </Link>
          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
            {state.settings.level} · {LEVEL_ZH[state.settings.level]}
          </span>
        </div>
      </header>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/97 pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_12px_rgba(0,0,0,0.06)] backdrop-blur lg:hidden">
        <div className="flex items-stretch px-1 py-1.5">
          {NAV_ITEMS.map((it) => (
            <NavLink key={it.to} to={it.to} end={it.end} className={linkCls}>
              <it.icon size={21} />
              <span className="max-w-full truncate">{it.label.split(' ')[0]}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}
