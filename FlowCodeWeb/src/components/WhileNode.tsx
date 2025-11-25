/**
 * @file src/components/WhileNode.tsx
 * @version V28.1-Handle-Fix
 * @description [Bug Fix] 핸들 ID를 'code_' 접두사로 통일하여 연결 호환성 문제 해결.
 * - loop_start -> code_loop_start
 * - loop_return -> code_loop_return
 * - loop_exit -> code_loop_exit
 */
import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { HandleStyles, NodeContainerStyle, NodeColors, LabelStyle } from '../styles/nodeStyles';

interface WhileData {
  condition: string;
  _visualOverride?: string | null;
}

export function WhileNode({ data }: NodeProps<WhileData>) {
  const displayText = data._visualOverride || data.condition || 'input_1 < 10';
  const theme = NodeColors.repeat;

  // Return 핸들 스타일 (노란색 강조)
  const returnHandleStyle = { 
    ...HandleStyles.data, 
    background: '#ffeb3b', 
    border: '1px solid #fbc02d' 
  };

  return (
    <div style={{
      ...NodeContainerStyle,
      background: theme.bg,
      borderColor: theme.border,
      width: '200px',
      height: '70px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      boxSizing: 'border-box',
      position: 'relative'
    }}>
      {/* Data Inputs (Top) */}
      <Handle type="target" position={Position.Top} id="data_in_1" style={{ ...HandleStyles.data, left: '35%' }} />
      <Handle type="target" position={Position.Top} id="data_in_2" style={{ ...HandleStyles.data, left: '65%' }} />

      {/* Content */}
      <div style={{ textAlign: 'center', width: '100%' }}>
        <strong style={{ color: theme.text }}>While</strong>
        <div style={{ 
          fontSize: '12px', fontFamily: 'monospace', color: '#555', marginTop: '2px',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
        }}>
          {displayText}
        </div>
      </div>

      {/* --- Left Handles (Inputs) --- */}
      
      {/* Code In */}
      <Handle 
        type="target" position={Position.Left} id="code_in" 
        style={{ ...HandleStyles.code, top: '25%' }} 
      />
      
      {/* Return (Loop Back) */}
      <Handle 
        type="target" position={Position.Left} id="code_loop_return" 
        style={{ ...returnHandleStyle, top: '75%' }} 
      />
      <div style={{ ...LabelStyle, left: '-50px', top: '75%', width: '40px', textAlign: 'right', color: '#555' }}>
        Return
      </div>

      {/* --- Right Handles (Outputs) --- */}

      {/* Exit (Loop Out) */}
      <Handle 
        type="source" position={Position.Right} id="code_loop_exit" 
        style={{ ...HandleStyles.code, top: '25%' }} 
      />
      <div style={{ ...LabelStyle, right: '-50px', top: '25%', width: '40px', color: '#555' }}>
        Exit
      </div>

      {/* Start (Loop Body) */}
      <Handle 
        type="source" position={Position.Right} id="code_loop_start" 
        style={{ ...HandleStyles.code, top: '75%' }} 
      />
      <div style={{ ...LabelStyle, right: '-50px', top: '75%', width: '40px', color: '#555' }}>
        Start
      </div>
    </div>
  );
}