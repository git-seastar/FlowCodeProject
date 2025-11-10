/**
 * @file PrintNode.tsx
 * @description (V16.0 - 시각적 오버라이드 4/5)
 * [수정] 'data._visualOverride' prop이 존재하면,
 * 'data.expression' 대신 해당 값을 화면에 표시합니다.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

// 핸들 스타일
const handleStyle = { width: 10, height: 10 };
const codeHandleStyle = { ...handleStyle, background: '#555' };
const dataHandleStyle = { ...handleStyle, background: '#3498db', borderRadius: '50%' };

// (V5) data의 타입을 구체화합니다.
interface PrintData {
  expression: string;
  _visualOverride?: string | null; // [추가] V16.0
}

export function PrintNode({ data }: NodeProps<PrintData>) {
  // [추가 V16.0] 'data_in_1'에 연결되면 '_visualOverride'가 주입됨
  const displayText = data._visualOverride || data.expression || '...';
  
  return (
    <div style={{
      background: '#cff4fc', border: '1px solid #9eeaf9', borderRadius: 5,
      padding: '10px 15px', fontSize: '14px', width: '200px',
    }}>
      <Handle type="target" position={Position.Left} id="code_in" style={codeHandleStyle} />
      <Handle type="target" position={Position.Top} id="data_in_1" style={dataHandleStyle} />
      
      <div>
        <strong>출력</strong>
        <p style={{ margin: '5px 0 0', color: '#055160', fontFamily: 'monospace' }}>
          {/* [수정 V16.0] 'data.expression' 대신 'displayText' 사용 */}
          print({displayText})
        </p>
      </div>
      
      <Handle type="source" position={Position.Right} id="code_out" style={codeHandleStyle} />
    </div>
  );
}