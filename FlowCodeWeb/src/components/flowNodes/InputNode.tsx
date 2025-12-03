/**
 * @file src/components/InputNode.tsx
 * @version V31.3-Cute-Start
 * @description [UI 수정] Join/Break 노드와 동일하게 작고 귀여운 사이즈로 변경.
 * - 너비: 100px.
 * - 텍스트: "Start"로 간소화.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeColors } from '../../styles/nodeStyles';

export function InputNode({ data }: NodeProps<{}>) {
  const theme = NodeColors.input;

  return (
    <div style={{
      // [수정] 200px -> 100px (Join, Break와 깔맞춤)
      width: '100px',
      height: '70px', // 높이는 유지 (연결선 정렬 위해)
      
      background: theme.bg,
      border: `1px solid ${theme.border}`,
      borderRadius: '5px',
      
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxSizing: 'border-box',
      
      color: theme.text,
      fontWeight: 'bold'
      // fontSize는 기본값 유지
    }}>
      {/* [수정] 텍스트 간소화 */}
      Start
      
      <Handle 
        type="source" 
        position={Position.Right} 
        id="code_out" 
        style={HandleStyles.code} 
      />
    </div>
  );
}