/**
 * @file src/styles/nodeStyles.ts
 * @version V31.0-UI-Unified
 * @description [UI 통일] 모든 노드의 크기와 스타일 기준 정의.
 * - 너비: 160px (슬림), 높이: 70px (고정).
 * - box-sizing: border-box 강제.
 */
import React from 'react';

// 1. 핸들 스타일
const baseHandleStyle: React.CSSProperties = { width: 10, height: 10 };

export const HandleStyles = {
  code: { ...baseHandleStyle, background: '#555' }, // 코드 흐름 (회색)
  data: { ...baseHandleStyle, background: '#3498db', borderRadius: '50%' } // 데이터 (파랑)
};

// 2. 라벨 스타일 (핸들 옆 텍스트)
export const LabelStyle: React.CSSProperties = {
  position: 'absolute',
  fontSize: '10px', // 폰트 조금 작게
  color: '#666',
  width: '40px',
  whiteSpace: 'nowrap',
};

// 3. [핵심] 노드 컨테이너 표준 스타일
export const NodeContainerStyle: React.CSSProperties = {
  // 크기 통일
  width: '160px',   // [변경] 200px -> 160px (슬림)
  height: '70px',   // [변경] 높이 고정
  
  // 레이아웃
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  
  // 스타일
  borderRadius: '6px',
  borderWidth: '1px',
  borderStyle: 'solid',
  fontSize: '13px', // 폰트 조정
  
  // 필수 설정
  position: 'relative',
  boxSizing: 'border-box', // 테두리 포함 크기 계산
  padding: '0 5px',
};

// 4. 색상 테마
export const NodeColors = {
  input: { bg: '#f4f4f4', border: '#ccc', text: '#333' },
  variable: { bg: '#d1e7dd', border: '#a3cfbb', text: '#0a3622' },
  assign: { bg: '#f5f5f5', border: '#e0e0e0', text: '#555' },
  operation: { bg: '#fff3cd', border: '#ffe69c', text: '#664d03' },
  if: { bg: '#fcf8e3', border: '#faebcc', text: '#8a6d3b' },
  repeat: { bg: '#f3e5f5', border: '#e1bee7', text: '#6a1b9a' },
  print: { bg: '#cff4fc', border: '#9eeaf9', text: '#055160' },
  arrayTeal: { bg: '#d4eaf7', border: '#b0cde0', text: '#31708f' },
  arrayPurple: { bg: '#d1c4e9', border: '#b39ddb', text: '#512da8' },
};