/**
 * @file FunctionDefineNode.tsx
 * @description (V21.3 - 전체 코드) '함수 정의' 노드.
 * 함수 이름과 매개변수를 표시하며, 함수 정의끼리 체이닝할 수 있는 핸들을 제공합니다.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors, LabelStyle } from '../styles/nodeStyles';

// [수정] interface export 추가
export interface FunctionDefineData {
  funcName: string;   // 예: "fib"
  params: string;     // 예: "n" 또는 "a, b"
  _visualOverride?: string | null;
}

export function FunctionDefineNode({ data }: NodeProps<FunctionDefineData>) {
  // 함수 정의는 보라색 계열 사용 (ArraySet과 유사하거나 다르게)
  const theme = NodeColors.arrayPurple; 

  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
      width: '220px', // 내용을 위해 조금 더 넓게
    }}>
      {/* [V21.1] 함수 정의끼리 연결하기 위한 입력 핸들 */}
      <Handle 
        type="target" 
        position={Position.Left} 
        id="code_in" 
        style={HandleStyles.code} 
      />
      
      <div>
        <strong>함수 정의 (Function)</strong>
        <p style={{ margin: '5px 0 0', color: theme.text, fontFamily: 'monospace', fontWeight: 'bold' }}>
          function {data.funcName || 'myFunc'}({data.params || ''})
        </p>
      </div>
      
      {/* 함수 정의 후 다음 함수 정의로 연결하는 핸들 */}
      <Handle 
        type="source" 
        position={Position.Right} 
        id="code_out_join" 
        style={HandleStyles.code}
      />
      <div style={{ ...LabelStyle, right: '-60px', top: 'calc(50% - 8px)', width: '60px' }}>
        Next Func
      </div>
    </div>
  );
}