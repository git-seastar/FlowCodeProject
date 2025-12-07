/**
 * @file src/components/ParseIntNode.tsx
 * @role 정수형 Parse 노드
 * @contributors
 *  - 서명교 : 관련 로직 전체
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../../styles/nodeStyles';

export interface ParseIntData { inputStr: string; outputVar: string; _visualOverride?: string | null; }

export function ParseIntNode({ data }: NodeProps<ParseIntData>) {
  const theme = NodeColors.operation;
  const displayText = data._visualOverride || `parseInt(${data.inputStr || '...'})`;

  return (
    <div style={{ ...NodeContainerStyle, background: theme.bg, borderColor: theme.border, display: 'flex', flexDirection: 'column', justifyContent: 'center', boxSizing: 'border-box', position: 'relative' }}>
      <Handle type="target" position={Position.Top} id="data_in_1" style={HandleStyles.data} />

      <div style={{ textAlign: 'center', width: '100%', padding: '0 5px', boxSizing: 'border-box' }}>
        <strong style={{ color: theme.text }}>Parse Int</strong>
        <div style={{ fontSize: '12px', fontFamily: 'monospace', color: '#555', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {data.outputVar || 'res'} = {displayText}
        </div>
      </div>

      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={HandleStyles.data} />
    </div>
  );
}