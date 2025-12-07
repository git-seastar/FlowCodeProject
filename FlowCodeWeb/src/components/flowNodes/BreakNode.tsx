/**
 * @file web/src/component/flowNodes/BreakNode.tsx
 * @role 탈출 노드
 * @contributors
 *  - 서명교 : 로직 전체
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../../styles/nodeStyles';

export function BreakNode() {
  const theme = NodeColors.repeat;
  return (
    <div style={{ ...NodeContainerStyle, width: '100px', background: theme.bg, borderColor: '#8e24aa' }}>
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      <strong style={{ color: '#8e24aa' }}>Break</strong>
    </div>
  );
}