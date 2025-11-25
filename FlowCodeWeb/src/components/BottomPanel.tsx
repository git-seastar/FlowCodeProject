/**
 * @file src/components/BottomPanel.tsx
 * @version V30.0-Final-Fix
 * @description [Fix] 'BottomPanelProps' 인터페이스 속성 누락 수정.
 * - consoleOutput, onRunCode 등 필수 Props 정의 복구.
 * - 입력 시스템(isWaitingInput) Props 포함.
 */
import React, { useState } from 'react';
import { NodeList } from './NodeList';
import { formatCode, highlightCode, addLineNumbers } from '../utils/codeFormatter';

// [수정] 생략되었던 모든 Props를 명시적으로 정의
interface BottomPanelProps {
  consoleOutput: string; 
  onRunCode: () => void;     
  onSaveCode: () => void;    
  onAddNode: (nodeType: string, data: object) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  
  // [V30.0 신규] 입력 대기 관련
  isWaitingInput?: boolean;
  inputMessage?: string;
  onUserInput?: (val: string) => void;
}

export function BottomPanel({ 
  consoleOutput, onRunCode, onSaveCode, onAddNode, 
  activeTab, setActiveTab,
  isWaitingInput, inputMessage, onUserInput 
}: BottomPanelProps) {

  const [inputValue, setInputValue] = useState('');

  const handleSend = () => {
    if (onUserInput) {
      onUserInput(inputValue);
      setInputValue('');
    }
  };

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
    
    if (content.startsWith('✅') || content.startsWith('🚨') || content.startsWith('컴파일') || content.startsWith('실행') || content.startsWith('Running')) {
      return (
        <div style={{ 
          color: content.startsWith('🚨') ? '#ff6b6b' : '#ffffff',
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
    <div style={{ height: '300px', borderTop: '1px solid #ccc', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', borderBottom: '1px solid #ccc' }}>
        <button style={tabButtonStyle('nodes')} onClick={() => setActiveTab('nodes')}>
          노드 추가
        </button>
        <button style={tabButtonStyle('output')} onClick={() => setActiveTab('output')}>
          출력 (콘솔)
        </button>
      </div>
      
      <div style={{ flex: 1, overflowY: 'auto', background: '#f0f0f0', display: 'flex', flexDirection: 'column' }}>
        {activeTab === 'nodes' && <NodeList onAddNode={onAddNode} context="main" />}
        
        {activeTab === 'output' && (
          <div style={{ padding: '10px', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div style={{ 
              backgroundColor: '#1e1e1e', 
              color: '#d4d4d4',           
              padding: '15px', 
              borderRadius: '4px', 
              flex: 1,
              minHeight: '100px',
              overflowY: 'auto',
              fontSize: '14px',
              border: '1px solid #333',
              wordBreak: 'break-all',
              whiteSpace: 'pre-wrap'
            }}>
              {renderContent()}
            </div>
            
            {/* 입력 대기 UI */}
            {isWaitingInput && (
              <div style={{ marginTop: '10px', padding: '10px', background: '#fff3cd', border: '1px solid #ffe69c', borderRadius: '4px', display: 'flex', gap: '10px', alignItems: 'center' }}>
                <span style={{ fontWeight: 'bold', color: '#856404' }}>입력 요청: {inputMessage}</span>
                <input 
                  value={inputValue} 
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  style={{ flex: 1, padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                  placeholder="값을 입력하고 엔터를 누르세요"
                  autoFocus
                />
                <button onClick={handleSend} style={{ padding: '8px 16px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>전송</button>
              </div>
            )}
            
            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button 
                onClick={onRunCode} 
                disabled={isWaitingInput}
                style={{ flex: 2, padding: '10px', fontSize: '16px', background: isWaitingInput ? '#ccc' : '#28a745', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
              >
                {isWaitingInput ? '입력 대기 중...' : '▶️ 실행 (Run)'}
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