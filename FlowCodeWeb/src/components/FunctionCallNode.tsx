import React from 'react'; import { Handle, Position } from 'reactflow'; import type { NodeProps } from 'reactflow'; import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';
export function FunctionCallNode({ data }: NodeProps<{ funcName: string; outputVar: string }>) {
  const theme = NodeColors.operation;
  return (
    <div style={{ width: '200px', height: '70px', background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: '5px', display: 'flex', flexDirection: 'column', justifyContent: 'center', boxSizing: 'border-box', position: 'relative' }}>
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      <Handle type="target" position={Position.Top} id="data_in_1" style={{ ...HandleStyles.data, left: '25%' }} />
      <Handle type="target" position={Position.Top} id="data_in_2" style={{ ...HandleStyles.data, left: '50%' }} />
      <Handle type="target" position={Position.Top} id="data_in_3" style={{ ...HandleStyles.data, left: '75%' }} />
      <div style={{ textAlign: 'center' }}><strong style={{ color: theme.text }}>Call</strong><div style={{ fontSize: '12px', color: '#555' }}>{data.outputVar ? `${data.outputVar} = ` : ''}{data.funcName}(...)</div></div>
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={HandleStyles.data} />
    </div>
  );
}