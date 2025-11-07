/**
 * @file BottomPanel.tsx
 * @description (V11) 화면 하단의 탭 메뉴 전체를 관리합니다.
 * 1. '출력 (콘솔)' 탭을 복구합니다.
 * 2. '▶️ 실행 (Run)' 버튼을 추가합니다.
 * 3. '💾 저장' 버튼을 새로 추가합니다.
 */
import React, { useState } from 'react';
import { NodeList } from './NodeList';

// --- Props 정의 ---
interface BottomPanelProps {
  consoleOutput: string; // 실행 결과를 표시할 변수
  onRunCode: () => void;     // (V11) '실행' 버튼 클릭 핸들러
  onSaveCode: () => void;    // (V11) '저장' 버튼 클릭 핸들러
  onAddNode: (nodeType: string, data: object) => void;
}

export function BottomPanel({ consoleOutput, onRunCode, onSaveCode, onAddNode }: BottomPanelProps) {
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
              color: consoleOutput.startsWith('//') ? 'red' : 'black', // 컴파일 오류는 빨간색으로
            }}>
              {consoleOutput || '// "실행" 버튼을 눌러주세요.'}
            </pre>
            {/* (V11) '실행' / '저장' 버튼 */}
            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button 
                onClick={onRunCode} 
                style={{ flex: 2, padding: '10px', fontSize: '16px', background: '#28a745', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
              >
                ▶️ 실행 (Run)
              </button>
              <button 
                onClick={onSaveCode} 
                style={{ flex: 1, padding: '10px', fontSize: '16px', background: '#6c757d', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
              >
                💾 저장
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}