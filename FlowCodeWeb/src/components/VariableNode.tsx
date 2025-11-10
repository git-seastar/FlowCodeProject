/**
 * @file VariableNode.tsx
 * @description (V16.0 - 시각적 오버라이드 2/5)
 * [수정] 'data._visualOverride' prop이 존재하면,
 * 'data.value' 대신 해당 값을 화면에 표시합니다.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

// 핸들 스타일 (변경 없음)
const handleStyle = { width: 10, height: 10 };
const codeHandleStyle = { ...handleStyle, background: '#555' };
const dataHandleStyle = { ...handleStyle, background: '#3498db', borderRadius: '50%' };

// (V5) data의 타입을 구체화합니다.
interface VariableData {
  varName: string;
  value: any;
  _visualOverride?: string | null; // [추가] V16.0
}

export function VariableNode({ data }: NodeProps<VariableData>) {
  // [추가 V16.0] 'data_in_1'에 연결되면 '_visualOverride'가 주입됨
  const displayText = data._visualOverride || data.value || 'None';
  
  return (
    <div style={{
      background: '#d1e7dd', border: '1px solid #a3cfbb', borderRadius: 5,
      padding: '10px 15px', fontSize: '14px', width: '200px',
    }}>
      <Handle type="target" position={Position.Left} id="code_in" style={codeHandleStyle} />
      <Handle type="target" position={Position.Top} id="data_in_1" style={dataHandleStyle} />

      <div>
        <strong>변수 선언</strong>
        <p style={{ margin: '5px 0 0', color: '#0a3622', fontFamily: 'monospace' }}>
          {/* [수정 V16.0] 'data.value' 대신 'displayText' 사용 */}
          {data.varName || 'var'} = {displayText}
        </p>
      </div>
      <Handle type="source" position={Position.Right} id="code_out" style={codeHandleStyle} />
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={dataHandleStyle} />
    </div>
  );
}