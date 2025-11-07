/**
 * @file global.d.ts
 * @description (V9) Skulpt/Pyodide 관련 전역 타입을 모두 제거합니다.
 */
interface Window {
  ReactNativeWebView: {
    postMessage: (message: string) => void;
  };
}

// (제거) declare const Sk: any;
// (제거) declare function loadPyodide(...);