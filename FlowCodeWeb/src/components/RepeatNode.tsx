/**
 * @file RepeatNode.tsx
 * @description (신규) 'N회 반복' 노드 (For 루프의 단순화 버전)
 * 사용자는 '반복 횟수'만 지정합니다.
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
const dataHandleStyle: React.CSSProperties = { 
  ...handleStyle, 
  background: '#3498db', 
  borderRadius: '50%' // 데이터 흐름
};

// --- (추가) 라벨을 위한 공통 스타일 ---
const labelStyle: React.CSSProperties = {
  position: 'absolute',
  fontSize: '12px',
  color: '#555',
  padding: '0 5px',
};

// (추가) data의 타입을 구체화합니다.
interface RepeatData {
  iterations: string | number;
}

export function RepeatNode({ data }: NodeProps<RepeatData>) {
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
      {/* (추가) 'iterations' 값을 외부(데이터 흐름)에서 받을 수 있습니다. */}
      <Handle type="target" position={Position.Top} id="data_in_1" style={dataHandleStyle} />
      
      {/* --- 노드 본문 --- */}
      <div>
        <strong>반복 (Loop)</strong>
        <p style={{ margin: '5px 0 0', color: '#6a1b9a', fontFamily: 'monospace' }}>
          {/* (추가) 'input_1'이 연결되면 'N' 대신 표시될 수 있습니다. */}
          {`${data.iterations || 'N'}`}회 반복
        </p>
      </div>
      
      {/* --- 출력 핸들 --- */}
      
      {/* (추가) 코드 흐름 (출력 - Body / 반복할 본문) */}
      <Handle type="source" position={Position.Right} id="code_out_body" style={{ ...codeHandleStyle, top: '50%' }} />
      <div style={{ ...labelStyle, right: '-40px', top: 'calc(50% - 8px)' }}>
        Body
      </div>
      
      {/* (추가) 코드 흐름 (출력 - Join / 합류) */}
      {/* 반복이 모두 끝난 후, 다음 코드로 연결되는 핸들입니다. */}
      <Handle type="source" position={Position.Bottom} id="code_out_join" style={codeHandleStyle} />
      
    </div>
  );
}