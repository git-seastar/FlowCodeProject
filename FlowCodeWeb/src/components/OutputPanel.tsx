/**
 * @file src/components/OutputPanel.tsx
 * @role 출력 로그를 표기하는 판넬, BottomPanel 내부에 삽입
 * @contributors
 *  - 이정교 : 기초 구조 구성
 *  - 서명교 : 리팩토링
 */
import React from 'react';

interface OutputPanelProps {
  previewOutput: string;
  onRunCode: () => void;
}

export function OutputPanel({ previewOutput, onRunCode }: OutputPanelProps) {
  return (
    <div style={{ padding: '10px' }}>
      <pre style={{ 
        whiteSpace: 'pre-wrap', wordBreak: 'break-all', backgroundColor: '#fff', 
        padding: '10px', borderRadius: '4px', minHeight: '50px', maxHeight: '100px', overflowY: 'auto' 
      }}>
        {previewOutput || '...'}
      </pre>
      <button onClick={onRunCode} style={{ padding: '10px', fontSize: '16px', width: '100%', marginTop: '10px' }}>
        결과 확인 (시뮬레이션)
      </button>
    </div>
  );
}