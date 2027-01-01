import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages 專案頁面部署於 /<repo-name>/ 子路徑，例如 /English/
// 本機 dev 使用 '/'，build 時使用 '/English/'（HashRouter 不受影響）
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? '/English/' : '/',
}));
