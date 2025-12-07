/**
 * @file web/src/component/arrayNodes/ArrayModifyNode.tsx
 * @role 배열 조정 노드
 * @contributors
 *  - 서명교 : 배열 조정 관련 로직 전체
 */
import React, { useEffect } from 'react';
import { Handle, Position, useUpdateNodeInternals } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../../styles/nodeStyles';

export interface ArrayModifyData { arrayVar: string; action: 'push' | 'set'; indexExpr?: string; valueExpr: string; _visualOverride?: string | null; }

export function ArrayModifyNode({ id, data }: NodeProps<ArrayModifyData>) {
  const theme = NodeColors.arrayPurple; 
  const action = data.action || 'push';
  
  const update = useUpdateNodeInternals();
  useEffect(() => { update(id); }, [id, action, update]);

  let displayText = data._visualOverride;
  if (!displayText) {
    if (action === 'push') {
      displayText = `${data.arrayVar || 'arr'}.push(${data.valueExpr || 'val'})`;
    } else {
      displayText = `${data.arrayVar || 'arr'}[${data.indexExpr || 'i'}] = ${data.valueExpr || 'val'}`;
    }
  }

  return (
    <div style={{
      ...NodeContainerStyle, width: '200px', height: '70px',
      background: theme.bg, border: `1px solid ${theme.border}`,
      display: 'flex', flexDirection: 'column', justifyContent: 'center', boxSizing: 'border-box', position: 'relative'
    }}>
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      
      {/* 동작(Action)에 따라 핸들 위치 조정 */}
      <Handle type="target" position={Position.Top} id="data_in_1" style={{ ...HandleStyles.data, left: action === 'push' ? '30%' : '25%' }} />
      {action === 'set' && <Handle type="target" position={Position.Top} id="data_in_2" style={{ ...HandleStyles.data, left: '50%' }} />}
      <Handle type="target" position={Position.Top} id={action === 'push' ? 'data_in_2' : 'data_in_3'} style={{ ...HandleStyles.data, left: action === 'push' ? '70%' : '75%' }} />

      <div style={{ textAlign: 'center', width: '100%', padding: '0 5px', boxSizing: 'border-box' }}>
        <strong style={{ color: theme.text }}>{action === 'push' ? 'Push' : 'Set'}</strong>
        <div style={{ fontSize: '12px', fontFamily: 'monospace', color: '#555', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {displayText}
        </div>
      </div>
      
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
    </div>
  );
}