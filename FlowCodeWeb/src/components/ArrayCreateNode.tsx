/**
 * @file ArrayCreateNode.tsx
 * @description (V25.1 - 동적 핸들 버그 수정)
 * [버그 수정] 'useUpdateNodeInternals'를 사용하여, 'inputCount' 변경 시
 * 핸들이 즉시 다시 렌더링되도록 수정합니다. (React Flow 필수 사항)
 */
import React, { useEffect } from 'react';
import { Handle, Position, useUpdateNodeInternals } from 'reactflow'; // [추가] useUpdateNodeInternals
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';

export interface ArrayCreateData {
  varName: string;
  inputCount?: number; 
  value?: string;      
  _visualOverride?: string | null;
}

export function ArrayCreateNode({ id, data }: NodeProps<ArrayCreateData>) { // id prop 추가
  const displayText = data._visualOverride || data.value || '[]';
  const theme = NodeColors.arrayTeal;
  
  const inputCount = typeof data.inputCount === 'number' ? data.inputCount : 0;
  const inputs = Array.from({ length: inputCount });

  // [버그 수정] 핸들 개수가 바뀌면 노드 내부 정보를 강제 업데이트
  const updateNodeInternals = useUpdateNodeInternals();

  useEffect(() => {
    updateNodeInternals(id);
  }, [id, inputCount, updateNodeInternals]);

  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
      // 핸들이 없으면 기본 너비, 있으면 확장
      width: inputCount > 0 ? Math.max(200, inputCount * 40 + 20) : 200,
      minHeight: '80px',
    }}>
      {/* 코드 흐름 입력 */}
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />

      {/* 동적 데이터 입력 핸들 */}
      {inputs.map((_, index) => {
        const leftPercent = (index + 1) * (100 / (inputCount + 1));
        return (
          <div 
            key={index}
            style={{
              position: 'absolute',
              top: '-8px',
              left: `${leftPercent}%`,
              transform: 'translateX(-50%)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              width: '30px'
            }}
          >
            <Handle
              type="target"
              position={Position.Top}
              id={`data_in_${index}`}
              style={{ ...HandleStyles.data, position: 'relative', left: 0, top: 0 }}
            />
            <span style={{ fontSize: '10px', color: '#666', marginTop: '2px' }}>
              {index}
            </span>
          </div>
        );
      })}

      <div style={{ marginTop: '15px', textAlign: 'center' }}>
        <strong>배열 생성 (Make Array)</strong>
        <p style={{ margin: '5px 0 0', color: theme.text, fontFamily: 'monospace' }}>
          {data.varName || 'arr'} = {inputCount > 0 ? (data._visualOverride || '[...]') : (data.value || '[]')}
        </p>
      </div>
      
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={HandleStyles.data} />
    </div>
  );
}