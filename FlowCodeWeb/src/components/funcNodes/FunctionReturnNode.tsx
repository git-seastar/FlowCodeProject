/**
 * @file src/components/funcNodes/FunctionReturnNode.tsx
 * @role 함수값 반환 노드
 * @contributors
 *  - 이정교 : 기본 구조 구성
 */

import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeColors } from '../../styles/nodeStyles';

export function FunctionReturnNode({ data }: NodeProps<{ expression: string }>) {
  const theme = NodeColors.arrayTeal;
  return (
    <div style={{ width: '200px', height: '70px', background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: '5px', display: 'flex', flexDirection: 'column', justifyContent: 'center', boxSizing: 'border-box', position: 'relative' }}>
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      <Handle type="target" position={Position.Top} id="data_in_1" style={HandleStyles.data} />
      
      <div style={{ textAlign: 'center' }}>
        <strong style={{ color: theme.text }}>Return</strong>
        <div style={{ fontSize: '12px', color: '#555' }}>{data.expression || '(void)'}</div>
      </div>
    </div>
  );
}