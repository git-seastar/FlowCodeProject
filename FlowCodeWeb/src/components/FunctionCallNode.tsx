/**
 * @file src/components/FunctionCallNode.tsx
 * @description (V26.1 - 오버라이드 라벨 적용)
 * 함수 호출 노드에 시각적 오버라이드(강조) 기능을 적용합니다.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';
// [추가] 공통 컴포넌트
import { OverriddenLabel } from './commons/OverriddenLabel';

export interface FunctionCallData {
  funcName: string; 
  args: string;     
  outputVar: string; 
  _visualOverride?: string | null;
}

export function FunctionCallNode({ data }: NodeProps<FunctionCallData>) {
  // 기본 텍스트 포맷
  const defaultDisplay = `${data.funcName || 'myFunc'}(${data.args || '...'})`;
  
  const theme = NodeColors.operation;

  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg, 
      borderColor: theme.border,
    }}>
      {/* 코드 흐름 입력 */}
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      
      {/* 데이터 입력 핸들 (인자 전달용) */}
      <Handle type="target" position={Position.Top} id="data_in_1" style={{ ...HandleStyles.data, left: '25%' }} />
      <Handle type="target" position={Position.Top} id="data_in_2" style={{ ...HandleStyles.data, left: '50%' }} />
      <Handle type="target" position={Position.Top} id="data_in_3" style={{ ...HandleStyles.data, left: '75%' }} />

      <div>
        <strong>함수 호출 (Call)</strong>
        <p style={{ margin: '5px 0 0', color: theme.text, fontFamily: 'monospace' }}>
          {data.outputVar ? `${data.outputVar} = ` : ''}
          
          {/* [수정] OverriddenLabel 적용 */}
          <span style={{ marginLeft: '2px' }}>
            <OverriddenLabel text={defaultDisplay} override={data._visualOverride} />
          </span>
        </p>
      </div>
      
      {/* 코드 흐름 출력 */}
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      
      {/* 결과값 데이터 출력 */}
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={HandleStyles.data} />
    </div>
  );
}