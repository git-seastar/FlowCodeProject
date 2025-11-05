/**
 * @file global.d.ts
 * @description 이 프로젝트에서 사용되는 전역(global) 변수들의 타입을 타입스크립트에게 알려주는 파일입니다.
 */
interface Window {
  ReactNativeWebView: {
    postMessage: (message: string) => void;
  };
}

/**
 * npm으로 설치한 Skulpt 라이브러리가 전역 스코프에 'Sk'라는 객체를 생성한다고
 * 타입스크립트에게 알려줍니다.
 */
declare const Sk: any;

