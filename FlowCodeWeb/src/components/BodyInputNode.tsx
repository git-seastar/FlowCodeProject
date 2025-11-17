/**
 * @file BodyInputNode.tsx
 * @description (신규 V18.0-Step8) 'RepeatNode'의 서브-캔버스 전용 시작 노드.
 * 'compiler.ts'가 서브-그래프 컴파일을 시작할 지점으로 사용합니다.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

// 핸들 스타일 (InputNode와 동일)
const handleStyle = { width: 10, height: 10 };
const codeHandleStyle = { ...handleStyle, background: '#555' };

export function BodyInputNode({ data }: NodeProps<{}>) {
  return (
    <div style={{ 
      background: '#f3e5f5', // RepeatNode와 동일한 보라색 계열
      border: '1px solid #e1bee7', 
      borderRadius: 5, 
      padding: '10px 15px', 
      width: 150 
    }}>
      <strong>반복문 본문 (Body) 시작</strong>
      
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