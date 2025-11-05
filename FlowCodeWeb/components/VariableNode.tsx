/**
 * @file VariableNode.tsx
 * @description (V4) '변수 선언' 노드. data.label 대신 data.varName과 data.value를 표시합니다.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

// 핸들 스타일 (V2와 동일)
const handleStyle = { width: 10, height: 10 };
const codeHandleStyle = { ...handleStyle, background: '#555' };
const dataHandleStyle = { ...handleStyle, background: '#3498db', borderRadius: '50%' };

// (V4) data의 타입을 구체화합니다.
interface VariableData {
  varName: string;
  value: any;
}

export function VariableNode({ data }: NodeProps<VariableData>) {
  return (
    <div style={{
      background: '#d1e7dd', border: '1px solid #a3cfbb', borderRadius: 5,
      padding: '10px 15px', fontSize: '14px', width: '200px',
    }}>
      <Handle type="target" position={Position.Left} id="code_in" style={codeHandleStyle} />
      <div>
        <strong>변수 선언</strong>
        {/* (V4) label 대신 varName과 value를 표시합니다. */}
        <p style={{ margin: '5px 0 0', color: '#0a3622', fontFamily: 'monospace' }}>
          {data.varName || 'var'} = {data.value || 'None'}
        </p>
      </div>
      <Handle type="source" position={Position.Right} id="code_out" style={codeHandleStyle} />
      {/* (V4) 데이터 출력 핸들. 이 핸들은 'varName' 변수 값을 전달합니다. */}
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={dataHandleStyle} />
    </div>
  );
}

