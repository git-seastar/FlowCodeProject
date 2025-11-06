/**
 * @file BottomPanel.tsx
 * @description (V6) 화면 하단의 탭 메뉴 전체를 관리하는 컨테이너 컴포넌트입니다.
 * '실행'과 '디버그' 버튼이 분리되었고, '예상 출력'이 '출력 (콘솔)'로 변경되었습니다.
 */
import React, { useState } from 'react';
import { NodeList } from './NodeList';
// import { OutputPanel } from './OutputPanel'; // OutputPanel을 이 파일에 통합

// --- Props 정의 ---
interface BottomPanelProps {
  consoleOutput: string; // (이름 변경) previewOutput -> consoleOutput
  onRunCode: () => void;
  onDebugCode: () => void; // (추가) 디버그 버튼 클릭 핸들러
  onAddNode: (nodeType: string, data: object) => void;
}

export function BottomPanel({ consoleOutput, onRunCode, onDebugCode, onAddNode }: BottomPanelProps) {
  const [activeTab, setActiveTab] = useState('nodes');

  const tabButtonStyle = (tabName: string) => ({
    flex: 1,
    padding: '10px',
    border: 'none',
    borderBottom: activeTab === tabName ? '3px solid #007AFF' : '3px solid transparent',
    background: activeTab === tabName ? '#f0f0f0' : '#fff',
    fontSize: '16px',
    fontWeight: 'bold' as 'bold',
    cursor: 'pointer',
  });

  return (
    <div style={{ height: '250px', borderTop: '1px solid #ccc', display: 'flex', flexDirection: 'column' }}>
      {/* 1. 탭 버튼 영역 */}
      <div style={{ display: 'flex', borderBottom: '1px solid #ccc' }}>
        <button style={tabButtonStyle('nodes')} onClick={() => setActiveTab('nodes')}>
          노드 추가
        </button>
        <button style={tabButtonStyle('output')} onClick={() => setActiveTab('output')}>
          출력 (콘솔)
        </button>
      </div>
      
      {/* 2. 탭 콘텐츠 영역 */}
      <div style={{ flex: 1, overflowY: 'auto', background: '#f0f0f0' }}>
        {activeTab === 'nodes' && <NodeList onAddNode={onAddNode} />}
        
        {/* '출력 (콘솔)' 탭 */}
        {activeTab === 'output' && (
          <div style={{ padding: '10px' }}>
            {/* 콘솔 출력 창 */}
            <pre style={{ 
              whiteSpace: 'pre-wrap', 
              wordBreak: 'break-all', 
              backgroundColor: '#fff', 
              padding: '10px', 
              borderRadius: '4px', 
              minHeight: '50px', 
              maxHeight: '100px', 
              overflowY: 'auto',
              color: consoleOutput.startsWith('오류:') ? 'red' : 'black', // 오류는 빨간색으로 표시
            }}>
              {consoleOutput || '...'}
            </pre>
            {/* (V6) 실행/디버그 버튼을 '출력' 탭으로 이동 */}
            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button 
                onClick={onRunCode} 
                style={{ flex: 1, padding: '10px', fontSize: '16px', background: '#28a745', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
              >
                ▶️ 실행 (Run)
              </button>
              <button 
                onClick={onDebugCode} 
                style={{ flex: 1, padding: '10px', fontSize: '16px', background: '#007AFF', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
              >
                🐞 디버그 (Debug)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}