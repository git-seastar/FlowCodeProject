/**
 * @file NodeList.tsx
 * @description (V6) '노드 추가' 탭에 표시될 UI 컴포넌트입니다.
 * (V5.6 로직과 동일하나, V6 BottomPanel에 포함되기 위해 필요합니다.)
 */
import React from 'react';

// onAddNode 함수가 (타입, data 객체)를 받도록 수정 (V5)
interface NodeListProps {
  onAddNode: (nodeType: string, data: object) => void;
}

export function NodeList({ onAddNode }: NodeListProps) {
  // (V5) 각 버튼이 클릭될 때, V5 컴파일러가 이해할 수 있는 data 객체를 생성합니다.
  const addInputNode = () => {
    onAddNode('input', {});
  };
  const addVariableNode = () => {
    onAddNode('variableNode', { varName: 'myVar', value: '"Hello"' });
  };
  const addOperationNode = () => {
    onAddNode('operationNode', { outputVar: 'result', expression: 'input_1 + 10' });
  };
  const addPrintNode = () => {
    onAddNode('printNode', { expression: 'input_1' });
  };
  const addIfNode = () => {
    onAddNode('ifNode', { condition: 'input_1 > 10' });
  };

  return (
    <div style={{ padding: '10px' }}>
      <p style={{ marginTop: 0, color: '#555' }}>추가할 노드를 탭하세요.</p>
      
      {/* 시작 노드 */}
      <div style={nodeListStyle('gray')} onClick={addInputNode}>
        시작
      </div>
      {/* 변수 선언 */}
      <div style={nodeListStyle('green')} onClick={addVariableNode}>
        변수 선언
      </div>
      {/* 연산 */}
      <div style={nodeListStyle('orange')} onClick={addOperationNode}>
        연산
      </div>
      {/* 출력 */}
      <div style={nodeListStyle('blue')} onClick={addPrintNode}>
        출력
      </div>
      {/* If 노드 */}
      <div style={nodeListStyle('yellow')} onClick={addIfNode}>
        If (조건문)
      </div>
    </div>
  );
}

// 공통 스타일 헬퍼
const nodeListStyle = (color: string): React.CSSProperties => {
  const colors = {
    gray: { bg: '#f4f4f4', border: '#ccc' },
    green: { bg: '#d1e7dd', border: '#a3cfbb' },
    orange: { bg: '#fff3cd', border: '#ffe69c' },
    blue: { bg: '#cff4fc', border: '#9eeaf9' },
    yellow: { bg: '#fcf8e3', border: '#faebcc' },
  };
  const style = colors[color] || colors.gray;
  return {
    padding: '10px',
    background: style.bg,
    border: `1px solid ${style.border}`,
    borderRadius: 5,
    marginBottom: 10,
    cursor: 'pointer'
  };
};