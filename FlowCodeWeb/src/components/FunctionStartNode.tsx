/**
 * @file FunctionStartNode.tsx
 * @description (V25.2 - 동적 핸들 갱신 추가)
 * [버그 수정] 매개변수(params)가 변경되어 핸들 개수가 달라질 때,
 * 'useUpdateNodeInternals'를 호출하여 React Flow가 이를 인식하고
 * 엣지를 올바르게 렌더링하도록 수정합니다.
 */
import React, { useEffect } from 'react'; // [수정] useEffect 추가
import { Handle, Position, useUpdateNodeInternals } from 'reactflow'; // [수정] hook 추가
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';

export interface FunctionStartData {
  params: string; // 예: "n" 또는 "a, b"
}

export function FunctionStartNode({ id, data }: NodeProps<FunctionStartData>) { // id prop 추가
  const paramsList = (data.params || '')
    .split(',')
    .map(p => p.trim())
    .filter(p => p !== '');

  const theme = NodeColors.input;

  // [수정 V25.2] 핸들 변경 알림 훅
  const updateNodeInternals = useUpdateNodeInternals();

  // params가 바뀌면 강제 업데이트
  useEffect(() => {
    updateNodeInternals(id);
  }, [id, data.params, updateNodeInternals]);

  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
      width: Math.max(180, paramsList.length * 50),
      minHeight: '60px',
    }}>
      <div style={{ textAlign: 'center' }}>
        <strong>함수 시작 (Start)</strong>
        <p style={{ margin: '5px 0 0', color: theme.text, fontSize: '12px' }}>
          {paramsList.length > 0 ? '매개변수(↓):' : '(매개변수 없음)'}
        </p>
      </div>
      
      {/* 코드 흐름 출력 */}
      <Handle 
        type="source" 
        position={Position.Right} 
        id="code_out" 
        style={HandleStyles.code} 
      />

      {/* 매개변수별 데이터 출력 핸들 */}
      {paramsList.map((param, index) => {
        const leftPercent = (index + 1) * (100 / (paramsList.length + 1));
        
        return (
          <div 
            key={param} 
            style={{ 
              position: 'absolute', 
              bottom: '-20px', 
              left: `${leftPercent}%`,
              transform: 'translateX(-50%)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              width: '40px'
            }}
          >
            <Handle
              type="source"
              position={Position.Bottom}
              id={`data_out_${param}`} 
              style={{ 
                ...HandleStyles.data, 
                position: 'relative', 
                transform: 'none',
                left: 'auto',
                bottom: 'auto'
              }}
            />
            <span style={{ fontSize: '12px', color: '#333', marginTop: '2px', fontWeight: 'bold' }}>
              {param}
            </span>
          </div>
        );
      })}
    </div>
  );
}