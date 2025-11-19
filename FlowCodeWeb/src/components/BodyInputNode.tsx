/**
 * @file BodyInputNode.tsx
 * @description (V20.0 - 스타일 리팩토링)
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';

export function BodyInputNode({ data }: NodeProps<{}>) {
  const theme = NodeColors.repeat; // Repeat와 같은 계열

  return (
    <div style={{ 
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
      width: 150 
    }}>
      <strong>반복문 본문 (Body) 시작</strong>
      
      <p style={{ margin: '5px 0 0', color: theme.text, fontFamily: 'monospace', fontSize: '12px' }}>
        (출력: loopIndex)
      </p>
      
      <Handle 
        type="source" 
        position={Position.Right} 
        id="code_out" 
        style={HandleStyles.code} 
      />
      <Handle 
        type="source" 
        position={Position.Bottom} 
        id="data_out_1" 
        style={HandleStyles.data} 
      />
    </div>
  );
}