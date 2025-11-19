/**
 * @file ArraySetNode.tsx
 * @description (V20.0 - 스타일 리팩토링)
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';

interface ArraySetData {
  arrayVar: string;
  indexExpr: string;
  valueExpr: string;
  _visualOverride?: string | null;
}

export function ArraySetNode({ data }: NodeProps<ArraySetData>) {
  const displayText = data._visualOverride || 
    `${data.arrayVar || 'input_1'}[${data.indexExpr || 'input_2'}] = ${data.valueExpr || 'input_3'}`;
  
  const theme = NodeColors.arrayPurple;

  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
    }}>
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      
      <Handle type="target" position={Position.Top} id="data_in_1" 
        style={{ ...HandleStyles.data, left: '25%' }} />
      <Handle type="target" position={Position.Top} id="data_in_2" 
        style={{ ...HandleStyles.data, left: '50%' }} />
      <Handle type="target" position={Position.Top} id="data_in_3" 
        style={{ ...HandleStyles.data, left: '75%' }} />
      
      <div>
        <strong>배열: 요소 변경 (Set)</strong>
        <p style={{ margin: '5px 0 0', color: theme.text, fontFamily: 'monospace' }}>
          {displayText}
        </p>
      </div>
      
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
    </div>
  );
}