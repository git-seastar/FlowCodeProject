import React from 'react'; import { Handle, Position } from 'reactflow'; import type { NodeProps } from 'reactflow'; import { HandleStyles, NodeContainerStyle, NodeColors, LabelStyle } from '../styles/nodeStyles';
export function IfNode({ data }: NodeProps<{condition: string}>) {
  const theme = NodeColors.if;
  return (
    <div style={{ ...NodeContainerStyle, background: theme.bg, borderColor: theme.border, width: '200px', height: '70px', display: 'flex', flexDirection: 'column', justifyContent: 'center', boxSizing: 'border-box' }}>
      <Handle type="target" position={Position.Top} id="data_in_1" style={{ ...HandleStyles.data, left: '35%' }} />
      <Handle type="target" position={Position.Top} id="data_in_2" style={{ ...HandleStyles.data, left: '65%' }} />
      <div style={{ textAlign: 'center' }}><strong style={{ color: theme.text }}>If</strong><div style={{ fontSize: '12px', color: '#555' }}>{data.condition}</div></div>
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      <Handle type="source" position={Position.Right} id="code_out_true" style={{ ...HandleStyles.code, top: '25%' }} />
      <div style={{ ...LabelStyle, right: '-50px', top: '25%', width: '40px', color: '#555' }}>True</div>
      <Handle type="source" position={Position.Right} id="code_out_false" style={{ ...HandleStyles.code, top: '75%' }} />
      <div style={{ ...LabelStyle, right: '-50px', top: '75%', width: '40px', color: '#555' }}>False</div>
    </div>
  );
}