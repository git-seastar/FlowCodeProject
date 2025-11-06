/**
 * @file SkulptContext.tsx
 * @description (V6 - '새로운' 로직)
 * Skulpt CDN 스크립트의 로딩을 관리하고,
 * 라이브러리가 준비되었을 때만 앱의 나머지 부분이 작동하도록
 * 'isSkulptReady' 상태를 제공하는 '로딩 관리자'입니다.
 */
import React, { createContext, useContext, useState, useEffect, PropsWithChildren } from 'react';

// Context가 제공할 값의 타입
interface SkulptContextType {
  isSkulptReady: boolean; // Skulpt가 로드되었는지 여부
  error: string | null;     // 로드 중 에러가 발생했는지
}

// 1. Context 생성
const SkulptContext = createContext<SkulptContextType | undefined>(undefined);

// 2. Skulpt 로더 Provider 컴포넌트
export function SkulptProvider({ children }: PropsWithChildren) {
  const [isSkulptReady, setIsSkulptReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // 이미 로드되었는지 확인 (중복 로드 방지)
    if (typeof Sk !== 'undefined') {
      setIsSkulptReady(true);
      return;
    }

    // --- Skulpt CDN 스크립트 동적 로드 ---
    const skulptSrc = 'https://cdnjs.cloudflare.com/ajax/libs/skulpt/1.2.0/skulpt.min.js';
    const stdlibSrc = 'https://cdnjs.cloudflare.com/ajax/libs/skulpt/1.2.0/skulpt-stdlib.js';

    let script1: HTMLScriptElement, script2: HTMLScriptElement;

    script1 = document.createElement('script');
    script1.src = skulptSrc;
    script1.async = true;

    script1.onload = () => {
      // 1. skulpt.min.js 로드 성공
      console.log('[SkulptContext] skulpt.min.js 로드 성공');
      
      script2 = document.createElement('script');
      script2.src = stdlibSrc;
      script2.async = true;

      script2.onload = () => {
        // 2. skulpt-stdlib.js 로드 성공
        console.log('[SkulptContext] skulpt-stdlib.js 로드 성공');
        // 모든 라이브러리가 준비됨
        setIsSkulptReady(true);
      };
      script2.onerror = () => {
        console.error('[SkulptContext] skulpt-stdlib.js 로드 실패');
        setError('Skulpt 표준 라이브러리 로드에 실패했습니다.');
      };
      document.body.appendChild(script2);
    };

    script1.onerror = () => {
      console.error('[SkulptContext] skulpt.min.js 로드 실패');
      setError('Skulpt 코어 라이브러리 로드에 실패했습니다.');
    };
    
    document.body.appendChild(script1);

    // 컴포넌트 언마운트 시 스크립트 태그 정리
    return () => {
      if (script1) document.body.removeChild(script1);
      if (script2) document.body.removeChild(script2);
    };
  }, []); // 이 useEffect는 마운트 시 단 한 번만 실행됩니다.

  const value = { isSkulptReady, error };

  return (
    <SkulptContext.Provider value={value}>
      {children}
    </SkulptContext.Provider>
  );
}

// 3. 다른 컴포넌트에서 Context를 쉽게 사용할 수 있게 해주는 Custom Hook
export function useSkulpt() {
  const context = useContext(SkulptContext);
  if (context === undefined) {
    throw new Error('useSkulpt must be used within a SkulptProvider');
  }
  return context;
}