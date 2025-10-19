/**
 * @file BottomPanel.tsx
 * @description 화면 하단의 탭 메뉴 전체를 관리하는 컨테이너 컴포넌트입니다.
 */
import React, { useState } from 'react';
import { NodeList } from './NodeList';
import { OutputPanel } from './OutputPanel';

// 부모(App.tsx)로부터 모든 필요한 데이터와 함수를 props로 받습니다.
interface BottomPanelProps {
  previewOutput: string;
  onRunCode: () => void;
  onAddNode: (nodeType: string, label: string) => void;
}

export function BottomPanel({ previewOutput, onRunCode, onAddNode }: BottomPanelProps) {
  // 'nodes'와 'output' 중 현재 활성화된 탭을 관리하는 상태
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
      {/* 탭 버튼 영역 */}
      <div style={{ display: 'flex', borderBottom: '1px solid #ccc' }}>
        <button style={tabButtonStyle('nodes')} onClick={() => setActiveTab('nodes')}>
          노드 추가
        </button>
        <button style={tabButtonStyle('output')} onClick={() => setActiveTab('output')}>
          예상 출력
        </button>
      </div>
      
      {/* 탭 콘텐츠 영역: activeTab 값에 따라 다른 컴포넌트를 보여줍니다. */}
      <div style={{ flex: 1, overflowY: 'auto', background: '#f0f0f0' }}>
        {activeTab === 'nodes' && <NodeList onAddNode={onAddNode} />}
        {activeTab === 'output' && <OutputPanel previewOutput={previewOutput} onRunCode={onRunCode} />}
      </div>
    </div>
  );
}