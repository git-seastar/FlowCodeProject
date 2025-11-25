import React from 'react'; import { Handle, Position } from 'reactflow'; import type { NodeProps } from 'reactflow'; import { NodeContainerStyle, NodeColors } from '../styles/nodeStyles';
export function FunctionDefineNode({ data }: NodeProps<{ funcName: string; params: string }>) {
  const theme = NodeColors.arrayTeal; 
  return (
    <div style={{ width: '200px', height: '70px', background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: '5px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', boxSizing: 'border-box', cursor: 'pointer' }}>
      <strong style={{ color: theme.text }}>Function Define</strong>
      <div style={{ fontSize: '12px', fontFamily: 'monospace', color: '#555', marginTop: '2px' }}>{data.funcName}({data.params})</div>
      <div style={{ fontSize: '9px', color: '#666', marginTop: '2px' }}>(Double Click)</div>
    </div>
  );
}