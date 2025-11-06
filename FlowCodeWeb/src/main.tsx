import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
// (V6 추가)
import { SkulptProvider } from './context/SkulptContext.tsx'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {/* (V6 추가) 앱 전체를 SkulptProvider로 감쌉니다. */}
    <SkulptProvider>
      <App />
    </SkulptProvider>
  </React.StrictMode>,
)