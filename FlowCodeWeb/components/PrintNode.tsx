/**
 * @file PrintNode.tsx
 * @description (V4) '출력' 노드. data.expression을 표시합니다.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

// 핸들 스타일 (V2와 동일)
const handleStyle = { width: 10, height: 10 };
const codeHandleStyle = { ...handleStyle, background: '#555' };
const dataHandleStyle = { ...handleStyle, background: '#3498db', borderRadius: '50%' };

// (V4) data의 타입을 구체화합니다.
interface PrintData {
  expression: string;
}

export function PrintNode({ data }: NodeProps<PrintData>) {
  return (
    <div style={{
      background: '#cff4fc', border: '1px solid #9eeaf9', borderRadius: 5,
      padding: '10px 15px', fontSize: '14px', width: '200px',
    }}>
      <Handle type="target" position={Position.Left} id="code_in" style={codeHandleStyle} />
      {/* (V4) 데이터 입력 핸들. expression의 'input_1'에 값을 전달합니다. */}
      <Handle type="target" position={Position.Top} id="data_in_1" style={dataHandleStyle} />
      
      <div>
        <strong>출력</strong>
        {/* (V4) label 대신 'print(expression)' 형태로 표시합니다. */}
        <p style={{ margin: '5px 0 0', color: '#055160', fontFamily: 'monospace' }}>
          print({data.expression || '...'})
        </p>
      </div>
      
      <Handle type="source" position={Position.Right} id="code_out" style={codeHandleStyle} />
    </div>
  );
}

