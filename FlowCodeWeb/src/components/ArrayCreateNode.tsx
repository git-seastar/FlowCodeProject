/**
 * @file ArrayCreateNode.tsx
 * @description (V20.0 - 스타일 리팩토링)
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';

interface ArrayCreateData {
  varName: string;
  value: any;
  _visualOverride?: string | null;
}

export function ArrayCreateNode({ data }: NodeProps<ArrayCreateData>) {
  const displayText = data._visualOverride || data.value || 'None';
  const theme = NodeColors.arrayTeal;
  
  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
    }}>
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      <Handle type="target" position={Position.Top} id="data_in_1" style={HandleStyles.data} />

      <div>
        <strong>배열 생성 (let)</strong>
        <p style={{ margin: '5px 0 0', color: theme.text, fontFamily: 'monospace' }}>
          {data.varName || 'arr'} = {displayText}
        </p>
      </div>
      
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={HandleStyles.data} />
    </div>
  );
}