/**
 * @file src/styles/formStyles.ts
 * @description (V23.0) 편집 모달(EditModal) 내의 폼 요소들을 위한 공통 스타일.
 * 모든 폼 컴포넌트에서 이 스타일을 import하여 일관된 디자인을 유지합니다.
 */
import React from 'react';

/** 라벨 스타일: 입력 필드 위의 제목 */
export const labelStyle: React.CSSProperties = {
  marginTop: '10px',
  display: 'block',
  fontSize: '12px',
  fontWeight: 'bold',
  color: '#333',
};

/** 입력 필드 스타일: 텍스트 박스 */
export const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px',
  boxSizing: 'border-box',
  borderRadius: '4px',
  border: '1px solid #ccc',
  fontSize: '14px',
  fontFamily: 'monospace', // 코드는 고정폭 글꼴로 표시
};

/** 도움말/안내 문구 스타일 */
export const helpTextStyle: React.CSSProperties = {
  fontSize: '12px',
  color: '#666',
  marginTop: '5px',
};