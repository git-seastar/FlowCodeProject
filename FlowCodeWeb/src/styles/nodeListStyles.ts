/**
 * @file src/styles/nodeListStyles.ts
 * @description (신규 V23.1) NodeList 컴포넌트 전용 스타일.
 * 코드의 가독성을 위해 스타일 정의를 별도 파일로 분리했습니다.
 */
import React from 'react';

// 카테고리 제목 스타일 (일반)
export const categoryTitleStyle: React.CSSProperties = {
  fontWeight: 'bold',
  fontSize: '14px',
  color: '#333',
  marginTop: '15px',
  marginBottom: '5px',
  paddingBottom: '3px',
  borderBottom: '1px solid #ddd',
};

// 첫 번째 카테고리용 스타일 (상단 여백 조정)
export const firstCategoryTitleStyle: React.CSSProperties = {
  ...categoryTitleStyle,
  marginTop: '5px',
};

// 노드 추가 버튼 스타일 생성 함수
export const getNodeListButtonStyle = (color: string): React.CSSProperties => {
  // 색상 테마 정의
  const colors: Record<string, { bg: string; border: string }> = {
    gray: { bg: '#f4f4f4', border: '#ccc' },
    green: { bg: '#d1e7dd', border: '#a3cfbb' },
    lightgray: { bg: '#f5f5f5', border: '#e0e0e0' },
    orange: { bg: '#fff3cd', border: '#ffe69c' },
    blue: { bg: '#cff4fc', border: '#9eeaf9' },
    yellow: { bg: '#fcf8e3', border: '#faebcc' },
    purple: { bg: '#f3e5f5', border: '#e1bee7' },
    teal: { bg: '#d4eaf7', border: '#b0cde0' },
    darkblue: { bg: '#d1c4e9', border: '#b39ddb' },
  };

  const style = colors[color] || colors.gray;

  return {
    padding: '10px',
    background: style.bg,
    border: `1px solid ${style.border}`,
    borderRadius: 5,
    marginBottom: 10,
    cursor: 'pointer',
    transition: 'background 0.2s', // (옵션) 호버 효과를 위한 트랜지션
  };
};