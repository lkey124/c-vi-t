import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Cấu hình Vite cho dự án Cổ Việt — ECLERO
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
  },
});
