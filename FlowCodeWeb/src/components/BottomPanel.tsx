/**
 * @file BottomPanel.tsx
 * @description (V18.0-Step3 - 서브-캔버스)
 * [수정] 'NodeList' 컴포넌트에 'context="main"' prop을 전달하여,
 * 메인 캔버스용 노드 리스트임을 명시합니다.
 */
import React, { useState } from 'react';
import { NodeList } from './NodeList';
import { formatCode, highlightCode } from '../utils/codeFormatter';

// --- Props 정의 (변경 없음) ---
interface BottomPanelProps {
  consoleOutput: string; 
  onRunCode: () => void;     
  onSaveCode: () => void;    
  onAddNode: (nodeType: string, data: object) => void;
}

export function BottomPanel({ consoleOutput, onRunCode, onSaveCode, onAddNode }: BottomPanelProps) {
  const [activeTab, setActiveTab] = useState('nodes');

  const tabButtonStyle = (tabName: string) => ({
    // ... (V17.5와 동일) ...
    flex: 1,
    padding: '10px',
    border: 'none',
    borderBottom: activeTab === tabName ? '3px solid #007AFF' : '3px solid transparent',
    background: activeTab === tabName ? '#f0f0f0' : '#fff',
    fontSize: '16px',
    fontWeight: 'bold' as 'bold',
    cursor: 'pointer',
  });

  // 'renderContent' 헬퍼 (V17.6과 동일 - 생략)
  const renderContent = () => {
    // ... (V17.6과 동일) ...
    const content = consoleOutput || '// "실행" 버튼을 눌러주세요.';
    if (content.startsWith('✅') || content.startsWith('🚨') || content.startsWith('컴파일') || content.startsWith('예측')) {
      return (
        <div style={{ 
          color: content.startsWith('🚨') || content.startsWith('예측') ? '#ff6b6b' : '#ffffff',
          fontWeight: 'bold',
          whiteSpace: 'pre-wrap',
        }}>
          {content}
        </div>
      );
    }
    const formatted = formatCode(content);
    const highlighted = highlightCode(formatted);
    return (
      <div 
        style={{ 
          fontFamily: 'Consolas, "Courier New", monospace', 
          lineHeight: '1.5',
          whiteSpace: 'pre-wrap'
        }}
        dangerouslySetInnerHTML={{ __html: highlighted }} 
      />
    );
  };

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
        {/* [수정 V18.0] 'context' prop 전달 */}
        {activeTab === 'nodes' && <NodeList onAddNode={onAddNode} context="main" />}
        
        {/* '출력 (콘솔)' 탭 (V17.5와 동일) */}
        {activeTab === 'output' && (
          <div style={{ padding: '10px' }}>
            <div style={{ 
              backgroundColor: '#1e1e1e', 
              color: '#d4d4d4',           
              padding: '15px', 
              borderRadius: '4px', 
              minHeight: '100px', 
              maxHeight: '150px', 
              overflowY: 'auto',
              fontSize: '14px',
              border: '1px solid #333',
              wordBreak: 'break-all',
            }}>
              {renderContent()}
            </div>
            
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