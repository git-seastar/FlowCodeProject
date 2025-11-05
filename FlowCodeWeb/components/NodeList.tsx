/**
 * @file NodeList.tsx
 * @description (V4) '탭하여 추가' 시 label 대신
 * 시맨틱한 data 객체를 생성하여 전달합니다.
 */
import React from 'react';

// (V4) onAddNode 함수가 (타입, data 객체)를 받도록 수정
interface NodeListProps {
  onAddNode: (nodeType: string, data: object) => void;
}

export function NodeList({ onAddNode }: NodeListProps) {
  // (V4) 각 버튼이 클릭될 때, label 대신 data 객체를 생성합니다.
  const addVariableNode = () => {
    onAddNode('variableNode', { varName: 'myVar', value: '"Hello"' });
  };

  const addOperationNode = () => {
    onAddNode('operationNode', { outputVar: 'result', expression: 'input_1 + 10' });
  };
  
  const addPrintNode = () => {
    onAddNode('printNode', { expression: 'input_1' });
  };

  return (
    <div style={{ padding: '10px' }}>
      <p style={{ marginTop: 0, color: '#555' }}>추가할 노드를 탭하세요.</p>
      
      <div 
        style={{ padding: '10px', background: '#f4f4f4', border: '1px solid #ccc', borderRadius: 5, marginBottom: 10, cursor: 'pointer' }}
        onClick={() => onAddNode('input', {})}
      >
        시작
      </div>
      <div 
        style={{ padding: '10px', background: '#d1e7dd', border: '1px solid #a3cfbb', borderRadius: 5, marginBottom: 10, cursor: 'pointer' }}
        onClick={addVariableNode}
      >
        변수 선언
      </div>
      <div 
        style={{ padding: '10px', background: '#fff3cd', border: '1px solid #ffe69c', borderRadius: 5, marginBottom: 10, cursor: 'pointer' }}
        onClick={addOperationNode}
      >
        연산
      </div>
      <div
        style={{ padding: '10px', background: '#cff4fc', border: '1px solid #9eeaf9', borderRadius: 5, cursor: 'pointer' }}
        onClick={addPrintNode}
      >
        출력
      </div>
    </div>
  );
}

