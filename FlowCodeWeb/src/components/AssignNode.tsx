/**
 * @file AssignNode.tsx
 * @description (V26.2 - 오버라이드 라벨 적용)
 * [수정] 값 할당 노드에 'OverriddenLabel'을 적용하여,
 * 외부 데이터가 연결되었을 때 시각적으로 강조합니다.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';
import { OverriddenLabel } from './commons/OverriddenLabel';

export interface AssignData {
  varName: string;
  value: any;
  _visualOverride?: string | null;
}

export function AssignNode({ data }: NodeProps<AssignData>) {
  const theme = NodeColors.assign;

  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
    }}>
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      <Handle type="target" position={Position.Top} id="data_in_1" style={HandleStyles.data} />

      <div>
        <strong>값 할당 (Assign)</strong>
        <p style={{ margin: '5px 0 0', color: theme.text, fontFamily: 'monospace' }}>
          {data.varName || 'variable'} = 
          <span style={{ marginLeft: '4px' }}>
            <OverriddenLabel text={data.value} override={data._visualOverride} defaultText="..." />
          </span>
        </p>
      </div>

      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={HandleStyles.data} />
    </div>
  );
}