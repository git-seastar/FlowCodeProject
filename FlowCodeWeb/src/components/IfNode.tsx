/**
 * @file IfNode.tsx
 * @description (V16.2 - 표현식 오버라이드)
 * [수정] 'data._visualOverride' prop(예: 'myVar > 10')이 존재하면,
 * 'data.condition'(예: 'input_1 > 10') 대신 해당 값을 화면에 표시합니다.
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

// --- 라벨을 위한 공통 스타일 ---
const labelStyle: React.CSSProperties = {
  position: 'absolute',
  fontSize: '12px',
  color: '#555',
  padding: '0 5px',
};

// (V5) data의 타입을 구체화합니다.
interface IfData {
  condition: string;
  _visualOverride?: string | null; // [추가] V16.2
}

export function IfNode({ data }: NodeProps<IfData>) {
  // [추가 V16.2] 'data_in_1' 등에 연결되면 '_visualOverride'가 주입됨
  const displayText = data._visualOverride ?? (data.condition || '...');
  
  return (
    <div style={{
      background: '#fcf8e3', // 제어문을 위한 노란색 계열
      border: '1px solid #faebcc',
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
        <strong>If (조건문)</strong>
        <p style={{ margin: '5px 0 0', color: '#8a6d3b', fontFamily: 'monospace' }}>
          {/* [수정 V16.2] 'data.condition' 대신 'displayText' 사용 */}
          if {displayText}
        </p>
      </div>
      
      {/* --- 출력 핸들 (V15.3 위치) --- */}
      <Handle 
        type="source" 
        position={Position.Bottom} 
        id="code_out_true" 
        style={{ ...codeHandleStyle, left: '30%' }} 
      />
      <div style={{ ...labelStyle, bottom: '-20px', left: 'calc(30% - 20px)' }}>
        True
      </div>
      
      <Handle 
        type="source" 
        position={Position.Bottom} 
        id="code_out_false" 
        style={{ ...codeHandleStyle, left: '70%' }} 
      />
      <div style={{ ...labelStyle, bottom: '-20px', left: 'calc(70% - 22px)' }}>
        False
      </div>

      <Handle 
        type="source" 
        position={Position.Right} 
        id="code_out_join" 
        style={{ ...codeHandleStyle, top: '50%' }}
      />
      <div style={{ ...labelStyle, right: '-40px', top: 'calc(50% - 8px)' }}>
        Join
      </div>
      
    </div>
  );
}