/**
 * @file src/components/ArrayGetNode.tsx
 * @description (V26.0 - 리팩토링) '배열 읽기' 노드.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';
import { OverriddenLabel } from './commons/OverriddenLabel';

interface ArrayGetData {
  arrayVar: string; 
  indexExpr: string; 
  outputVar: string; 
  _visualOverride?: string | null;
}

export function ArrayGetNode({ data }: NodeProps<ArrayGetData>) {
  // 기본 표시 텍스트
  const defaultText = `${data.arrayVar || 'input_1'}[${data.indexExpr || 'input_2'}]`;
  const theme = NodeColors.operation; 

  return (
    <div style={{
      ...NodeContainerStyle,
      background: '#e3f2fd', 
      borderColor: '#90caf9',
    }}>
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      <Handle type="target" position={Position.Top} id="data_in_1" style={{ ...HandleStyles.data, left: '30%' }} />
      <Handle type="target" position={Position.Top} id="data_in_2" style={{ ...HandleStyles.data, left: '70%' }} />

      <div>
        <strong>배열 읽기 (Get)</strong>
        <p style={{ margin: '5px 0 0', color: '#1565c0', fontFamily: 'monospace' }}>
          {data.outputVar ? `${data.outputVar} = ` : ''}
          {/* [리팩토링] 오버라이드 라벨 적용 */}
          <OverriddenLabel text={defaultText} override={data._visualOverride} />
        </p>
      </div>
      
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={HandleStyles.data} />
    </div>
  );
}