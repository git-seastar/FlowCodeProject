/**
 * @file src/components/JoinNode.tsx
 * @description (V26.0-Cyclic) 흐름 병합 노드.
 * 논리적 기능은 없으며(Pass-through), 여러 흐름을 모아 'While Return' 등으로 보낼 때 사용.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';

export function JoinNode({ data }: NodeProps) {
  const theme = NodeColors.if; // IfNode와 짝꿍 (노란색)

  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
      width: '100px',
      minHeight: '60px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      {/* 다중 입력을 위한 핸들 배치 */}
      <Handle type="target" position={Position.Left} id="code_in_1" style={{ ...HandleStyles.code, top: '30%' }} />
      <Handle type="target" position={Position.Left} id="code_in_2" style={{ ...HandleStyles.code, top: '70%' }} />
      
      <strong style={{ color: theme.text }}>Join</strong>

      {/* 출력 */}
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
    </div>
  );
}