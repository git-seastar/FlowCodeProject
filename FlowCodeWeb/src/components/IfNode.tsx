/**
 * @file IfNode.tsx
 * @description (V18.0-Step1) 'If' 노드
 * [레거시 제거] V18.0 '서브-캔버스' 아키텍처를 위해 'code_out_true'와 'code_out_false'
 * (하단) 핸들을 제거합니다. True/False 분기 로직은 이제 이 노드를 더블클릭하여
 * 열리는 '서브-캔버스' 내부에서 별도의 시작 노드로 정의됩니다.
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

// (V5) data의 타입을 구체화합니다.
interface IfData {
  condition: string;
  _visualOverride?: string | null; // V16.2
}

export function IfNode({ data }: NodeProps<IfData>) {
  // V16.2 시각적 오버라이드 (변경 없음)
  const displayText = data._visualOverride ?? (data.condition || '...');
  
  return (
    <div style={{
      background: '#fcf8e3', 
      border: '1px solid #faebcc',
      borderRadius: '5px',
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
        <strong>If (조건문)</strong>
        <p style={{ margin: '5px 0 0', color: '#8a6d3b', fontFamily: 'monospace' }}>
          if {displayText}
        </p>
        {/* [주석] V18.0: 이제 이 노드를 더블클릭하면 내부 캔버스가 열립니다. */}
      </div>
      
      {/* --- 출력 핸들 (V15.3 위치) --- */}
      
      {/* [레거시 제거 V18.0] 'code_out_true' 핸들 제거
        <Handle 
          type="source" 
          position={Position.Bottom} 
          id="code_out_true" 
          style={{ ...codeHandleStyle, left: '30%' }} 
        />
        <div style={{ ...labelStyle, bottom: '-20px', ...}}>True</div>
      */}
      
      {/* [레거시 제거 V18.0] 'code_out_false' 핸들 제거
        <Handle 
          type="source" 
          position={Position.Bottom} 
          id="code_out_false" 
          style={{ ...codeHandleStyle, left: '70%' }} 
        />
        <div style={{ ...labelStyle, bottom: '-20px', ...}}>False</div>
      */}

      {/* (V15.3) 'code_out_join' (메인 흐름) 핸들은 유지 */}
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