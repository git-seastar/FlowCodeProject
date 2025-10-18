import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  //https 서버 활성화 코드, ngrok 사용으로 계획 변경하며 사용 안 할 것
  server : 
  {
    //https : true
  }
})
