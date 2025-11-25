/**
 * @file VariableNode.tsx
 * @description (V26.2 - 오버라이드 라벨 적용)
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';
import { OverriddenLabel } from './commons/OverriddenLabel';

export interface VariableData {
  varName: string;
  value: any;
  _visualOverride?: string | null; 
}

export function VariableNode({ data }: NodeProps<VariableData>) {
  const theme = NodeColors.variable;

  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
    }}>
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      <Handle type="target" position={Position.Top} id="data_in_1" style={HandleStyles.data} />

      <div>
        <strong>변수 선언</strong>
        <p style={{ margin: '5px 0 0', color: theme.text, fontFamily: 'monospace' }}>
          {data.varName || 'var'} = 
          <span style={{ marginLeft: '4px' }}>
            <OverriddenLabel text={data.value} override={data._visualOverride} defaultText="None" />
          </span>
        </p>
      </div>
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={HandleStyles.data} />
    </div>
  );
}