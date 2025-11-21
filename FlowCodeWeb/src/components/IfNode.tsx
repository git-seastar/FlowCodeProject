/**
 * @file src/components/IfNode.tsx
 * @version V26.1
 * [수정] True/False 라벨 겹침 방지를 위해 높이를 늘리고 위치를 조정.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors, LabelStyle } from '../styles/nodeStyles';

interface IfData {
  condition: string;
  _visualOverride?: string | null;
}

export function IfNode({ data }: NodeProps<IfData>) {
  // 조건식이 없으면 기본값 표시
  const displayText = data._visualOverride || data.condition || 'input_1 > 0';
  const theme = NodeColors.if;

  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
      minWidth: '180px', 
      minHeight: '100px', // [수정] 높이 확보
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center'
    }}>
      {/* 1. 진입 */}
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      
      {/* 2. 데이터 입력 */}
      <div style={{ position: 'absolute', top: '-20px', left: '50%', transform: 'translateX(-50%)', fontSize: '10px', color: '#888', whiteSpace: 'nowrap' }}>
        Data Input (input_1)
      </div>
      <Handle type="target" position={Position.Top} id="data_in_1" style={HandleStyles.data} />

      <div style={{ textAlign: 'center', zIndex: 10 }}>
        <strong style={{ color: theme.text }}>If (조건문)</strong>
        <div style={{ 
          marginTop: '5px',
          fontFamily: 'monospace', 
          background: 'rgba(255,255,255,0.6)', 
          padding: '4px', 
          borderRadius: '4px', 
          color: '#333',
          fontSize: '12px',
          border: `1px solid ${theme.border}`
        }}>
          {displayText}
        </div>
      </div>

      {/* 3. True 출력 (우측 상단) */}
      <div style={{ ...LabelStyle, right: 0, top: '15px', color: '#2e7d32', fontWeight: 'bold' }}>True ▶</div>
      <Handle type="source" position={Position.Right} id="code_out_true" style={{ ...HandleStyles.code, top: '25%' }} />

      {/* 4. False 출력 (우측 하단) */}
      <div style={{ ...LabelStyle, right: 0, bottom: '15px', color: '#c62828', fontWeight: 'bold' }}>False ▶</div>
      <Handle type="source" position={Position.Right} id="code_out_false" style={{ ...HandleStyles.code, top: '75%' }} />
    </div>
  );
}