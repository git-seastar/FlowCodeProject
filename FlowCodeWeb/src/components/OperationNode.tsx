/**
 * @file OperationNode.tsx
 * @description (V26.2 - 오버라이드 라벨 적용)
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';
import { OverriddenLabel } from './commons/OverriddenLabel';

export interface OperationData {
  outputVar: string;
  expression: string;
  _visualOverride?: string | null;
}

export function OperationNode({ data }: NodeProps<OperationData>) {
  const theme = NodeColors.operation;

  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
      minWidth: '180px', 
    }}>
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      
      <Handle type="target" position={Position.Top} id="data_in_1" style={{ ...HandleStyles.data, left: '35%' }} />
      <Handle type="target" position={Position.Top} id="data_in_2" style={{ ...HandleStyles.data, left: '65%' }} />
      
      <div>
        <strong>연산 (Operation)</strong>
        <p style={{ margin: '5px 0 0', color: theme.text, fontFamily: 'monospace' }}>
          {data.outputVar || 'result'} = 
          <span style={{ marginLeft: '4px' }}>
            <OverriddenLabel text={data.expression} override={data._visualOverride} defaultText="..." />
          </span>
        </p>
      </div>
      
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={HandleStyles.data} />
    </div>
  );
}