import React from 'react';
export const baseHandleStyle: React.CSSProperties = { width: 10, height: 10 };
export const HandleStyles = {
  code: { ...baseHandleStyle, background: '#555' },
  data: { ...baseHandleStyle, background: '#3498db', borderRadius: '50%' }
};
export const LabelStyle: React.CSSProperties = { position: 'absolute', fontSize: '12px', color: '#555', padding: '0 5px' };
export const NodeContainerStyle: React.CSSProperties = { borderRadius: '5px', padding: '10px 15px', fontSize: '14px', width: '200px', position: 'relative', border: '1px solid transparent' };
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