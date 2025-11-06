import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'

// V6 SkulptProvider를 사용하지 않는 V5.9 롤백 상태 유지
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)