// vite.config.ts (수정본)
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // [필수] 0.0.0.0으로 바인딩하여 외부 접속 허용
    port: 5173  // 포트 고정
  }
})