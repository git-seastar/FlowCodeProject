/**
 * @file FunctionCallNode.tsx
 * @description (V21.3 - 전체 코드) '함수 호출' 노드.
 * 함수 이름(funcName)과 인자(args)를 받아 실행하고,
 * 결과(outputVar)를 출력할 수 있습니다.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';

// [수정] interface export 추가
export interface FunctionCallData {
  funcName: string; // 호출할 함수 이름 (예: "fib")
  args: string;     // 전달할 인자 (예: "n-1" 또는 "input_1")
  outputVar: string; // 결과를 받을 변수 (예: "result")
  _visualOverride?: string | null; // V16.2 시각적 오버라이드
}

export function FunctionCallNode({ data }: NodeProps<FunctionCallData>) {
  // 시각적 오버라이드: 인자가 연결되면 텍스트가 바뀜 (예: fib(myVar))
  const displayText = data._visualOverride || 
    `${data.funcName || 'myFunc'}(${data.args || '...'})`;
  
  // 연산 노드와 유사한 역할이므로 'operation' 색상 사용
  const theme = NodeColors.operation;

  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg, 
      borderColor: theme.border,
    }}>
      {/* 코드 흐름 입력 */}
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      
      {/* 데이터 입력 핸들 (인자 전달용) - 최대 3개까지 배치 */}
      <Handle type="target" position={Position.Top} id="data_in_1" 
        style={{ ...HandleStyles.data, left: '25%' }} />
      <Handle type="target" position={Position.Top} id="data_in_2" 
        style={{ ...HandleStyles.data, left: '50%' }} />
      <Handle type="target" position={Position.Top} id="data_in_3" 
        style={{ ...HandleStyles.data, left: '75%' }} />

      <div>
        <strong>함수 호출 (Call)</strong>
        <p style={{ margin: '5px 0 0', color: theme.text, fontFamily: 'monospace' }}>
          {/* 결과 변수가 있으면 'result = ...' 형태로 표시 */}
          {data.outputVar ? `${data.outputVar} = ` : ''}{displayText}
        </p>
      </div>
      
      {/* 코드 흐름 출력 */}
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      
      {/* 결과값 데이터 출력 */}
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={HandleStyles.data} />
    </div>
  );
}