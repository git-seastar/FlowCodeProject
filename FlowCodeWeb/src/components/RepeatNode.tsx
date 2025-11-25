/**
 * @file src/components/RepeatNode.tsx
 * @description (V26.0 - 리팩토링) 'N회 반복' 노드.
 * 지정된 횟수만큼 서브-캔버스 내부의 로직을 반복 실행합니다.
 * - 우클릭 시 서브-캔버스가 열립니다.
 * - 서브-캔버스 내부의 'BodyInputNode'를 통해 'loopIndex'에 접근할 수 있습니다.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors, LabelStyle } from '../styles/nodeStyles';
import { OverriddenLabel } from './commons/OverriddenLabel';

export interface RepeatData {
  iterations: string | number; // 반복 횟수 (예: 10)
  _visualOverride?: string | null; // 연결 시 표시될 텍스트 (예: "count")
}

export function RepeatNode({ data }: NodeProps<RepeatData>) {
  const theme = NodeColors.repeat;
  
  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
    }}>
      {/* 1. 흐름 입력 */}
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      
      {/* 2. 데이터 입력 (반복 횟수 결정) */}
      <Handle type="target" position={Position.Top} id="data_in_1" style={HandleStyles.data} />
      
      <div>
        <strong>반복 (Loop)</strong>
        <p style={{ margin: '5px 0 0', color: theme.text, fontFamily: 'monospace' }}>
          {/* [리팩토링] 오버라이드 라벨 적용 */}
          <span style={{ marginRight: '4px' }}>
            <OverriddenLabel text={String(data.iterations)} override={data._visualOverride} defaultText="N" />
          </span>
          회 반복
        </p>
      </div>
      
      {/* 3. 흐름 출력 (Join) - 반복 종료 후 진행 */}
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