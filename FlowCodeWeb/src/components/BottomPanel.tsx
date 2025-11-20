/**
 * @file src/components/BottomPanel.tsx
 * @description (V25.4 - 탭 제어 및 출력 개선)
 * [수정] 'activeTab' 상태를 props로 받아, 부모가 탭을 제어할 수 있게 합니다.
 * [수정] 실행 결과 출력 시 'JSON.stringify'를 사용하여 배열이 더 잘 보이게 합니다.
 */
import React from 'react'; // useState 제거
import { NodeList } from './NodeList';
import { formatCode, highlightCode, addLineNumbers } from '../utils/codeFormatter';

interface BottomPanelProps {
  consoleOutput: string; 
  onRunCode: () => void;     
  onSaveCode: () => void;    
  onAddNode: (nodeType: string, data: object) => void;
  // [추가 V25.4] 탭 제어권 부모로 이동
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function BottomPanel({ 
  consoleOutput, onRunCode, onSaveCode, onAddNode, 
  activeTab, setActiveTab 
}: BottomPanelProps) {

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

  const renderContent = () => {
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
    const withLineNumbers = addLineNumbers(highlighted);

    return (
      <div 
        style={{ fontFamily: 'Consolas, "Courier New", monospace', lineHeight: '1.5' }}
        dangerouslySetInnerHTML={{ __html: withLineNumbers }} 
      />
    );
  };

  return (
    <div style={{ height: '250px', borderTop: '1px solid #ccc', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', borderBottom: '1px solid #ccc' }}>
        <button style={tabButtonStyle('nodes')} onClick={() => setActiveTab('nodes')}>
          노드 추가
        </button>
        <button style={tabButtonStyle('output')} onClick={() => setActiveTab('output')}>
          출력 (콘솔)
        </button>
      </div>
      
      <div style={{ flex: 1, overflowY: 'auto', background: '#f0f0f0' }}>
        {activeTab === 'nodes' && <NodeList onAddNode={onAddNode} context="main" />}
        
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
                style={{ flex: 1, padding: '10px', fontSize: '16px', background: '#6c757d', color: 'white', border: 'none', borderRadius: '4px' }}>
                💾 저장
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}