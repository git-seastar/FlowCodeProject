/**
 * @file src/components/PromptNode.tsx
 * @version V30.0-Input-Feature
 * @description [신규] 사용자 입력(Prompt) 노드.
 * 실행 중 멈춰서 사용자의 입력을 기다리고, 입력된 값을 변수에 저장합니다.
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors } from '../../styles/nodeStyles';

export interface PromptData {
  varName: string; // 저장할 변수
  message: string; // 보여줄 메시지
  _visualOverride?: string | null;
}

export function PromptNode({ data }: NodeProps<PromptData>) {
  const theme = NodeColors.print; // 입출력 계열 (파란색)
  const displayText = data._visualOverride || `"${data.message || '값 입력'}"`;

  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
      width: '200px', height: '70px',
      display: 'flex', flexDirection: 'column', justifyContent: 'center', boxSizing: 'border-box', position: 'relative'
    }}>
      {/* Data In (메시지 오버라이드용) */}
      <Handle type="target" position={Position.Top} id="data_in_1" style={HandleStyles.data} />

      <div style={{ textAlign: 'center', width: '100%', padding: '0 5px', boxSizing: 'border-box' }}>
        <strong style={{ color: theme.text }}>입력 (Input)</strong>
        <div style={{ 
          fontSize: '12px', fontFamily: 'monospace', color: '#555', marginTop: '2px',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
        }}>
          {data.varName || 'var'} = input({displayText})
        </div>
      </div>

      {/* Code Flow */}
      <Handle type="target" position={Position.Left} id="code_in" style={HandleStyles.code} />
      <Handle type="source" position={Position.Right} id="code_out" style={HandleStyles.code} />
      
      {/* Data Out (입력받은 값 출력) */}
      <Handle type="source" position={Position.Bottom} id="data_out_1" style={HandleStyles.data} />
    </div>
  );
}