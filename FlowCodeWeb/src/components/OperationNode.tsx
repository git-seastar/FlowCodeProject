/**
 * @file OperationNode.tsx
 * @description (V16.2 - 표현식 오버라이드)
 * [수정] 'data._visualOverride' prop(예: 'myVar + 10')이 존재하면,
 * 'data.expression'(예: 'input_1 + 10') 대신 해당 값을 화면에 표시합니다.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

// 핸들 스타일
const handleStyle = { width: 10, height: 10 };
const codeHandleStyle = { ...handleStyle, background: '#555' };
const dataHandleStyle = { ...handleStyle, background: '#3498db', borderRadius: '50%' };

// (V5) data의 타입을 구체화합니다.
interface OperationData {
  outputVar: string;
  expression: string;
  _visualOverride?: string | null; // [추가] V16.2
}

export function OperationNode({ data }: NodeProps<OperationData>) {
  // [추가 V16.2] 'data_in_1' 등에 연결되면 '_visualOverride'가 주입됨
  const displayText = data._visualOverride ?? (data.expression || '...');
  
  return (
    <div style={{
      background: '#fff3cd', border: '1px solid #ffe69c', borderRadius: 5,
      padding: '10px 15px', fontSize: '14px', width: '200px',
    }}>
      <Handle type="target" position={Position.Left} id="code_in" style={codeHandleStyle} />
      <Handle type="target" position={Position.Top} id="data_in_1" style={dataHandleStyle} />
      
      <div>
        <strong>연산</strong>
        <p style={{ margin: '5px 0 0', color: '#664d03', fontFamily: 'monospace' }}>
          {/* [수정 V16.2] 'data.expression' 대신 'displayText' 사용 */}
          {data.outputVar || 'result'} = {displayText}
        </p>
      </div>
      
      <Handle type="source" position={Position.Right} id="code_out" style={codeHandleStyle} />
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={dataHandleStyle} />
    </div>
  );
}