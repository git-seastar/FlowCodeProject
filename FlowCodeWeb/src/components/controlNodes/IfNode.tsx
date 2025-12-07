/**
 * @file web/src/component/controlNodes/IfNode.tsx
 * @role 제어문 노드
 * @contributors
 *  - 서명교 : 제어문 로직 전체
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors, LabelStyle } from '../../styles/nodeStyles';

export function IfNode({ data }: NodeProps<{condition: string; _visualOverride?: string}>) {
  const theme = NodeColors.if;
  const text = data._visualOverride || data.condition || 'A > B';

  return (
    <div style={{ ...NodeContainerStyle, background: theme.bg, borderColor: theme.border }}>
      {/* 데이터 입력 핸들 */}
      <Handle type="target" position={Position.Top} id="data_in_1" style={{ ...HandleStyles.data, left: '35%' }} />
      <Handle type="target" position={Position.Top} id="data_in_2" style={{ ...HandleStyles.data, left: '65%' }} />
      
      <div style={{ textAlign: 'center', width: '100%' }}>
        <strong style={{ color: theme.text }}>If</strong>
        <div style={{ fontSize: '11px', color: '#555' }}>{text}</div>
      </div>

      {/* 코드 흐름 핸들 */}
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      
      <Handle type="source" position={Position.Right} id="code_out_true" style={{ ...HandleStyles.code, top: '25%' }} />
      <div style={{ ...LabelStyle, right: '-35px', top: '25%', color: '#555' }}>True</div>
      
      <Handle type="source" position={Position.Right} id="code_out_false" style={{ ...HandleStyles.code, top: '75%' }} />
      <div style={{ ...LabelStyle, right: '-35px', top: '75%', color: '#555' }}>False</div>
    </div>
  );
}