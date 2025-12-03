import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
//import './index.css'; // 전역 스타일

ReactDOM.createRoot(document.getElementById('root')!).render(
  // <React.StrictMode> // 개발 모드에서 2번 실행되는 것을 방지하려면 주석 처리 가능
    <App />
  // </React.StrictMode>,
);