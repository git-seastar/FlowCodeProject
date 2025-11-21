/**
 * @file src/components/WhileNode.tsx
 * @description (V26.0-Cyclic) 순환형 While 반복문 노드.
 * [핸들 구조]
 * - Left: Code In (진입)
 * - Top: Data In (조건식 Boolean 입력)
 * - Right Top: Start (루프 시작 ▶)
 * - Right Middle: Return (루프 복귀 ↩) - 이곳으로 선이 돌아와야 반복됨
 * - Right Bottom: Exit (루프 종료 ▶)
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors, LabelStyle } from '../styles/nodeStyles';

interface WhileData {
  condition: string;
  _visualOverride?: string | null;
}

export function WhileNode({ data }: NodeProps<WhileData>) {
  const displayText = data._visualOverride || data.condition || 'true';
  const theme = NodeColors.repeat; // 보라색 테마

  // Return 핸들 강조 (노란색 + 테두리)
  const returnHandleStyle = { 
    ...HandleStyles.data, 
    background: '#ffeb3b', 
    border: '1px solid #fbc02d',
    width: 12, height: 12 
  };

  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
      minWidth: '160px', // 핸들이 많으므로 너비 확보
    }}>
      {/* 1. 진입 (Left) */}
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      
      {/* 2. 조건 데이터 입력 (Top) */}
      <div style={{ position: 'absolute', top: '-18px', left: '50%', transform: 'translateX(-50%)', fontSize: '9px', color: '#888' }}>Condition</div>
      <Handle type="target" position={Position.Top} id="data_in_1" style={HandleStyles.data} />

      <div>
        <strong>While (반복)</strong>
        <p style={{ margin: '5px 0 0', color: theme.text, fontFamily: 'monospace', background: 'rgba(255,255,255,0.5)', padding: '2px', borderRadius: '3px' }}>
          {displayText}
        </p>
      </div>

      {/* 3. 루프 시작 (Right Top) */}
      <div style={{ ...LabelStyle, right: 0, top: '20px' }}>Start ▶</div>
      <Handle type="source" position={Position.Right} id="loop_start" style={{ ...HandleStyles.code, top: '25%' }} />

      {/* 4. 루프 복귀 (Right Middle) - 중요! */}
      <div style={{ ...LabelStyle, right: 0, top: '45px' }}>Return ↩</div>
      <Handle type="target" position={Position.Right} id="loop_return" style={{ ...returnHandleStyle, top: '50%' }} />

      {/* 5. 루프 종료 (Right Bottom) */}
      <div style={{ ...LabelStyle, right: 0, bottom: '15px' }}>Exit ▶</div>
      <Handle type="source" position={Position.Right} id="loop_exit" style={{ ...HandleStyles.code, top: '75%' }} />
    </div>
  );
}