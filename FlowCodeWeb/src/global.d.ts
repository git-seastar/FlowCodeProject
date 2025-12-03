/**
 * @file global.d.ts
 * @description TypeScript 전역 타입 정의.
 * React Native WebView와의 통신을 위한 window 인터페이스 확장.
 */
interface Window {
  ReactNativeWebView: {
    postMessage: (message: string) => void;
  };
}