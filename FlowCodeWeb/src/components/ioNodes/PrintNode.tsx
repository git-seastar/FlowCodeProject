/**
 * @file src/components/ioNodes/PrintNode.tsx
 * @role 출력 노드
 * @contributors
 *  - 이정교
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../../styles/nodeStyles';

export function PrintNode({ data }: NodeProps<any>) {
  const theme = NodeColors.print;
  const text = data._visualOverride || data.expression || '...';
  return (
    <div style={{ ...NodeContainerStyle, background: theme.bg, borderColor: theme.border }}>
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      <Handle type="target" position={Position.Top} id="data_in_1" style={HandleStyles.data} />
      
      <div style={{ textAlign: 'center', width: '100%' }}>
        <strong style={{ color: theme.text }}>Print</strong>
        <div style={{ fontSize: '11px', color: '#555', overflow: 'hidden', textOverflow: 'ellipsis' }}>{text}</div>
      </div>
      
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
    </div>
  );
}