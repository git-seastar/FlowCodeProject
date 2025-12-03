/**
 * @file src/components/ParseIntNode.tsx
 * @version V31.1
 * @description [신규] 문자열을 정수로 변환하는 노드.
 * UI: 200x70px 표준, 주황색(Operation) 테마.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../../styles/nodeStyles';

export interface ParseIntData {
  inputStr: string;  
  outputVar: string; 
  _visualOverride?: string | null;
}

export function ParseIntNode({ data }: NodeProps<ParseIntData>) {
  const theme = NodeColors.operation; // 연산 계열
  const displayText = data._visualOverride || `parseInt(${data.inputStr || '...'})`;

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
      {/* Data In (입력값) */}
      <Handle type="target" position={Position.Top} id="data_in_1" style={HandleStyles.data} />

      <div style={{ textAlign: 'center', width: '100%', padding: '0 5px', boxSizing: 'border-box' }}>
        <strong style={{ color: theme.text }}>Parse Int</strong>
        <div style={{ 
          fontSize: '12px', fontFamily: 'monospace', color: '#555', marginTop: '2px',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
        }}>
          {data.outputVar || 'res'} = {displayText}
        </div>
      </div>

      {/* Code Flow */}
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      
      {/* Data Out (결과) */}
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={HandleStyles.data} />
    </div>
  );
}