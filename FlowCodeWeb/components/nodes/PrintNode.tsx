import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

// 출력 노드의 스타일과 구조를 정의합니다.
export function PrintNode({ data }: NodeProps<{ label: string }>) {
  return (
    <div style={{
      background: '#cff4fc',
      border: '1px solid #9eeaf9',
      borderRadius: '5px',
      padding: '10px 15px',
      fontSize: '14px',
      width: '200px',
    }}>
      <Handle type="target" position={Position.Top} />
      <div>
        <strong>출력</strong>
        <p style={{ margin: '5px 0 0', color: '#055160' }}>{data.label}</p>
      </div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}