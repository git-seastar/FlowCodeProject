/**
 * @file src/components/funcNodes/FunctionDefineNode.tsx
 * @role 함수 정의 노드
 * @contributors
 *  - 이정교 : 기본 구조 구성
 *  - 서명교 : 함수 구조 개선, 리팩토링
 */
import React from 'react';
import type { NodeProps } from 'reactflow';
import { NodeContainerStyle, NodeColors } from '../../styles/nodeStyles';

export interface FunctionDefineData { funcName: string; params: string; }

export function FunctionDefineNode({ data }: NodeProps<FunctionDefineData>) {
  const theme = NodeColors.arrayTeal;
  return (
    <div style={{
      ...NodeContainerStyle, background: theme.bg, border: `1px solid ${theme.border}`,
      display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', boxSizing: 'border-box',
    }}>
      <strong style={{ color: theme.text }}>Function Define</strong>
      <div style={{ fontSize: '12px', fontFamily: 'monospace', color: '#555', marginTop: '2px', background: 'rgba(255,255,255,0.5)', borderRadius: '3px', padding: '0 4px', maxWidth: '180px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {data.funcName || 'myFunc'}({data.params || ''})
      </div>
    </div>
  );
}