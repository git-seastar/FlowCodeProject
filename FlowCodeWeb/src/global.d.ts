// 이 파일은 타입스크립트에게 window 객체 안에 ReactNativeWebView 객체가 존재할 수 있음을 알려주는 역할을 합니다.
// 이 파일이 없으면 타입스크립트는 window.ReactNativeWebView를 알 수 없는 속성으로 간주하여 오류를 발생시킵니다.
interface Window {
  ReactNativeWebView: {
    postMessage: (message: string) => void;
  };
}