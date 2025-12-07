/**
 * @file src/styles/nodeStyles.ts
 * @role 각 노드 별로 적용될 스타일 구성
 * @contributors
 *  - 이정교 : 임시 구성
 */
import React from 'react';

// 1. 핸들 스타일
const baseHandleStyle: React.CSSProperties = { width: 10, height: 10 };

export const HandleStyles = {
  code: { ...baseHandleStyle, background: '#555' }, 
  data: { ...baseHandleStyle, background: '#3498db', borderRadius: '50%' }
};

// 2. 라벨 스타일
export const LabelStyle: React.CSSProperties = {
  position: 'absolute',
  fontSize: '10px',
  color: '#666',
  width: '40px',
  whiteSpace: 'nowrap',
};

// 3. 노드 컨테이너 표준 스타일
export const NodeContainerStyle: React.CSSProperties = {
  width: '160px',
  height: '70px',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  borderRadius: '6px',
  borderWidth: '1px',
  borderStyle: 'solid',
  fontSize: '13px',
  position: 'relative',
  boxSizing: 'border-box',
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