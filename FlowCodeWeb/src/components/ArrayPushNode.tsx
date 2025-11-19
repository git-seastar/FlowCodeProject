/**
 * @file ArrayPushNode.tsx
 * @description (V20.0 - 스타일 리팩토링)
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';

interface ArrayPushData {
  arrayVar: string;
  valueExpr: string;
  _visualOverride?: string | null;
}

export function ArrayPushNode({ data }: NodeProps<ArrayPushData>) {
  const displayText = data._visualOverride || 
    `${data.arrayVar || 'input_1'}.push(${data.valueExpr || 'input_2'})`;
  
  // [수정 V20.0] 'arrayTeal' 테마 사용
  const theme = NodeColors.arrayTeal;

  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
    }}>
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      
      {/* 핸들 위치 미세 조정은 inline style로 유지 */}
      <Handle type="target" position={Position.Top} id="data_in_1" 
        style={{ ...HandleStyles.data, left: '30%' }} />
      <Handle type="target" position={Position.Top} id="data_in_2" 
        style={{ ...HandleStyles.data, left: '70%' }} />
      
      <div>
        <strong>배열: 요소 추가 (Push)</strong>
        <p style={{ margin: '5px 0 0', color: theme.text, fontFamily: 'monospace' }}>
          {displayText}
        </p>
      </div>
      
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
    </div>
  );
}