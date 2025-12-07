/**
 * @file web/src/component/arrayNodes/ArrayGetNode.tsx
 * @role 배열 요소 Get 노드
 * @contributors
 *  - 서명교 : UX 개선 및 구조 확립
 *  - 이정교 : 기초 구조 구축
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../../styles/nodeStyles';

export interface ArrayGetData { arrayVar: string; indexExpr: string; outputVar: string; _visualOverride?: string | null; }

export function ArrayGetNode({ data }: NodeProps<ArrayGetData>) {
  const theme = NodeColors.arrayTeal; 
  let displayText = data._visualOverride;
  if (!displayText) {
    displayText = `${data.arrayVar || 'arr'}[${data.indexExpr || 'i'}]`;
  }

  return (
    <div style={{
      ...NodeContainerStyle, width: '200px', height: '70px',
      background: theme.bg, border: `1px solid ${theme.border}`,
      display: 'flex', flexDirection: 'column', justifyContent: 'center', boxSizing: 'border-box', position: 'relative'
    }}>
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      <Handle type="target" position={Position.Top} id="data_in_1" style={{ ...HandleStyles.data, left: '30%' }} />
      <Handle type="target" position={Position.Top} id="data_in_2" style={{ ...HandleStyles.data, left: '70%' }} />

      <div style={{ textAlign: 'center', width: '100%', padding: '0 5px', boxSizing: 'border-box' }}>
        <strong style={{ color: theme.text }}>Get</strong>
        <div style={{ fontSize: '12px', fontFamily: 'monospace', color: '#555', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {data.outputVar ? `${data.outputVar} = ` : ''}{displayText}
        </div>
      </div>
      
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={HandleStyles.data} />
    </div>
  );
}