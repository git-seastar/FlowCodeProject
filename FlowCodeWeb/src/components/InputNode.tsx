/**
 * @file InputNode.tsx
 * @description (V5.6 리팩토링) '시작' 노드. 
 * V4의 불필요한 data.label 표시 로직을 제거합니다.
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
      {/* (V5.6 수정) 
        '시작' 노드는 특별한 data를 표시할 필요가 없습니다. 
        data.label을 제거하여 V5 컴파일러와의 혼동을 방지합니다.
      */}
      <strong>시작</strong>
      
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