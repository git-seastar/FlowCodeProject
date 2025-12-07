/**
 * @file web/src/component/controlNodes/WhileNode.tsx
 * @role 반복문 노드
 * @contributors
 *  - 서명교 : 반복문 로직 전체
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors, LabelStyle } from '../../styles/nodeStyles';

export function WhileNode({ data }: NodeProps<{condition: string; _visualOverride?: string}>) {
  const theme = NodeColors.repeat;
  const text = data._visualOverride || data.condition || 'A < B';
  const returnHandle = { ...HandleStyles.data, background: '#ffeb3b', border: '1px solid #fbc02d' };

  return (
    <div style={{ ...NodeContainerStyle, background: theme.bg, borderColor: theme.border }}>
      <Handle type="target" position={Position.Top} id="data_in_1" style={{ ...HandleStyles.data, left: '35%' }} />
      <Handle type="target" position={Position.Top} id="data_in_2" style={{ ...HandleStyles.data, left: '65%' }} />
      
      <div style={{ textAlign: 'center', width: '100%' }}>
        <strong style={{ color: theme.text }}>While</strong>
        <div style={{ fontSize: '11px', color: '#555' }}>{text}</div>
      </div>
      
      <Handle type="target" position={Position.Left} id="code_in" style={{ ...HandleStyles.code, top: '25%' }} />
      
      {/* 루프 회귀 핸들 */}
      <Handle type="target" position={Position.Left} id="loop_return" style={{ ...returnHandle, top: '75%' }} />
      <div style={{ ...LabelStyle, left: '-35px', top: '75%', textAlign: 'right', color: '#555' }}>Return</div>

      <Handle type="source" position={Position.Right} id="loop_exit" style={{ ...HandleStyles.code, top: '25%' }} />
      <div style={{ ...LabelStyle, right: '-35px', top: '25%', color: '#555' }}>Exit</div>
      
      <Handle type="source" position={Position.Right} id="loop_start" style={{ ...HandleStyles.code, top: '75%' }} />
      <div style={{ ...LabelStyle, right: '-35px', top: '75%', color: '#555' }}>Start</div>
    </div>
  );
}