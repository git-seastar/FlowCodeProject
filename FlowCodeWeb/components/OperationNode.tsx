/**
 * @file OperationNode.tsx
 * @description (V4) '연산' 노드. data.outputVar와 data.expression을 표시합니다.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

// 핸들 스타일 (V2와 동일)
const handleStyle = { width: 10, height: 10 };
const codeHandleStyle = { ...handleStyle, background: '#555' };
const dataHandleStyle = { ...handleStyle, background: '#3498db', borderRadius: '50%' };

// (V4) data의 타입을 구체화합니다.
interface OperationData {
  outputVar: string;
  expression: string;
}

export function OperationNode({ data }: NodeProps<OperationData>) {
  return (
    <div style={{
      background: '#fff3cd', border: '1px solid #ffe69c', borderRadius: 5,
      padding: '10px 15px', fontSize: '14px', width: '200px',
    }}>
      <Handle type="target" position={Position.Left} id="code_in" style={codeHandleStyle} />
      {/* (V4) 데이터 입력 핸들. expression의 'input_1'에 값을 전달합니다. */}
      <Handle type="target" position={Position.Top} id="data_in_1" style={dataHandleStyle} />
      
      <div>
        <strong>연산</strong>
        {/* (V4) label 대신 outputVar와 expression을 표시합니다. */}
        <p style={{ margin: '5px 0 0', color: '#664d03', fontFamily: 'monospace' }}>
          {data.outputVar || 'result'} = {data.expression || '...'}
        </p>
      </div>
      
      <Handle type="source" position={Position.Right} id="code_out" style={codeHandleStyle} />
      {/* (V4) 데이터 출력 핸들. 'outputVar' 변수 값을 전달합니다. */}
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={dataHandleStyle} />
    </div>
  );
}

