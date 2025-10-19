/**
 * @file NodeList.tsx
 * @description '노드 추가' 탭에 표시될 UI 컴포넌트입니다.
 */
import React from 'react';

interface NodeListProps {
  onAddNode: (nodeType: string, label: string) => void;
}

export function NodeList({ onAddNode }: NodeListProps) {
  return (
    <div style={{ padding: '10px' }}>
      <p style={{ marginTop: 0, color: '#555' }}>추가할 노드를 탭하세요.</p>
      
      {/* '변수 선언' 노드 추가 버튼 */}
      <div 
        style={{ padding: '10px', background: '#d1e7dd', border: '1px solid #a3cfbb', borderRadius: 5, marginBottom: 10, cursor: 'pointer' }}
        onClick={() => onAddNode('variableNode', 'myVar = "Hello World"')}
      >
        변수 선언
      </div>

      {/* (수정) '연산' 노드 추가 버튼 */}
      <div 
        style={{ padding: '10px', background: '#fff3cd', border: '1px solid #ffe69c', borderRadius: 5, marginBottom: 10, cursor: 'pointer' }}
        onClick={() => onAddNode('operationNode', 'result = 10 + 5')}
      >
        연산
      </div>
      
      {/* '출력' 노드 추가 버튼 */}
      <div
        style={{ padding: '10px', background: '#cff4fc', border: '1px solid #9eeaf9', borderRadius: 5, cursor: 'pointer' }}
        onClick={() => onAddNode('printNode', 'print(result)')}
      >
        출력
      </div>
    </div>
  );
}
