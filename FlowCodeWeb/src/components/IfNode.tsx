/**
 * @file src/components/IfNode.tsx
 * @description (V26.0 - 리팩토링) 'If 조건문' 노드.
 * 입력된 조건식(Condition)이 참(True)인지 거짓(False)인지에 따라
 * 실행 흐름을 분기합니다.
 * - 우클릭 시 서브-캔버스가 열리며, 내부에서 True/False 흐름을 작성합니다.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors, LabelStyle } from '../styles/nodeStyles';
import { OverriddenLabel } from './commons/OverriddenLabel'; // 공통 라벨 컴포넌트

export interface IfData {
  condition: string; // 예: "input_1 > 10"
  _visualOverride?: string | null; // 연결 시 표시될 텍스트 (예: "myVar > 10")
}

export function IfNode({ data }: NodeProps<IfData>) {
  const theme = NodeColors.if;
  
  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
    }}>
      {/* 1. 흐름 입력 */}
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      
      {/* 2. 데이터 입력 (조건식에 사용될 값) */}
      <Handle type="target" position={Position.Top} id="data_in_1" style={HandleStyles.data} />
      
      <div>
        <strong>If (조건문)</strong>
        <p style={{ margin: '5px 0 0', color: theme.text, fontFamily: 'monospace' }}>
          if 
          {/* [리팩토링] 오버라이드 라벨 적용 */}
          <span style={{ marginLeft: '4px' }}>
            <OverriddenLabel text={data.condition} override={data._visualOverride} defaultText="..." />
          </span>
        </p>
      </div>
      
      {/* 3. 흐름 출력 (Join) - 분기된 흐름이 합류하는 곳 */}
      <Handle 
        type="source" 
        position={Position.Right} 
        id="code_out_join" 
        style={{ ...HandleStyles.code, top: '50%' }}
      />
      <div style={{ ...LabelStyle, right: '-40px', top: 'calc(50% - 8px)' }}>
        Join
      </div>
    </div>
  );
}