/**
 * @file src/components/OperationNode.tsx
 * @version V28.2-Op-Revert
 * @description [수정] 결과 변수(outputVar) 할당 기능 복구.
 * "계산 시점에 값을 고정(Assign)"하여 타이밍 이슈 방지.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';

export interface OperationData {
  outputVar: string; // [복구] 결과 저장 변수명
  opLeft: string;
  op: string;
  opRight: string;
  _visualOverride?: string | null;
}

export function OperationNode({ data }: NodeProps<OperationData>) {
  const theme = NodeColors.operation;
  
  let displayText = data._visualOverride;
  if (!displayText) {
    displayText = `${data.opLeft || 'A'} ${data.op || '+'} ${data.opRight || 'B'}`;
  }

  return (
    <div style={{
      ...NodeContainerStyle, // 200x70px
      background: theme.bg,
      borderColor: theme.border,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      position: 'relative',
      boxSizing: 'border-box'
    }}>
      {/* Data In: Left(1), Right(2) */}
      <Handle type="target" position={Position.Top} id="data_in_1" style={{ ...HandleStyles.data, left: '35%' }} />
      <Handle type="target" position={Position.Top} id="data_in_2" style={{ ...HandleStyles.data, left: '65%' }} />

      <div style={{ textAlign: 'center', width: '100%', padding: '0 5px', boxSizing: 'border-box' }}>
        <strong style={{ color: theme.text }}>Operation</strong>
        <div style={{ 
          fontSize: '12px', fontFamily: 'monospace', color: '#555', marginTop: '2px',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
        }}>
          {/* 결과 변수 = 수식 형태로 표시 */}
          {data.outputVar || 'result'} = {displayText}
        </div>
      </div>

      {/* Code Flow */}
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      
      {/* Data Out (결과 변수 출력) */}
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={HandleStyles.data} />
    </div>
  );
}