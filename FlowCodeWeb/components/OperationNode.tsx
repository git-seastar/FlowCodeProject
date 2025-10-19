/**
 * @file OperationNode.tsx
 * @description '연산' 기능을 위한 커스텀 노드 컴포넌트입니다.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

export function OperationNode({ data }: NodeProps<{ label: string }>) {
  return (
    // 노드의 전체적인 스타일을 정의합니다. (연산을 의미하는 주황색 계열)
    <div style={{
      background: '#fff3cd',
      border: '1px solid #ffe69c',
      borderRadius: '5px',
      padding: '10px 15px',
      fontSize: '14px',
      width: '200px',
    }}>
      {/* Handle은 다른 노드와 연결되는 '연결점'입니다. */}
      <Handle type="target" position={Position.Top} />
      <div>
        <strong>연산</strong>
        <p style={{ margin: '5px 0 0', color: '#664d03', fontFamily: 'monospace' }}>{data.label}</p>
      </div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
