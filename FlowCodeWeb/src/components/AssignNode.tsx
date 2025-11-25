/**
 * @file src/components/AssignNode.tsx
 * @version V28.1-Assign-Fix
 * @description [수정] Data Out 핸들 복구. 단순 대입 전용.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';

export interface AssignData {
  varName: string;
  value: string;
  _visualOverride?: string | null;
}

export function AssignNode({ data }: NodeProps<AssignData>) {
  const theme = NodeColors.assign;
  const displayText = data._visualOverride || `${data.value || '...'}`;

  return (
    <div style={{
      ...NodeContainerStyle, // 200x70px
      background: theme.bg,
      borderColor: theme.border,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      boxSizing: 'border-box'
    }}>
      {/* Data In (Value) */}
      <Handle type="target" position={Position.Top} id="data_in_1" style={HandleStyles.data} />

      <div style={{ textAlign: 'center', width: '100%', padding: '0 5px' }}>
        <strong style={{ color: theme.text }}>Assign</strong>
        <div style={{ 
          fontSize: '12px', fontFamily: 'monospace', color: '#555', marginTop: '2px',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
        }}>
          {data.varName || 'var'} = {displayText}
        </div>
      </div>

      {/* Code Flow */}
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      
      {/* [복구] Data Out (할당된 값 출력) */}
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={HandleStyles.data} />
    </div>
  );
}