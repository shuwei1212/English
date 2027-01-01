import React, { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { StoreProvider, useStore } from './hooks/useLearningState.jsx';
import Sidebar from './components/Sidebar.jsx';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import Vocabulary from './pages/Vocabulary.jsx';
import Grammar from './pages/Grammar.jsx';
import Quiz from './pages/Quiz.jsx';
import Listening from './pages/Listening.jsx';
import Progress from './pages/Progress.jsx';
import Settings from './pages/Settings.jsx';

// 累積實際停留學習時間：每 15 秒在頁面可見時記錄到今日統計（不重複計時聽力以外的操作）
function StudyTimer() {
  const { addActivity } = useStore();
  useEffect(() => {
    const id = setInterval(() => {
      if (!document.hidden) addActivity({ studySeconds: 15 });
    }, 15000);
    return () => clearInterval(id);
  }, [addActivity]);
  return null;
}

export default function App() {
  return (
    <StoreProvider>
      <StudyTimer />
      <div className="min-h-screen">
        <Sidebar />
        <Navbar />
        <main className="mx-auto w-full max-w-7xl px-4 pb-24 pt-6 sm:px-6 lg:ml-64 lg:w-auto lg:px-8 lg:pb-10">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/vocabulary" element={<Vocabulary />} />
            <Route path="/grammar" element={<Grammar />} />
            <Route path="/quiz" element={<Quiz />} />
            <Route path="/listening" element={<Listening />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Home />} />
          </Routes>
          <footer className="mt-10 border-t border-slate-200 pt-4 text-center text-xs text-slate-400">
            English Learning — Learn English, Your Way. · 個人學習紀錄僅存於本機瀏覽器
          </footer>
        </main>
      </div>
    </StoreProvider>
  );
}
