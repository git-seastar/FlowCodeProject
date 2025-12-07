/**
 * @file web/src/component/arrayNodes/ArrayCreateNode.tsx
 * @role 배열 생성 노드 컴포넌트
 * @contributors
 *  - 서명교 : UX 개선 및 구조 확립
 *  - 이정교 : 기초 구조 구축
 */

import React, { useEffect } from 'react';
import { Handle, Position, useUpdateNodeInternals } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../../styles/nodeStyles';

export interface ArrayCreateData { varName: string; inputCount?: number; value?: string; _visualOverride?: string | null; }

export function ArrayCreateNode({ id, data }: NodeProps<ArrayCreateData>) {
  const theme = NodeColors.arrayTeal;
  const inputCount = typeof data.inputCount === 'number' ? data.inputCount : 0;
  const updateNodeInternals = useUpdateNodeInternals();
  
  // inputCount가 변할 때 핸들 갱신
  useEffect(() => { updateNodeInternals(id); }, [id, inputCount, updateNodeInternals]);

  let displayText = data._visualOverride;
  if (!displayText) {
    displayText = inputCount > 0 ? '[...]' : (data.value || '[]');
  }

  return (
    <div style={{
      ...NodeContainerStyle, width: '200px', height: '70px',
      background: theme.bg, border: `1px solid ${theme.border}`,
      display: 'flex', flexDirection: 'column', justifyContent: 'center', boxSizing: 'border-box', position: 'relative'
    }}>
      {/* 동적 핸들 생성 */}
      {Array.from({ length: inputCount }).map((_, i) => {
        const leftPercent = (i + 1) * (100 / (inputCount + 1));
        return <Handle key={i} type="target" position={Position.Top} id={`data_in_${i}`} style={{ ...HandleStyles.data, left: `${leftPercent}%` }} />;
      })}

      <div style={{ textAlign: 'center', width: '100%', padding: '0 5px', boxSizing: 'border-box' }}>
        <strong style={{ color: theme.text }}>Array</strong>
        <div style={{ fontSize: '12px', fontFamily: 'monospace', color: '#555', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {data.varName || 'arr'} = {displayText}
        </div>
      </div>
      
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={HandleStyles.data} />
    </div>
  );
}