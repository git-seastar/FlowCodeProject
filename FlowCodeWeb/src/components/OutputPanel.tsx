/**
 * @file src/components/OutputPanel.tsx
 * @description [UI] 실행 결과를 보여주는 패널 (BottomPanel 내에서도 사용 가능).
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