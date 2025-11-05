/**
 * @file InputNode.tsx
 * @description '시작' 노드. (수정) 좌/우 코드 흐름 핸들만 가집니다.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

// 핸들(연결점)의 공통 스타일
const handleStyle = { width: 10, height: 10 };
const codeHandleStyle = { ...handleStyle, background: '#555' }; // 코드 흐름은 회색

export function InputNode({ data }: NodeProps<{ label: string }>) {
  return (
    <div style={{ background: '#f4f4f4', border: '1px solid #ccc', borderRadius: 5, padding: '10px 15px', width: 150 }}>
      <strong>{data.label}</strong>
      {/* 코드 흐름 (출력) */}
      <Handle 
        type="source" 
        position={Position.Right} 
        id="code_out" 
        style={codeHandleStyle} 
      />
    </div>
  );
}

