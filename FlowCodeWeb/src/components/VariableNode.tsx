/**
 * @file VariableNode.tsx
 * @description (V20.0 - 스타일 리팩토링)
 * [수정] 로컬 스타일 정의를 제거하고 'src/styles/nodeStyles.ts'의 상수를 사용합니다.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
// [추가 V20.0] 공통 스타일 import
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';

// (핸들 스타일, 코드 핸들 스타일 등 로컬 정의 제거됨)

interface VariableData {
  varName: string;
  value: any;
  _visualOverride?: string | null; 
}

export function VariableNode({ data }: NodeProps<VariableData>) {
  const displayText = data._visualOverride || data.value || 'None';
  
  // [수정 V20.0] 테마 적용
  const theme = NodeColors.variable;

  return (
    <div style={{
      ...NodeContainerStyle, // 기본 스타일
      background: theme.bg,
      borderColor: theme.border,
    }}>
      {/* [수정 V20.0] HandleStyles.code / data 사용 */}
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      <Handle type="target" position={Position.Top} id="data_in_1" style={HandleStyles.data} />

      <div>
        <strong>변수 선언</strong>
        <p style={{ margin: '5px 0 0', color: theme.text, fontFamily: 'monospace' }}>
          {data.varName || 'var'} = {displayText}
        </p>
      </div>
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={HandleStyles.data} />
    </div>
  );
}