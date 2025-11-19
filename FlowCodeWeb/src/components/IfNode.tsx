/**
 * @file IfNode.tsx
 * @description (V20.0 - 스타일 리팩토링)
 * [수정] 공통 스타일 사용. 특히 'LabelStyle'을 사용하여 라벨 스타일 중복을 제거합니다.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
// [추가 V20.0] LabelStyle 추가 import
import { HandleStyles, NodeContainerStyle, NodeColors, LabelStyle } from '../styles/nodeStyles';

interface IfData {
  condition: string;
  _visualOverride?: string | null;
}

export function IfNode({ data }: NodeProps<IfData>) {
  const displayText = data._visualOverride ?? (data.condition || '...');
  const theme = NodeColors.if;
  
  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
    }}>
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      <Handle type="target" position={Position.Top} id="data_in_1" style={HandleStyles.data} />
      
      <div>
        <strong>If (조건문)</strong>
        <p style={{ margin: '5px 0 0', color: theme.text, fontFamily: 'monospace' }}>
          if {displayText}
        </p>
      </div>
      
      {/* (하단 핸들은 V18.0에서 제거됨) */}

      <Handle 
        type="source" 
        position={Position.Right} 
        id="code_out_join" 
        style={{ ...HandleStyles.code, top: '50%' }}
      />
      {/* [수정 V20.0] LabelStyle 사용 */}
      <div style={{ ...LabelStyle, right: '-40px', top: 'calc(50% - 8px)' }}>
        Join
      </div>
    </div>
  );
}