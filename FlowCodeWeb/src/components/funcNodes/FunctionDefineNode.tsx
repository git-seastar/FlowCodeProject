/**
 * @file src/components/FunctionDefineNode.tsx
 * @version V28.0-Final-UI
 * @description [UI 통일] 더블 클릭 안내 제거, 표준 스타일 적용.
 * - 우클릭으로 편집하므로 불필요한 텍스트 삭제.
 */
import React from 'react';
import type { NodeProps } from 'reactflow'; // type import
import { NodeContainerStyle, NodeColors } from '../../styles/nodeStyles';

export interface FunctionDefineData {
  funcName: string;
  params: string;
}

export function FunctionDefineNode({ data }: NodeProps<FunctionDefineData>) {
  const theme = NodeColors.arrayTeal; // 함수 테마

  return (
    <div style={{
      ...NodeContainerStyle, // Width 200px, Height 70px
      background: theme.bg,
      border: `1px solid ${theme.border}`,
      
      // 레이아웃 정렬
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      boxSizing: 'border-box',
      // cursor: 'pointer' 제거 (일반 노드와 동일하게 취급)
    }}>
      <strong style={{ color: theme.text }}>Function Define</strong>
      
      <div style={{ 
        fontSize: '12px', 
        fontFamily: 'monospace', 
        color: '#555', 
        marginTop: '2px',
        background: 'rgba(255,255,255,0.5)', 
        borderRadius: '3px', 
        padding: '0 4px',
        maxWidth: '180px',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis'
      }}>
        {/* 함수명(매개변수) 표시 */}
        {data.funcName || 'myFunc'}({data.params || ''})
      </div>
    </div>
  );
}