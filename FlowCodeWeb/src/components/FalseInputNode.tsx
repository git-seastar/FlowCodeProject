/**
 * @file FalseInputNode.tsx
 * @description (V19.4 - 'ifInput' 변수 출력)
 * [수정] 'data_out_1' 핸들을 추가하여, 부모 'IfNode'로 들어온
 * 조건값('ifInput')을 서브-캔버스 내부로 전달합니다.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../styles/nodeStyles';

export function FalseInputNode({ data }: NodeProps<{}>) {
  const theme = NodeColors.if;
  return (
    <div style={{ 
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
      width: 150 
    }}>
      <strong>False (거짓) 시작</strong>
      
      {/* [추가 V19.4] 변수 출력 안내 */}
      <p style={{ margin: '5px 0 0', color: theme.text, fontSize: '12px' }}>
        (출력: ifInput)
      </p>

      {/* 코드 흐름 (출력) */}
      <Handle 
        type="source" 
        position={Position.Right} 
        id="code_out" 
        style={HandleStyles.code} 
      />
      
      {/* [추가 V19.4] 데이터 흐름 (출력) */}
      <Handle 
        type="source" 
        position={Position.Bottom} 
        id="data_out_1" 
        style={HandleStyles.data} 
      />
    </div>
  );
}