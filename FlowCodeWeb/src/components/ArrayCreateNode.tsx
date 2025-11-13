/**
 * @file ArrayCreateNode.tsx
 * @description (신규 V17.1) '배열 생성' 노드
 * 'VariableNode'와 기능적으로 동일하지만, 시각적으로 분리된 배열 전용 노드.
 * (V16.0 시각적 오버라이드 로직 포함)
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

// 핸들 스타일
const handleStyle = { width: 10, height: 10 };
const codeHandleStyle = { ...handleStyle, background: '#555' };
const dataHandleStyle = { ...handleStyle, background: '#3498db', borderRadius: '50%' };

// data의 타입을 구체화합니다.
interface ArrayCreateData {
  varName: string;
  value: any;
  _visualOverride?: string | null; // V16.0
}

export function ArrayCreateNode({ data }: NodeProps<ArrayCreateData>) {
  // V16.0 시각적 오버라이드 로직
  const displayText = data._visualOverride || data.value || 'None';
  
  return (
    <div style={{
      // V17.0 'ArrayPushNode'와 동일한 'teal' 계열 색상
      background: '#d4eaf7', 
      border: '1px solid #b0cde0',
      borderRadius: 5,
      padding: '10px 15px', 
      fontSize: '14px', 
      width: '200px',
    }}>
      {/* VariableNode와 동일한 핸들 구조 */}
      <Handle type="target" position={Position.Left} id="code_in" style={codeHandleStyle} />
      <Handle type="target" position={Position.Top} id="data_in_1" style={dataHandleStyle} />

      <div>
        <strong>배열 생성 (let)</strong>
        <p style={{ margin: '5px 0 0', color: '#31708f', fontFamily: 'monospace' }}>
          {data.varName || 'arr'} = {displayText}
        </p>
      </div>
      
      <Handle type="source" position={Position.Right} id="code_out" style={codeHandleStyle} />
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={dataHandleStyle} />
    </div>
  );
}