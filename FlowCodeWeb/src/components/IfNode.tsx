/**
 * @file IfNode.tsx
 * @description (V5.6 리팩토링) 네이티브 V5.6 컴파일러가 요구하는
 * 'code_out_join' (합류) 핸들을 추가합니다.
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

// (V5) data의 타입을 구체화합니다.
interface IfData {
  condition: string;
}

export function IfNode({ data }: NodeProps<IfData>) {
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
          if {data.condition || '...'}
        </p>
      </div>
      
      {/* --- 출력 핸들 --- */}
      
      {/* (V5.1) 코드 흐름 (출력 - True) */}
      <Handle type="source" position={Position.Right} id="code_out_true" style={{ ...codeHandleStyle, top: '30%' }} />
      <div style={{ ...labelStyle, right: '-40px', top: 'calc(30% - 8px)' }}>
        True
      </div>
      
      {/* (V5.1) 코드 흐름 (출력 - False) */}
      <Handle type="source" position={Position.Right} id="code_out_false" style={{ ...codeHandleStyle, top: '70%' }} />
      <div style={{ ...labelStyle, right: '-45px', top: 'calc(70% - 8px)' }}>
        False
      </div>

      {/* (V5.6 리팩토링) 코드 흐름 (출력 - Join / 합류) */}
      {/* 'If' 블록이 모두 끝난 후, 다음 메인 코드로 연결되는 핸들입니다. */}
      <Handle type="source" position={Position.Bottom} id="code_out_join" style={codeHandleStyle} />
      
    </div>
  );
}