/**
 * @file src/components/forms/ArrayForms.tsx
 * @role 배열 생성 / 수정 / 조회 폼 처리
 * @version V30.6-Refactored
 * @contributors
 *  - 이정교 : 로직 전체 구성, Form 파일로 리팩토링
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../../styles/nodeStyles';

export interface FunctionCallData { funcName: string; args: string; outputVar: string; _visualOverride?: string | null; }

export function FunctionCallNode({ data }: NodeProps<FunctionCallData>) {
  const displayText = data._visualOverride || `${data.funcName || 'func'}(${data.args || '...'})`;
  const theme = NodeColors.operation;

  return (
    <div style={{
      ...NodeContainerStyle, background: theme.bg, borderColor: theme.border,
      width: '200px', height: '70px', display: 'flex', flexDirection: 'column', justifyContent: 'center', boxSizing: 'border-box', position: 'relative'
    }}>
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      
      <div style={{ position: 'absolute', top: '-15px', left: '50%', transform: 'translateX(-50%)', fontSize: '9px', color: '#888' }}>Args (input_1)</div>
      <Handle type="target" position={Position.Top} id="data_in_1" style={HandleStyles.data} />

      <div style={{ textAlign: 'center', width: '100%', padding: '0 5px', boxSizing: 'border-box' }}>
        <strong style={{ color: theme.text }}>Call</strong>
        <div style={{ fontSize: '12px', fontFamily: 'monospace', color: '#555', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {data.outputVar ? `${data.outputVar} = ` : ''}{displayText}
        </div>
      </div>
      
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={HandleStyles.data} />
    </div>
  );
}