/**
 * @file src/components/FunctionCallNode.tsx
 * @version V28.3-Simple-Handles
 * @description [수정] 핸들 개수 축소 (Top: 1개, Bottom: 1개).
 * - Top: 인자 입력 (input_1)
 * - Bottom: 결과 출력 (Result)
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow'; // type import
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';

export interface FunctionCallData {
  funcName: string;
  args: string;
  outputVar: string;
  _visualOverride?: string | null;
}

export function FunctionCallNode({ data }: NodeProps<FunctionCallData>) {
  const displayText = data._visualOverride || `${data.funcName || 'func'}(...)`;
  const theme = NodeColors.operation; // 연산과 유사한 색상

  return (
    <div style={{
      ...NodeContainerStyle, // 200x70px
      background: theme.bg,
      borderColor: theme.border,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      boxSizing: 'border-box',
      position: 'relative'
    }}>
      {/* 1. Code In (Left) */}
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      
      {/* 2. Args Input (Top) - 1개로 통합 */}
      <div style={{ position: 'absolute', top: '-15px', left: '50%', transform: 'translateX(-50%)', fontSize: '9px', color: '#888' }}>Args (input_1)</div>
      <Handle type="target" position={Position.Top} id="data_in_1" style={HandleStyles.data} />

      {/* Content */}
      <div style={{ textAlign: 'center', width: '100%', padding: '0 5px', boxSizing: 'border-box' }}>
        <strong style={{ color: theme.text }}>Call</strong>
        <div style={{ 
          fontSize: '12px', fontFamily: 'monospace', color: '#555', marginTop: '2px',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
        }}>
          {/* 결과 변수가 있으면 'res = func()' 형태 */}
          {data.outputVar ? `${data.outputVar} = ` : ''}{displayText}
        </div>
      </div>
      
      {/* 3. Code Out (Right) */}
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      
      {/* 4. Result Output (Bottom) */}
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={HandleStyles.data} />
    </div>
  );
}