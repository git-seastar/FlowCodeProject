/**
 * @file NodeList.tsx
 * @description (V17.1 - 배열 생성 분리)
 * [수정] 'VariableNode'의 기본값을 '10'으로 변경.
 * [추가] '배열 (Array)' 카테고리에 'ArrayCreateNode' 버튼을 신설.
 */
import React from 'react';

// onAddNode 함수 (변경 없음)
interface NodeListProps {
  onAddNode: (nodeType: string, data: object) => void;
}

// 카테고리 제목 스타일 (변경 없음)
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
  // (함수 선언부)
  const addInputNode = () => {
    onAddNode('input', {});
  };
  const addVariableNode = () => {
    // [수정 V17.1] 기본값을 '단일 값'으로 변경
    onAddNode('variableNode', { varName: 'myVar', value: '10' });
  };
  const addAssignNode = () => {
    onAddNode('assignNode', { varName: 'myVar', value: 'myVar + 1' });
  };
  const addOperationNode = () => {
    onAddNode('operationNode', { outputVar: 'result', expression: 'input_1.length' });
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

  // [추가 V17.1] 배열 생성 노드 함수
  const addArrayCreateNode = () => {
    onAddNode('arrayCreateNode', { 
      varName: 'myArr', 
      value: '[]' 
    });
  };
  // (V17.0 함수)
  const addArrayPushNode = () => {
    onAddNode('arrayPushNode', { 
      arrayVar: 'input_1', 
      valueExpr: 'input_2' 
    });
  };
  const addArraySetNode = () => {
    onAddNode('arraySetNode', { 
      arrayVar: 'input_1', 
      indexExpr: 'input_2', 
      valueExpr: 'input_3' 
    });
  };


  return (
    <div style={{ padding: '10px' }}>
      <p style={{ marginTop: 0, color: '#555' }}>추가할 노드를 탭하세요.</p>
      
      {/* 1. 흐름 (Flow) */}
      <p style={firstCategoryTitleStyle}>흐름 (Flow)</p>
      <div style={nodeListStyle('gray')} onClick={addInputNode}>
        시작
      </div>

      {/* 2. 변수 / 연산 (Variables & Ops) */}
      <p style={categoryTitleStyle}>변수 / 연산 (Variables & Ops)</p>
      <div style={nodeListStyle('green')} onClick={addVariableNode}>
        변수 선언 (let)
      </div>
      <div style={nodeListStyle('lightgray')} onClick={addAssignNode}>
        값 할당 (=)
      </div>
      <div style={nodeListStyle('orange')} onClick={addOperationNode}>
        연산 (Operation)
      </div>
      
      {/* 3. 제어 / 반복 (Control & Loops) */}
      <p style={categoryTitleStyle}>제어 / 반복 (Control & Loops)</p>
      <div style={nodeListStyle('yellow')} onClick={addIfNode}>
        If (조건문)
      </div>
      <div style={nodeListStyle('purple')} onClick={addRepeatNode}>
        반복 (Loop)
      </div>

      {/* 4. 배열 (Array) */}
      <p style={categoryTitleStyle}>배열 (Array)</p>
      {/* [추가 V17.1] 배열 생성 버튼 */}
      <div style={nodeListStyle('teal')} onClick={addArrayCreateNode}>
        배열 생성 (let)
      </div>
      <div style={nodeListStyle('teal')} onClick={addArrayPushNode}>
        배열: 요소 추가 (Push)
      </div>
      <div style={nodeListStyle('darkblue')} onClick={addArraySetNode}>
        배열: 요소 변경 (Set)
      </div>

      {/* 5. 입출력 (Input/Output) */}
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
    lightgray: { bg: '#f5f5f5', border: '#e0e0e0' },
    orange: { bg: '#fff3cd', border: '#ffe69c' },
    blue: { bg: '#cff4fc', border: '#9eeaf9' },
    yellow: { bg: '#fcf8e3', border: '#faebcc' },
    purple: { bg: '#f3e5f5', border: '#e1bee7' },
    teal: { bg: '#d4eaf7', border: '#b0cde0' },
    darkblue: { bg: '#d1c4e9', border: '#b39ddb' },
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