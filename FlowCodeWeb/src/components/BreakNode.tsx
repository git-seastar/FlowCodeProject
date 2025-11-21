/**
 * @file src/components/BreakNode.tsx
 * @description (V26.0-Cyclic) 루프 탈출 노드.
 * [특징] 출력 핸들이 없음 (Dead End). 컴파일러가 이를 감지하여 'break'를 생성함.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { NodeContainerStyle, NodeColors, HandleStyles } from '../styles/nodeStyles';

export function BreakNode({ data }: NodeProps) {
  const theme = NodeColors.repeat; // WhileNode와 짝꿍 (보라색)

  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: '#8e24aa', // 진한 보라색 테두리로 강조
      borderWidth: '2px',
      width: '100px',
      minHeight: '60px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      {/* 입력만 존재 */}
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      
      <strong style={{ color: '#8e24aa' }}>Break 💥</strong>
      <span style={{ fontSize: '10px', color: '#8e24aa' }}>(탈출)</span>
    </div>
  );
}