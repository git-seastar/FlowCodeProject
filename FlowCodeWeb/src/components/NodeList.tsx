/**
 * @file NodeList.tsx
 * @description (V15.2 - 카테고리) '노드 추가' 탭에 표시될 UI 컴포넌트입니다.
 * [수정] 사용자의 제안에 따라 노드를 기능별로 그룹화(카테고리)합니다.
 */
import React from 'react';

// onAddNode 함수가 (타입, data 객체)를 받도록 수정 (V5)
interface NodeListProps {
  onAddNode: (nodeType: string, data: object) => void;
}

// [추가] 카테고리 제목을 위한 스타일
const categoryTitleStyle: React.CSSProperties = {
  fontWeight: 'bold',
  fontSize: '14px',
  color: '#333',
  marginTop: '15px', // 첫 카테고리 외에는 위쪽 여백
  marginBottom: '5px',
  paddingBottom: '3px',
  borderBottom: '1px solid #ddd',
};

// [추가] 첫 번째 카테고리 제목을 위한 스타일 (위쪽 여백 없음)
const firstCategoryTitleStyle: React.CSSProperties = {
  ...categoryTitleStyle,
  marginTop: '5px',
};


export function NodeList({ onAddNode }: NodeListProps) {
  // (V5) 각 버튼이 클릭될 때, V5 컴파일러가 이해할 수 있는 data 객체를 생성합니다.
  // (이 함수들은 변경 없이 그대로 사용합니다)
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

  return (
    <div style={{ padding: '10px' }}>
      <p style={{ marginTop: 0, color: '#555' }}>추가할 노드를 탭하세요.</p>
      
      {/* [수정] 카테고리별로 노드를 그룹화합니다. */}

      {/* --- 1. 흐름 (Flow) --- */}
      <p style={firstCategoryTitleStyle}>흐름 (Flow)</p>
      <div style={nodeListStyle('gray')} onClick={addInputNode}>
        시작
      </div>

      {/* --- 2. 변수 / 연산 (Variables & Ops) --- */}
      <p style={categoryTitleStyle}>변수 / 연산 (Variables & Ops)</p>
      <div style={nodeListStyle('green')} onClick={addVariableNode}>
        변수 선언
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

// 공통 스타일 헬퍼 (변경 없음)
const nodeListStyle = (color: string): React.CSSProperties => {
  const colors = {
    gray: { bg: '#f4f4f4', border: '#ccc' },
    green: { bg: '#d1e7dd', border: '#a3cfbb' },
    orange: { bg: '#fff3cd', border: '#ffe69c' },
    blue: { bg: '#cff4fc', border: '#9eeaf9' },
    yellow: { bg: '#fcf8e3', border: '#faebcc' },
    // 'RepeatNode'를 위한 보라색 스타일 (변경 없음)
    purple: { bg: '#f3e5f5', border: '#e1bee7' },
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