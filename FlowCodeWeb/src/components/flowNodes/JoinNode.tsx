/**
 * @file web/src/component/flowNodes/JoinNode.tsx
 * @role Join 노드
 * @contributors
 *  - 서명교 : 로직 전체
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../../styles/nodeStyles';

export function JoinNode() {
  const theme = NodeColors.if;
  return (
    <div style={{ ...NodeContainerStyle, width: '100px', background: theme.bg, borderColor: theme.border }}>
      <Handle type="target" position={Position.Left} id="code_in_1" style={{ ...HandleStyles.code, top: '30%' }} />
      <Handle type="target" position={Position.Left} id="code_in_2" style={{ ...HandleStyles.code, top: '70%' }} />
      <strong style={{ color: theme.text }}>Join</strong>
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
    </div>
  );
}