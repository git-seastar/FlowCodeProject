import React, { useEffect } from 'react'; import { Handle, Position, useUpdateNodeInternals } from 'reactflow'; import type { NodeProps } from 'reactflow'; import { HandleStyles, NodeColors } from '../styles/nodeStyles';
export function FunctionStartNode({ id, data }: NodeProps<{ params: string }>) {
  const theme = NodeColors.input; const params = (data.params || '').split(',').filter(p => p.trim());
  const update = useUpdateNodeInternals(); useEffect(() => update(id), [id, data.params, update]);
  return (
    <div style={{ width: '200px', height: '70px', background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: '5px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', position: 'relative' }}>
      <strong style={{ color: theme.text }}>함수 시작</strong>
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      {params.map((p, i) => <div key={p} style={{ position: 'absolute', bottom: '-10px', left: `${(i+1)*(100/(params.length+1))}%` }}><Handle type="source" position={Position.Bottom} id={`data_out_${p}`} style={HandleStyles.data} /><span style={{ fontSize: '9px' }}>{p}</span></div>)}
    </div>
  );
}