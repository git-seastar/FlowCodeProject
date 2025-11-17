/**
 * @file BottomPanel.tsx
 * @description (V17.5 - 버그 수정)
 * [버그 수정] <pre> 태그 안에 <div>를 넣어 HTML이 깨지는 문제를 수정합니다.
 * 컨테이너를 <div>로 변경하고, 내부에서 코드 포매팅 시 올바른 태그를 사용합니다.
 */
import React, { useState } from 'react';
import { NodeList } from './NodeList';
import { formatCode, highlightCode } from '../utils/codeFormatter';

// --- Props 정의 ---
interface BottomPanelProps {
  consoleOutput: string; 
  onRunCode: () => void;     
  onSaveCode: () => void;    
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

  // [V17.3] 출력 내용 렌더링 헬퍼
  const renderContent = () => {
    const content = consoleOutput || '// "실행" 버튼을 눌러주세요.';
    
    // 1. 실행 결과나 오류 메시지인 경우 (그대로 텍스트 출력)
    if (content.startsWith('✅') || content.startsWith('🚨') || content.startsWith('컴파일') || content.startsWith('예측')) {
      return (
        <div style={{ 
          // [V17.4] 가시성 확보 (White/Red)
          color: content.startsWith('🚨') || content.startsWith('예측') ? '#ff6b6b' : '#ffffff',
          fontWeight: 'bold',
          whiteSpace: 'pre-wrap', // 줄바꿈 유지
        }}>
          {content}
        </div>
      );
    }

    // 2. 코드인 경우 (포매팅 및 하이라이팅 적용)
    const formatted = formatCode(content);
    const highlighted = highlightCode(formatted);

    // [수정 V17.5] 유효한 HTML 구조를 위해 div 사용 (부모가 div이므로 문제 없음)
    return (
      <div 
        style={{ 
          fontFamily: 'Consolas, "Courier New", monospace', 
          lineHeight: '1.5',
          whiteSpace: 'pre-wrap' // 코드 줄바꿈 유지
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
        {activeTab === 'nodes' && <NodeList onAddNode={onAddNode} />}
        
        {/* '출력 (콘솔)' 탭 */}
        {activeTab === 'output' && (
          <div style={{ padding: '10px' }}>
            {/* [수정 V17.5] 콘솔 출력 창 컨테이너를 <pre>에서 <div>로 변경 
              (내부에 또다른 div가 들어갈 수 있도록)
            */}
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
            
            {/* '실행' / '저장' 버튼 */}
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