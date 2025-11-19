/**
 * @file src/styles/nodeStyles.ts
 * @description (신규 V20.0) 노드 스타일 상수화
 * 프로젝트 전반에서 사용되는 노드 스타일, 핸들 스타일, 색상 테마를 한곳에서 관리합니다.
 * (DRY 원칙 적용)
 */
import React from 'react';

// 1. 핸들(연결점) 스타일
const baseHandleStyle: React.CSSProperties = { 
  width: 10, 
  height: 10 
};

export const HandleStyles = {
  code: { 
    ...baseHandleStyle, 
    background: '#555' // 코드 흐름 (회색)
  },
  data: { 
    ...baseHandleStyle, 
    background: '#3498db', // 데이터 흐름 (파란색)
    borderRadius: '50%' 
  }
};

// 2. 라벨 스타일 (If, Repeat 노드의 핸들 옆 텍스트)
export const LabelStyle: React.CSSProperties = {
  position: 'absolute',
  fontSize: '12px',
  color: '#555',
  padding: '0 5px',
};

// 3. 노드 컨테이너 기본 스타일
export const NodeContainerStyle: React.CSSProperties = {
  borderRadius: '5px',
  padding: '10px 15px',
  fontSize: '14px',
  width: '200px',
  position: 'relative', // 라벨 위치 잡기 위해 필요
  border: '1px solid transparent', // 테두리 색상은 테마에서 덮어씌움
};

// 4. 노드 색상 테마 (배경색, 테두리색, 텍스트색)
export const NodeColors = {
  // 흐름 제어
  input: { bg: '#f4f4f4', border: '#ccc', text: '#333' }, // Input, BodyInput 등
  
  // 변수 및 연산
  variable: { bg: '#d1e7dd', border: '#a3cfbb', text: '#0a3622' }, // Variable
  assign: { bg: '#f5f5f5', border: '#e0e0e0', text: '#555' },     // Assign
  operation: { bg: '#fff3cd', border: '#ffe69c', text: '#664d03' }, // Operation
  
  // 제어문
  if: { bg: '#fcf8e3', border: '#faebcc', text: '#8a6d3b' },       // If
  repeat: { bg: '#f3e5f5', border: '#e1bee7', text: '#6a1b9a' },   // Repeat
  
  // 입출력
  print: { bg: '#cff4fc', border: '#9eeaf9', text: '#055160' },    // Print
  
  // 배열
  arrayTeal: { bg: '#d4eaf7', border: '#b0cde0', text: '#31708f' }, // ArrayCreate, ArrayPush
  arrayPurple: { bg: '#d1c4e9', border: '#b39ddb', text: '#512da8' }, // ArraySet
};