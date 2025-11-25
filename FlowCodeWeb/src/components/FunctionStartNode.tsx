/**
 * @file src/components/FunctionStartNode.tsx
 * @version V28.4-Clean-Start
 * @description [UI 수정] 사용자 요청 반영:
 * - 하단 데이터 핸들 제거.
 * - 오직 우측 'Code Out' 핸들만 유지.
 */
import React, { useEffect } from 'react';
import { Handle, Position, useUpdateNodeInternals } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';

export interface FunctionStartData {
  params: string; 
}

export function FunctionStartNode({ id, data }: NodeProps<FunctionStartData>) {
  const theme = NodeColors.input;
  
  // 파라미터가 변경되면 노드 내부 업데이트 (핸들은 없지만 데이터 동기화용)
  const updateNodeInternals = useUpdateNodeInternals();
  useEffect(() => { 
    updateNodeInternals(id); 
  }, [id, data.params, updateNodeInternals]);

  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
      width: '200px',
      height: '70px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxSizing: 'border-box',
      position: 'relative'
    }}>
      <strong style={{ color: theme.text }}>함수 시작 (Start)</strong>
      
      {/* 유일한 핸들: Code Flow Out (Right) */}
      <Handle 
        type="source" 
        position={Position.Right} 
        id="code_out" 
        style={HandleStyles.code} 
      />
    </div>
  );
}