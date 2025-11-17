/**
 * @file RepeatNode.tsx
 * @description (V18.0-Step1) 'N회 반복' 노드
 * [레거시 제거] V18.0 '서브-캔버스' 아키텍처를 위해 'code_out_body' (하단) 핸들을 제거합니다.
 * 반복문의 본문(Body)은 이제 이 노드를 더블클릭하여 열리는
 * '서브-캔버스' (중첩 그래프) 내부에서 정의됩니다.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

// --- 핸들 스타일 (변경 없음) ---
const handleStyle: React.CSSProperties = { 
  width: 10, 
  height: 10 
};
const codeHandleStyle: React.CSSProperties = { 
  ...handleStyle, 
  background: '#555' 
};
const dataHandleStyle: React.CSSProperties = { 
  ...handleStyle, 
  background: '#3498db', 
  borderRadius: '50%' 
};

// --- 라벨 스타일 (변경 없음) ---
const labelStyle: React.CSSProperties = {
  position: 'absolute',
  fontSize: '12px',
  color: '#555',
  padding: '0 5px',
};

// data 타입을 구체화합니다.
interface RepeatData {
  iterations: string | number;
  _visualOverride?: string | null; // V16.0
}

export function RepeatNode({ data }: NodeProps<RepeatData>) {
  // V16.0 시각적 오버라이드 (변경 없음)
  const displayText = data._visualOverride || data.iterations || 'N';
  
  return (
    <div style={{
      background: '#f3e5f5', 
      border: '1px solid #e1bee7',
      borderRadius: 5,
      padding: '10px 15px', 
      fontSize: '14px', 
      width: '200px',
      position: 'relative', 
    }}>
      {/* --- 입력 핸들 (변경 없음) --- */}
      <Handle type="target" position={Position.Left} id="code_in" style={codeHandleStyle} />
      <Handle type="target" position={Position.Top} id="data_in_1" style={dataHandleStyle} />
      
      {/* --- 노드 본문 (변경 없음) --- */}
      <div>
        <strong>반복 (Loop)</strong>
        <p style={{ margin: '5px 0 0', color: '#6a1b9a', fontFamily: 'monospace' }}>
          {`${displayText}`}회 반복
        </p>
        {/* [주석] V18.0: 이제 이 노드를 더블클릭하면 내부 캔버스가 열립니다. */}
      </div>
      
      {/* --- 출력 핸들 (V15.3 위치) --- */}
      
      {/* [레거시 제거 V18.0] 'code_out_body' 핸들 제거
        <Handle 
          type="source" 
          position={Position.Bottom} 
          id="code_out_body" 
          style={codeHandleStyle} 
        />
        <div style={{...labelStyle, bottom: '-20px', ...}}>Body</div>
      */}
      
      {/* (V15.3) 'code_out_join' (메인 흐름) 핸들은 유지 */}
      <Handle 
        type="source" 
        position={Position.Right} 
        id="code_out_join" 
        style={{ ...codeHandleStyle, top: '50%' }} 
      />
      <div style={{
        ...labelStyle,
        right: '-40px',
        top: 'calc(50% - 8px)'
      }}>
        Join
      </div>
    </div>
  );
}