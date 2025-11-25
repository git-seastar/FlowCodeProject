import React from 'react'; import { Handle, Position } from 'reactflow'; import type { NodeProps } from 'reactflow'; import { NodeContainerStyle, NodeColors, HandleStyles } from '../styles/nodeStyles';
export function JoinNode() {
  return (
    <div style={{ width: '100px', height: '70px', background: NodeColors.if.bg, border: `1px solid ${NodeColors.if.border}`, borderRadius: '5px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>
      <Handle type="target" position={Position.Left} id="code_in_1" style={{ ...HandleStyles.code, top: '30%' }} />
      <Handle type="target" position={Position.Left} id="code_in_2" style={{ ...HandleStyles.code, top: '70%' }} />
      <strong style={{ color: NodeColors.if.text }}>Join</strong>
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
    </div>
  );
}