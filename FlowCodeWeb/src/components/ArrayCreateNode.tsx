/**
 * @file src/components/ArrayCreateNode.tsx
 * @description (V26.0 - 리팩토링) '배열 생성' 노드.
 * 동적 핸들을 통해 여러 값을 입력받아 배열을 생성합니다.
 */
import React, { useEffect } from 'react';
import { Handle, Position, useUpdateNodeInternals } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';
import { OverriddenLabel } from './commons/OverriddenLabel';

export interface ArrayCreateData {
  varName: string;
  inputCount?: number; 
  value?: string;      
  _visualOverride?: string | null;
}

export function ArrayCreateNode({ id, data }: NodeProps<ArrayCreateData>) {
  const theme = NodeColors.arrayTeal;
  const inputCount = typeof data.inputCount === 'number' ? data.inputCount : 0;
  const inputs = Array.from({ length: inputCount });

  // 핸들 동적 변경 시 업데이트
  const updateNodeInternals = useUpdateNodeInternals();
  useEffect(() => {
    updateNodeInternals(id);
  }, [id, inputCount, updateNodeInternals]);

  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
      width: Math.max(200, inputCount * 40 + 20),
      minHeight: '80px',
    }}>
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />

      {inputs.map((_, index) => {
        const leftPercent = (index + 1) * (100 / (inputCount + 1));
        return (
          <div key={index} style={{ position: 'absolute', top: '-8px', left: `${leftPercent}%`, transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', width: '30px' }}>
            <Handle type="target" position={Position.Top} id={`data_in_${index}`} style={{ ...HandleStyles.data, position: 'relative', left: 0, top: 0 }} />
            <span style={{ fontSize: '10px', color: '#666', marginTop: '2px' }}>{index}</span>
          </div>
        );
      })}

      <div style={{ marginTop: '15px', textAlign: 'center' }}>
        <strong>배열 생성 (Make Array)</strong>
        <p style={{ margin: '5px 0 0', color: theme.text, fontFamily: 'monospace' }}>
          {data.varName || 'arr'} = 
          {/* [리팩토링] 오버라이드 라벨 적용 */}
          <span style={{ marginLeft: '4px' }}>
            <OverriddenLabel text={data.value} override={data._visualOverride} defaultText="[]" />
          </span>
        </p>
      </div>
      
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={HandleStyles.data} />
    </div>
  );
}