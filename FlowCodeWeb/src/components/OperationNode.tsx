/**
 * @file src/components/OperationNode.tsx
 * @version V30.4-Op-Assignment-Fix
 * @description [Fix] 연산 결과를 변수에 할당하는 UI로 복구.
 * - 표시 형식: "result = A + B"
 * - 하단 Data Out 핸들 포함.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow'; // type import
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';

export interface OperationData {
  outputVar: string; // 결과 저장 변수명
  opLeft: string;
  op: string;
  opRight: string;
  _visualOverride?: string | null;
}

export function OperationNode({ data }: NodeProps<OperationData>) {
  const theme = NodeColors.operation;
  
  // 시각적 오버라이드 또는 기본 수식 조립
  let displayText = data._visualOverride;
  if (!displayText) {
    displayText = `${data.opLeft || 'A'} ${data.op || '+'} ${data.opRight || 'B'}`;
  }

  return (
    <div style={{
      ...NodeContainerStyle, // 200x70px 표준
      background: theme.bg,
      borderColor: theme.border,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      boxSizing: 'border-box',
      position: 'relative'
    }}>
      {/* Data In: Left(1), Right(2) */}
      <Handle type="target" position={Position.Top} id="data_in_1" style={{ ...HandleStyles.data, left: '35%' }} />
      <Handle type="target" position={Position.Top} id="data_in_2" style={{ ...HandleStyles.data, left: '65%' }} />

      <div style={{ textAlign: 'center', width: '100%', padding: '0 5px', boxSizing: 'border-box' }}>
        <strong style={{ color: theme.text }}>Calc</strong>
        <div style={{ 
          fontSize: '12px', fontFamily: 'monospace', color: '#555', marginTop: '2px',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
        }}>
          {/* [핵심] 결과 변수 할당 표시 */}
          {data.outputVar || 'res'} = {displayText}
        </div>
      </div>

      {/* Code Flow */}
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      
      {/* Data Out (결과 출력) */}
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={HandleStyles.data} />
    </div>
  );
}