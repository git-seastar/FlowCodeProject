/**
 * @file src/components/FunctionCallNode.tsx
 * @version V31.1-Call-UI-Fix
 * @description [Fix] 함수 호출 노드의 텍스트 표시 로직 수정. '...' 대신 인자값 표시.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../../styles/nodeStyles';

export interface FunctionCallData {
  funcName: string;
  args: string;
  outputVar: string;
  _visualOverride?: string | null;
}

export function FunctionCallNode({ data }: NodeProps<FunctionCallData>) {
  // [Fix] 시각적 오버라이드가 없으면 입력된 데이터 사용
  const displayText = data._visualOverride || `${data.funcName || 'func'}(${data.args || '...'})`;
  const theme = NodeColors.operation;

  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
      width: '200px',
      height: '70px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      boxSizing: 'border-box',
      position: 'relative'
    }}>
      {/* Code In */}
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      
      {/* Data In (Args) */}
      <div style={{ position: 'absolute', top: '-15px', left: '50%', transform: 'translateX(-50%)', fontSize: '9px', color: '#888' }}>Args (input_1)</div>
      <Handle type="target" position={Position.Top} id="data_in_1" style={HandleStyles.data} />

      <div style={{ textAlign: 'center', width: '100%', padding: '0 5px', boxSizing: 'border-box' }}>
        <strong style={{ color: theme.text }}>Call</strong>
        <div style={{ 
          fontSize: '12px', fontFamily: 'monospace', color: '#555', marginTop: '2px',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
        }}>
          {data.outputVar ? `${data.outputVar} = ` : ''}{displayText}
        </div>
      </div>
      
      {/* Code Out */}
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      
      {/* Data Out (Result) */}
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={HandleStyles.data} />
    </div>
  );
}