/**
 * @file src/components/OperationNode.tsx
 * @role 연산 노드
 * @contributors
 *  - 이정교 : 기초 구조 구성
 *  - 서명교 : 리팩토링, UX 강화
 */

import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../../styles/nodeStyles';

export function OperationNode({ data }: NodeProps<any>) {
  const theme = NodeColors.operation;
  const text = data._visualOverride || `${data.opLeft||'A'} ${data.op||'+'} ${data.opRight||'B'}`;
  return (
    <div style={{ ...NodeContainerStyle, background: theme.bg, borderColor: theme.border }}>
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      <Handle type="target" position={Position.Top} id="data_in_1" style={{ ...HandleStyles.data, left: '35%' }} />
      <Handle type="target" position={Position.Top} id="data_in_2" style={{ ...HandleStyles.data, left: '65%' }} />
      
      <div style={{ textAlign: 'center', width: '100%' }}>
        <strong style={{ color: theme.text }}>Calc</strong>
        <div style={{ fontSize: '11px', color: '#555', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {data.outputVar}={text}
        </div>
      </div>
      
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={HandleStyles.data} />
    </div>
  );
}