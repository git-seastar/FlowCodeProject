/**
 * @file src/components/ioNodes/PromptNode.tsx
 * @role 사용자 입력 / 시스템 입력 노드
 * @contributors
 *  - 서명교 : 입력 처리 관련 로직 전체
 */

import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../../styles/nodeStyles';

export interface PromptData { varName: string; message: string; _visualOverride?: string | null; }

export function PromptNode({ data }: NodeProps<PromptData>) {
  const theme = NodeColors.print;
  const displayText = data._visualOverride || `"${data.message || '값 입력'}"`;

  return (
    <div style={{
      ...NodeContainerStyle, width: '200px', height: '70px',
      background: theme.bg, borderColor: theme.border,
      display: 'flex', flexDirection: 'column', justifyContent: 'center', boxSizing: 'border-box', position: 'relative'
    }}>
      <Handle type="target" position={Position.Top} id="data_in_1" style={HandleStyles.data} />

      <div style={{ textAlign: 'center', width: '100%', padding: '0 5px', boxSizing: 'border-box' }}>
        <strong style={{ color: theme.text }}>입력 (Input)</strong>
        <div style={{ fontSize: '12px', fontFamily: 'monospace', color: '#555', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {data.varName || 'var'} = input({displayText})
        </div>
      </div>

      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={HandleStyles.data} />
    </div>
  );
}