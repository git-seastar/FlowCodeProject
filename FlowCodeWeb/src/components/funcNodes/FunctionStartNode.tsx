import React, { useEffect } from 'react'; import { Handle, Position, useUpdateNodeInternals } from 'reactflow'; import type { NodeProps } from 'reactflow'; import { HandleStyles, NodeContainerStyle, NodeColors } from '../../styles/nodeStyles';

export interface FunctionStartData { params: string; }

export function FunctionStartNode({ id, data }: NodeProps<FunctionStartData>) {
  const theme = NodeColors.input;
  const update = useUpdateNodeInternals(); useEffect(() => update(id), [id, data.params, update]);

  return (
    <div style={{ width: '200px', height: '70px', background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: '5px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', position: 'relative' }}>
      <strong style={{ color: theme.text }}>함수 시작 (Start)</strong>
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      {/* 데이터 핸들 제거됨: 파라미터는 드롭다운 선택 */}
    </div>
  );
}