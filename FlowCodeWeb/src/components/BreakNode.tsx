import React from 'react'; import { Handle, Position } from 'reactflow'; import type { NodeProps } from 'reactflow'; import { NodeContainerStyle, NodeColors, HandleStyles } from '../styles/nodeStyles';
export function BreakNode() {
  return (
    <div style={{ width: '100px', height: '70px', background: NodeColors.repeat.bg, border: '1px solid #8e24aa', borderRadius: '5px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      <strong style={{ color: '#8e24aa' }}>Break</strong>
    </div>
  );
}