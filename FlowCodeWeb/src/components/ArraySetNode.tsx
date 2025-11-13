/**
 * @file ArraySetNode.tsx
 * @description (신규 V17.0) '배열 요소 변경' 노드
 * 'data_in_1' (배열)의 'data_in_2' (인덱스) 위치에 'data_in_3' (값)을 할당합니다.
 * 데이터 출력(data_out)은 없습니다.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

// --- 핸들 스타일 ---
const handleStyle: React.CSSProperties = { width: 10, height: 10 };
const codeHandleStyle: React.CSSProperties = { ...handleStyle, background: '#555' };
const dataHandleStyle: React.CSSProperties = { 
  ...handleStyle, 
  background: '#3498db', 
  borderRadius: '50%' 
};

// data 타입을 구체화합니다.
interface ArraySetData {
  arrayVar: string; // 기본값: 'input_1'
  indexExpr: string; // 기본값: 'input_2'
  valueExpr: string; // 기본값: 'input_3'
  _visualOverride?: string | null; // V16.2
}

export function ArraySetNode({ data }: NodeProps<ArraySetData>) {
  // V16.2 시각적 오버라이드 로직
  const displayText = data._visualOverride || 
    `${data.arrayVar || 'input_1'}[${data.indexExpr || 'input_2'}] = ${data.valueExpr || 'input_3'}`;
  
  return (
    <div style={{
      background: '#d1c4e9', // 연한 보라색 계열 (Repeat와 구분)
      border: '1px solid #b39ddb',
      borderRadius: 5,
      padding: '10px 15px',
      fontSize: '14px',
      width: '200px',
    }}>
      {/* --- 입력 핸들 --- */}
      <Handle type="target" position={Position.Left} id="code_in" style={codeHandleStyle} />
      {/* 1: 대상 배열 */}
      <Handle type="target" position={Position.Top} id="data_in_1" 
        style={{ ...dataHandleStyle, left: '25%' }} />
      {/* 2: 인덱스 */}
      <Handle type="target" position={Position.Top} id="data_in_2" 
        style={{ ...dataHandleStyle, left: '50%' }} />
      {/* 3: 새 값 */}
      <Handle type="target" position={Position.Top} id="data_in_3" 
        style={{ ...dataHandleStyle, left: '75%' }} />
      
      <div>
        <strong>배열: 요소 변경 (Set)</strong>
        <p style={{ margin: '5px 0 0', color: '#512da8', fontFamily: 'monospace' }}>
          {/* V16.2 시각적 오버라이드 적용 */}
          {displayText}
        </p>
      </div>
      
      {/* --- 출력 핸들 --- */}
      <Handle type="source" position={Position.Right} id="code_out" style={codeHandleStyle} />
    </div>
  );
}