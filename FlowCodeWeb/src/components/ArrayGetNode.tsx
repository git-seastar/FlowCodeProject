/**
 * @file ArrayGetNode.tsx
 * @description (신규 V24.0) '배열 읽기' 노드.
 * 'data_in_1'(배열)의 'data_in_2'(인덱스) 요소를 가져옵니다.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';

interface ArrayGetData {
  arrayVar: string; // 기본값: input_1
  indexExpr: string; // 기본값: input_2
  outputVar: string; // 결과 저장 변수
  _visualOverride?: string | null;
}

export function ArrayGetNode({ data }: NodeProps<ArrayGetData>) {
  const displayText = data._visualOverride || 
    `${data.arrayVar || 'input_1'}[${data.indexExpr || 'input_2'}]`;
  
  // 읽기 전용이므로 'operation' 색상 사용
  const theme = NodeColors.operation; 

  return (
    <div style={{
      ...NodeContainerStyle,
      background: '#e3f2fd', // 아주 연한 파랑
      borderColor: '#90caf9',
    }}>
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      
      {/* 1: 대상 배열 */}
      <Handle type="target" position={Position.Top} id="data_in_1" 
        style={{ ...HandleStyles.data, left: '30%' }} />
      {/* 2: 인덱스 */}
      <Handle type="target" position={Position.Top} id="data_in_2" 
        style={{ ...HandleStyles.data, left: '70%' }} />

      <div>
        <strong>배열 읽기 (Get)</strong>
        <p style={{ margin: '5px 0 0', color: '#1565c0', fontFamily: 'monospace' }}>
          {data.outputVar ? `${data.outputVar} = ` : ''}{displayText}
        </p>
      </div>
      
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={HandleStyles.data} />
    </div>
  );
}