import React from 'react'; import { Handle, Position } from 'reactflow'; import type { NodeProps } from 'reactflow'; import { HandleStyles, NodeContainerStyle, NodeColors, LabelStyle } from '../styles/nodeStyles';
export function WhileNode({ data }: NodeProps<{condition: string}>) {
  const theme = NodeColors.repeat;
  const returnHandle = { ...HandleStyles.data, background: '#555' };
  return (
    <div style={{ ...NodeContainerStyle, background: theme.bg, borderColor: theme.border, width: '200px', height: '70px', display: 'flex', flexDirection: 'column', justifyContent: 'center', boxSizing: 'border-box' }}>
      <Handle type="target" position={Position.Top} id="data_in_1" style={{ ...HandleStyles.data, left: '35%' }} />
      <Handle type="target" position={Position.Top} id="data_in_2" style={{ ...HandleStyles.data, left: '65%' }} />
      <div style={{ textAlign: 'center' }}><strong style={{ color: theme.text }}>While</strong><div style={{ fontSize: '12px', color: '#555' }}>{data.condition}</div></div>
      <Handle type="target" position={Position.Left} id="code_in" style={{ ...HandleStyles.code, top: '25%' }} />
      <Handle type="target" position={Position.Left} id="loop_return" style={{ ...returnHandle, top: '75%' }} />
      <div style={{ ...LabelStyle, left: '-50px', top: '75%', width: '40px', textAlign: 'right', color: '#555' }}>Return</div>
      <Handle type="source" position={Position.Right} id="loop_exit" style={{ ...HandleStyles.code, top: '25%' }} />
      <div style={{ ...LabelStyle, right: '-50px', top: '25%', width: '40px', textAlign: 'left', color: '#555' }}>Exit</div>
      <Handle type="source" position={Position.Right} id="loop_start" style={{ ...HandleStyles.code, top: '75%' }} />
      <div style={{ ...LabelStyle, right: '-50px', top: '75%', width: '40px', textAlign: 'left', color: '#555' }}>Start</div>
    </div>
  );
}