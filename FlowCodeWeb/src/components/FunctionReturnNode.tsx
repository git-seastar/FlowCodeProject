/**
 * @file FunctionReturnNode.tsx
 * @description (V22.1 - Void 반환 지원)
 * [수정] 반환할 값이 없는 경우(expression이 비어있음),
 * UI에 'return (void)'라고 표시하여 사용자에게 명확히 알립니다.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';

export interface FunctionReturnData {
  expression?: string; // (수정) optional로 변경
  _visualOverride?: string | null;
}

export function FunctionReturnNode({ data }: NodeProps<FunctionReturnData>) {
  // [수정 V22.1] 값이 없으면 '(void)' 표시
  let displayText = '...';
  if (data._visualOverride) {
    displayText = data._visualOverride;
  } else if (data.expression && data.expression.trim() !== '') {
    displayText = data.expression;
  } else {
    displayText = '(void)';
  }
  
  const theme = NodeColors.arrayPurple;

  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
    }}>
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      <Handle type="target" position={Position.Top} id="data_in_1" style={HandleStyles.data} />

      <div>
        <strong>반환 (Return)</strong>
        <p style={{ margin: '5px 0 0', color: theme.text, fontFamily: 'monospace', fontWeight: 'bold' }}>
          return {displayText}
        </p>
      </div>
    </div>
  );
}