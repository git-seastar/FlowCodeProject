/**
 * @file ArrayPushNode.tsx
 * @description (신규 V17.0) '배열에 추가' 노드
 * 'data_in_1' (배열)에 'data_in_2' (값)를 'push'합니다.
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
interface ArrayPushData {
  // 'EditModal'에서 편집 가능한 플레이스홀더 텍스트
  arrayVar: string; // 기본값: 'input_1'
  valueExpr: string; // 기본값: 'input_2'
  _visualOverride?: string | null; // V16.2
}

export function ArrayPushNode({ data }: NodeProps<ArrayPushData>) {
  // V16.2 시각적 오버라이드 로직
  // App.tsx가 'myArr.push(myVal)' 같은 완성된 문자열을 주입합니다.
  const displayText = data._visualOverride || 
    `${data.arrayVar || 'input_1'}.push(${data.valueExpr || 'input_2'})`;
  
  return (
    <div style={{
      background: '#d4eaf7', // 연한 파란색 계열
      border: '1px solid #b0cde0',
      borderRadius: 5,
      padding: '10px 15px',
      fontSize: '14px',
      width: '200px',
    }}>
      {/* --- 입력 핸들 --- */}
      <Handle type="target" position={Position.Left} id="code_in" style={codeHandleStyle} />
      {/* 1: 대상 배열 */}
      <Handle type="target" position={Position.Top} id="data_in_1" 
        style={{ ...dataHandleStyle, left: '30%' }} />
      {/* 2: 추가할 값 */}
      <Handle type="target" position={Position.Top} id="data_in_2" 
        style={{ ...dataHandleStyle, left: '70%' }} />
      
      <div>
        <strong>배열: 요소 추가 (Push)</strong>
        <p style={{ margin: '5px 0 0', color: '#31708f', fontFamily: 'monospace' }}>
          {/* V16.2 시각적 오버라이드 적용 */}
          {displayText}
        </p>
      </div>
      
      {/* --- 출력 핸들 --- */}
      <Handle type="source" position={Position.Right} id="code_out" style={codeHandleStyle} />
      {/* 이 노드는 데이터를 변경(mutate)할 뿐, 출력(data_out)하지 않습니다. */}
    </div>
  );
}