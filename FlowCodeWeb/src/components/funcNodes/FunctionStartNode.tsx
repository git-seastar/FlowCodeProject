/**
 * @file src/components/funcNodes/FunctionStartNode.tsx
 * @role 함수 내 시작 노드
 * @contributors
 *  - 이정교 : 기본 구조 구성
 *  - 서명교 : 리팩토링
 */

import React, { useEffect } from 'react';
import { Handle, Position, useUpdateNodeInternals } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeColors } from '../../styles/nodeStyles';

export interface FunctionStartData { params: string; }

export function FunctionStartNode({ id, data }: NodeProps<FunctionStartData>) {
  const theme = NodeColors.input;
  const update = useUpdateNodeInternals();
  useEffect(() => update(id), [id, data.params, update]);

  return (
    <div style={{ width: '200px', height: '70px', background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: '5px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', position: 'relative' }}>
      <strong style={{ color: theme.text }}>함수 시작 (Start)</strong>
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
    </div>
  );
}