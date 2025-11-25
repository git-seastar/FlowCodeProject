/**
 * @file src/components/ArrayModifyNode.tsx
 * @description (V26.0 - 리팩토링) '배열 수정' 통합 노드.
 */
import React, { useEffect } from 'react';
import { Handle, Position, useUpdateNodeInternals } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';
import { OverriddenLabel } from './commons/OverriddenLabel';

export interface ArrayModifyData {
  arrayVar: string;
  action: 'push' | 'set'; 
  indexExpr?: string;     
  valueExpr: string;
  _visualOverride?: string | null;
}

export function ArrayModifyNode({ id, data }: NodeProps<ArrayModifyData>) {
  const action = data.action || 'push'; 
  const theme = NodeColors.arrayPurple;

  // 기본 텍스트 생성
  let defaultText = '...';
  if (action === 'push') {
    defaultText = `${data.arrayVar || 'arr'}.push(${data.valueExpr || 'val'})`;
  } else {
    defaultText = `${data.arrayVar || 'arr'}[${data.indexExpr || 'i'}] = ${data.valueExpr || 'val'}`;
  }

  const updateNodeInternals = useUpdateNodeInternals();
  useEffect(() => {
    updateNodeInternals(id);
  }, [id, action, updateNodeInternals]);

  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
      minWidth: '200px'
    }}>
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      
      <Handle type="target" position={Position.Top} id="data_in_1" style={{ ...HandleStyles.data, left: action === 'push' ? '30%' : '25%' }} />
      
      {action === 'set' && (
        <div style={{ position: 'absolute', top: '-15px', left: '50%', transform: 'translateX(-50%)' }}>
          <span style={{ fontSize: '10px', color: '#666' }}>idx</span>
          <Handle type="target" position={Position.Top} id="data_in_2" style={{ ...HandleStyles.data, position: 'relative', top: 0, left: 0 }} />
        </div>
      )}

      <Handle type="target" position={Position.Top} id={action === 'push' ? 'data_in_2' : 'data_in_3'} style={{ ...HandleStyles.data, left: action === 'push' ? '70%' : '75%' }} />

      <div style={{ marginTop: '5px' }}>
        <strong>배열 수정 ({action === 'push' ? 'Push' : 'Set'})</strong>
        <p style={{ margin: '5px 0 0', color: theme.text, fontFamily: 'monospace' }}>
          {/* [리팩토링] 오버라이드 라벨 적용 */}
          <OverriddenLabel text={defaultText} override={data._visualOverride} />
        </p>
      </div>
      
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
    </div>
  );
}