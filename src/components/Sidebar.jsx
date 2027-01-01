import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, BookOpen, NotebookPen, PenLine, Headphones, BarChart3, Settings, GraduationCap } from 'lucide-react';

export const NAV_ITEMS = [
  { to: '/', label: '首頁 Home', icon: Home, end: true },
  { to: '/vocabulary', label: '單字 Vocabulary', icon: BookOpen },
  { to: '/grammar', label: '文法 Grammar', icon: NotebookPen },
  { to: '/quiz', label: '測驗 Quiz', icon: PenLine },
  { to: '/listening', label: '聽力 Listening', icon: Headphones },
  { to: '/progress', label: '學習紀錄 Progress', icon: BarChart3 },
  { to: '/settings', label: '設定 Settings', icon: Settings },
];

const linkCls = ({ isActive }) =>
  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
    isActive ? 'bg-brand-600 text-white shadow-md shadow-brand-600/25' : 'text-slate-600 hover:bg-brand-50 hover:text-brand-700'}`;

export default function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
      <NavLink to="/" className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
        <span className="rounded-xl bg-brand-600 p-2 text-white"><GraduationCap size={24} /></span>
        <span>
          <span className="block text-base font-bold leading-tight text-slate-800">English Learning</span>
          <span className="block text-xs italic text-brand-600">Learn English, Your Way.</span>
        </span>
      </NavLink>
      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        {NAV_ITEMS.map((it) => (
          <NavLink key={it.to} to={it.to} end={it.end} className={linkCls}>
            <it.icon size={19} /> {it.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-slate-100 p-4 text-xs leading-relaxed text-slate-400">
        個人學習紀錄保存在這台裝置的瀏覽器中（LocalStorage），可隨時在設定頁匯出備份。
      </div>
    </aside>
  );
}
