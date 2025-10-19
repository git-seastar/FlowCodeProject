import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

// 변수 선언 노드의 스타일과 구조를 정의합니다.
export function VariableNode({ data }: NodeProps<{ label: string }>) {
  return (
    <div style={{
      background: '#d1e7dd',
      border: '1px solid #a3cfbb',
      borderRadius: '5px',
      padding: '10px 15px',
      fontSize: '14px',
      width: '200px',
    }}>
      {/* Handle은 다른 노드와 연결되는 '연결점'입니다. */}
      {/* type="target"은 들어오는 연결점, type="source"는 나가는 연결점입니다. */}
      <Handle type="target" position={Position.Top} />
      <div>
        <strong>변수 선언</strong>
        <p style={{ margin: '5px 0 0', color: '#0a3622' }}>{data.label}</p>
      </div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}