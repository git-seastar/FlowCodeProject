/**
 * @file web/src/component/flowNodes/InputNode.tsx
 * @role Input 노드
 * @contributors
 *  - 서명교 : 로직 전체
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeColors } from '../../styles/nodeStyles';

export function InputNode({ data }: NodeProps<{}>) {
  const theme = NodeColors.input;
  return (
    <div style={{
      width: '100px', height: '70px',
      background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: '5px',
      display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box',
      color: theme.text, fontWeight: 'bold'
    }}>
      Start
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
    </div>
  );
}