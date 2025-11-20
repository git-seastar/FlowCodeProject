/**
 * @file ArrayModifyNode.tsx
 * @description (V25.2 - 동적 핸들 갱신 추가)
 * [버그 수정] 동작 모드(Push/Set)가 변경되어 핸들 구성이 달라질 때,
 * 'useUpdateNodeInternals'를 호출하여 즉시 반영합니다.
 */
import React, { useEffect } from 'react'; // [수정] useEffect 추가
import { Handle, Position, useUpdateNodeInternals } from 'reactflow'; // [수정] hook 추가
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';

export interface ArrayModifyData {
  arrayVar: string;
  action: 'push' | 'set'; 
  indexExpr?: string;     
  valueExpr: string;
  _visualOverride?: string | null;
}

export function ArrayModifyNode({ id, data }: NodeProps<ArrayModifyData>) { // id prop 추가
  const action = data.action || 'push'; 
  const theme = NodeColors.arrayPurple;

  let displayText = '...';
  if (data._visualOverride) {
    displayText = data._visualOverride;
  } else {
    if (action === 'push') {
      displayText = `${data.arrayVar || 'arr'}.push(${data.valueExpr || 'val'})`;
    } else {
      displayText = `${data.arrayVar || 'arr'}[${data.indexExpr || 'i'}] = ${data.valueExpr || 'val'}`;
    }
  }

  // [수정 V25.2] 핸들 변경 알림 훅
  const updateNodeInternals = useUpdateNodeInternals();

  // action(Push/Set)이 바뀌면 핸들 위치/개수가 바뀌므로 업데이트 필요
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
      
      {/* 1. 대상 배열 */}
      <Handle 
        type="target" 
        position={Position.Top} 
        id="data_in_1" 
        style={{ ...HandleStyles.data, left: action === 'push' ? '30%' : '25%' }} 
      />
      
      {/* 2. 인덱스 (Set 모드일 때만) */}
      {action === 'set' && (
        <div style={{ position: 'absolute', top: '-15px', left: '50%', transform: 'translateX(-50%)' }}>
          <span style={{ fontSize: '10px', color: '#666' }}>idx</span>
          <Handle 
            type="target" 
            position={Position.Top} 
            id="data_in_2" 
            style={{ ...HandleStyles.data, position: 'relative', top: 0, left: 0 }} 
          />
        </div>
      )}

      {/* 3. 값 */}
      <Handle 
        type="target" 
        position={Position.Top} 
        id={action === 'push' ? 'data_in_2' : 'data_in_3'} 
        style={{ ...HandleStyles.data, left: action === 'push' ? '70%' : '75%' }} 
      />

      <div style={{ marginTop: '5px' }}>
        <strong>배열 수정 ({action === 'push' ? 'Push' : 'Set'})</strong>
        <p style={{ margin: '5px 0 0', color: theme.text, fontFamily: 'monospace' }}>
          {displayText}
        </p>
      </div>
      
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
    </div>
  );
}