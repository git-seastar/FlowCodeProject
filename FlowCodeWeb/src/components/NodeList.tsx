/**
 * @file NodeList.tsx
 * @description (V15.6) '노드 추가' 탭
 * [수정] 'AssignNode' (값 할당) 버튼을 '변수 / 연산' 카테고리에 추가합니다.
 */
import React from 'react';

// onAddNode 함수가 (타입, data 객체)를 받도록 수정 (V5)
interface NodeListProps {
  onAddNode: (nodeType: string, data: object) => void;
}

// [추가] 카테고리 제목을 위한 스타일 (변경 없음)
const categoryTitleStyle: React.CSSProperties = {
  fontWeight: 'bold',
  fontSize: '14px',
  color: '#333',
  marginTop: '15px', 
  marginBottom: '5px',
  paddingBottom: '3px',
  borderBottom: '1px solid #ddd',
};
const firstCategoryTitleStyle: React.CSSProperties = {
  ...categoryTitleStyle,
  marginTop: '5px',
};


export function NodeList({ onAddNode }: NodeListProps) {
  // (함수 선언부 - 변경 없음)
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
  const addRepeatNode = () => {
    onAddNode('repeatNode', { iterations: '10' });
  };

  // [추가 V15.6] 'AssignNode' (값 할당)를 추가하는 함수
  const addAssignNode = () => {
    onAddNode('assignNode', { varName: 'myVar', value: 'myVar + 1' });
  };


  return (
    <div style={{ padding: '10px' }}>
      <p style={{ marginTop: 0, color: '#555' }}>추가할 노드를 탭하세요.</p>
      
      {/* --- 1. 흐름 (Flow) --- */}
      <p style={firstCategoryTitleStyle}>흐름 (Flow)</p>
      <div style={nodeListStyle('gray')} onClick={addInputNode}>
        시작
      </div>

      {/* --- 2. 변수 / 연산 (Variables & Ops) --- */}
      <p style={categoryTitleStyle}>변수 / 연산 (Variables & Ops)</p>
      <div style={nodeListStyle('green')} onClick={addVariableNode}>
        변수 선언 (let)
      </div>
      {/* [추가 V15.6] 값 할당 버튼 */}
      <div style={nodeListStyle('lightgray')} onClick={addAssignNode}>
        값 할당 (=)
      </div>
      <div style={nodeListStyle('orange')} onClick={addOperationNode}>
        연산
      </div>
      
      {/* --- 3. 제어 / 반복 (Control & Loops) --- */}
      <p style={categoryTitleStyle}>제어 / 반복 (Control & Loops)</p>
      <div style={nodeListStyle('yellow')} onClick={addIfNode}>
        If (조건문)
      </div>
      <div style={nodeListStyle('purple')} onClick={addRepeatNode}>
        반복 (Loop)
      </div>

      {/* --- 4. 입출력 (Input/Output) --- */}
      <p style={categoryTitleStyle}>입출력 (Input/Output)</p>
      <div style={nodeListStyle('blue')} onClick={addPrintNode}>
        출력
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
    purple: { bg: '#f3e5f5', border: '#e1bee7' },
    // [추가 V1S.6] 'AssignNode'를 위한 회색 스타일
    lightgray: { bg: '#f5f5f5', border: '#e0e0e0' },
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