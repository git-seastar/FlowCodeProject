/**
 * @file RepeatNode.tsx
 * @description (V20.0 - 스타일 리팩토링)
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors, LabelStyle } from '../styles/nodeStyles';

interface RepeatData {
  iterations: string | number;
  _visualOverride?: string | null;
}

export function RepeatNode({ data }: NodeProps<RepeatData>) {
  const displayText = data._visualOverride || data.iterations || 'N';
  const theme = NodeColors.repeat;
  
  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
    }}>
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      <Handle type="target" position={Position.Top} id="data_in_1" style={HandleStyles.data} />
      
      <div>
        <strong>반복 (Loop)</strong>
        <p style={{ margin: '5px 0 0', color: theme.text, fontFamily: 'monospace' }}>
          {`${displayText}`}회 반복
        </p>
      </div>
      
      {/* (하단 Body 핸들 없음) */}
      
      <Handle 
        type="source" 
        position={Position.Right} 
        id="code_out_join" 
        style={{ ...HandleStyles.code, top: '50%' }} 
      />
      <div style={{ ...LabelStyle, right: '-40px', top: 'calc(50% - 8px)' }}>
        Join
      </div>
    </div>
  );
}