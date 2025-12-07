/**
 * @file src/styles/nodeListStyles.ts
 * @role 노드 리스트에 적용될 스타일 구성
 * @contributors
 *  - 이정교 : 임시 구성
 */
import React from 'react';
export const categoryTitleStyle: React.CSSProperties = { fontWeight: 'bold', fontSize: '14px', color: '#333', marginTop: '15px', marginBottom: '5px', paddingBottom: '3px', borderBottom: '1px solid #ddd' };
export const firstCategoryTitleStyle: React.CSSProperties = { ...categoryTitleStyle, marginTop: '5px' };
export const getNodeListButtonStyle = (color: string): React.CSSProperties => {
  const colors: Record<string, { bg: string; border: string }> = { gray: { bg: '#f4f4f4', border: '#ccc' }, green: { bg: '#d1e7dd', border: '#a3cfbb' }, lightgray: { bg: '#f5f5f5', border: '#e0e0e0' }, orange: { bg: '#fff3cd', border: '#ffe69c' }, blue: { bg: '#cff4fc', border: '#9eeaf9' }, yellow: { bg: '#fcf8e3', border: '#faebcc' }, purple: { bg: '#f3e5f5', border: '#e1bee7' }, teal: { bg: '#d4eaf7', border: '#b0cde0' }, darkblue: { bg: '#d1c4e9', border: '#b39ddb' } };
  const style = colors[color] || colors.gray;
  return { padding: '10px', background: style.bg, border: `1px solid ${style.border}`, borderRadius: 5, marginBottom: 10, cursor: 'pointer', transition: 'background 0.2s' };
};