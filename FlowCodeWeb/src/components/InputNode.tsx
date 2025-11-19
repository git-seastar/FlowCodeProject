/**
 * @file InputNode.tsx
 * @description (V20.0 - 스타일 리팩토링)
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';

export function InputNode({ data }: NodeProps<{ label: string }>) {
  const theme = NodeColors.input;

  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
      width: 150 // InputNode는 조금 작게 유지
    }}>
      <div>
        <strong>시작</strong>
      </div>
      
      {/* 코드 흐름 (출력) */}
      <Handle 
        type="source" 
        position={Position.Right} 
        id="code_out" 
        style={HandleStyles.code} 
      />
    </div>
  );
}