/**
 * @file RepeatNode.tsx
 * @description (V16.0 - 시각적 오버라이드 5/5)
 * [수정] 'data._visualOverride' prop이 존재하면,
 * 'data.iterations' 대신 해당 값을 화면에 표시합니다.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

// --- 핸들(연결점)의 공통 스타일 ---
const handleStyle: React.CSSProperties = { 
  width: 10, 
  height: 10 
};
const codeHandleStyle: React.CSSProperties = { 
  ...handleStyle, 
  background: '#555' // 코드 흐름
};
const dataHandleStyle = { 
  ...handleStyle, 
  background: '#3498db', 
  borderRadius: '50%' // 데이터 흐름
};

// --- 라벨을 위한 공통 스타일 ---
const labelStyle: React.CSSProperties = {
  position: 'absolute',
  fontSize: '12px',
  color: '#555',
  padding: '0 5px',
};

// (추가) data의 타입을 구체화합니다.
interface RepeatData {
  iterations: string | number;
  _visualOverride?: string | null; // [추가] V16.0
}

export function RepeatNode({ data }: NodeProps<RepeatData>) {
  // [추가 V16.0] 'data_in_1'에 연결되면 '_visualOverride'가 주입됨
  const displayText = data._visualOverride || data.iterations || 'N';
  
  return (
    <div style={{
      background: '#f3e5f5', // 제어문을 위한 보라색 계열
      border: '1px solid #e1bee7',
      borderRadius: '5px',
      padding: '10px 15px',
      fontSize: '14px',
      width: '200px',
      position: 'relative', // 라벨의 'absolute' 위치를 위한 기준점
    }}>
      {/* --- 입력 핸들 --- */}
      <Handle type="target" position={Position.Left} id="code_in" style={codeHandleStyle} />
      <Handle type="target" position={Position.Top} id="data_in_1" style={dataHandleStyle} />
      
      {/* --- 노드 본문 --- */}
      <div>
        <strong>반복 (Loop)</strong>
        <p style={{ margin: '5px 0 0', color: '#6a1b9a', fontFamily: 'monospace' }}>
          {/* [수정 V16.0] 'data.iterations' 대신 'displayText' 사용 */}
          {`${displayText}`}회 반복
        </p>
      </div>
      
      {/* --- 출력 핸들 (위치 변경됨) --- */}
      
      {/* (V15.3) 코드 흐름 (출력 - Body / 반복할 본문) -> Bottom */}
      <Handle 
        type="source" 
        position={Position.Bottom} 
        id="code_out_body" 
        style={codeHandleStyle} 
      />
      <div style={{ 
        ...labelStyle, 
        bottom: '-20px', 
        left: 'calc(50% - 20px)' 
      }}>
        Body
      </div>
      
      {/* (V15.3) 코드 흐름 (출력 - Join / 합류) -> Right */}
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