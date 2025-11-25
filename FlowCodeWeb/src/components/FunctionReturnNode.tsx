/**
 * @file src/components/FunctionReturnNode.tsx
 * @description (V26.1 - 오버라이드 라벨 적용)
 * 함수 반환 노드에 시각적 오버라이드(강조) 기능을 적용합니다.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';
// [추가] 공통 컴포넌트
import { OverriddenLabel } from './commons/OverriddenLabel';

export interface FunctionReturnData {
  expression?: string; 
  _visualOverride?: string | null;
}

export function FunctionReturnNode({ data }: NodeProps<FunctionReturnData>) {
  const theme = NodeColors.arrayPurple;

  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
    }}>
      {/* 코드 흐름 입력 */}
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      
      {/* 데이터 입력 (반환할 값) */}
      <Handle type="target" position={Position.Top} id="data_in_1" style={HandleStyles.data} />

      <div>
        <strong>반환 (Return)</strong>
        <p style={{ margin: '5px 0 0', color: theme.text, fontFamily: 'monospace', fontWeight: 'bold' }}>
          return 
          {/* [수정] OverriddenLabel 적용 */}
          <span style={{ marginLeft: '4px' }}>
            <OverriddenLabel 
              text={data.expression} 
              override={data._visualOverride} 
              defaultText="(void)" 
            />
          </span>
        </p>
      </div>
    </div>
  );
}