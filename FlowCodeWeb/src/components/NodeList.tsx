/**
 * @file NodeList.tsx
 * @description (V19.4 - 중첩 허용)
 * [수정] '제어 / 반복' 카테고리(If, Repeat)가 서브-캔버스('repeatNode', 'ifNode')
 * 내부에서도 표시되도록 렌더링 조건을 수정합니다.
 * 이제 반복문 안에서 조건문을, 조건문 안에서 반복문을 추가할 수 있습니다.
 */
import React from 'react';

interface NodeListProps {
  onAddNode: (nodeType: string, data: object) => void;
  context?: string; 
}

export function NodeList({ onAddNode, context = 'main' }: NodeListProps) {
  // (함수 선언부 - V19.2와 동일)
  const addInputNode = () => onAddNode('input', {});
  const addBodyInputNode = () => onAddNode('bodyInput', {});
  const addTrueInputNode = () => onAddNode('trueInput', {});
  const addFalseInputNode = () => onAddNode('falseInput', {});

  const addVariableNode = () => onAddNode('variableNode', { varName: 'myVar', value: '10' }); 
  const addAssignNode = () => onAddNode('assignNode', { varName: 'myVar', value: 'input_1' }); 
  const addOperationNode = () => onAddNode('operationNode', { outputVar: 'result', expression: 'input_1 + 10' }); 
  const addPrintNode = () => onAddNode('printNode', { expression: 'input_1' }); 
  const addIfNode = () => onAddNode('ifNode', { condition: 'input_1 > 10' }); 
  const addRepeatNode = () => onAddNode('repeatNode', { iterations: '10' });
  const addArrayCreateNode = () => onAddNode('arrayCreateNode', { varName: 'myArr', value: '[]' });
  const addArrayPushNode = () => onAddNode('arrayPushNode', { arrayVar: 'input_1', valueExpr: 'input_2' });
  const addArraySetNode = () => onAddNode('arraySetNode', { arrayVar: 'input_1', indexExpr: 'input_2', valueExpr: 'input_3' });

  return (
    <div style={{ padding: '10px' }}>
      <p style={{ marginTop: 0, color: '#555' }}>추가할 노드를 탭하세요.</p>
      
      {/* 1. 흐름 (Flow) - 시작점은 컨텍스트별로 다름 */}
      {context === 'main' && (
        <>
          <p style={firstCategoryTitleStyle}>흐름 (Flow)</p>
          <div style={nodeListStyle('gray')} onClick={addInputNode}>시작</div>
        </>
      )}
      {context === 'repeatNode' && (
        <>
          <p style={firstCategoryTitleStyle}>반복문 흐름 (Loop Flow)</p>
          <div style={nodeListStyle('purple')} onClick={addBodyInputNode}>Body 시작</div>
        </>
      )}
      {context === 'ifNode' && (
        <>
          <p style={firstCategoryTitleStyle}>조건문 흐름 (Branch Flow)</p>
          <div style={nodeListStyle('yellow')} onClick={addTrueInputNode}>True (참) 시작</div>
          <div style={nodeListStyle('yellow')} onClick={addFalseInputNode}>False (거짓) 시작</div>
        </>
      )}

      {/* 2. 변수 / 연산 */}
      <p style={context === 'main' ? categoryTitleStyle : firstCategoryTitleStyle}>
        변수 / 연산 (Variables & Ops)
      </p>
      <div style={nodeListStyle('green')} onClick={addVariableNode}>변수 선언 (let)</div>
      <div style={nodeListStyle('lightgray')} onClick={addAssignNode}>값 할당 (=)</div>
      <div style={nodeListStyle('orange')} onClick={addOperationNode}>연산 (Operation)</div>
      
      {/* 3. 제어 / 반복 (Control & Loops) */}
      {/* [수정 V19.4] 모든 컨텍스트에서 표시 (중첩 허용) */}
      <p style={categoryTitleStyle}>제어 / 반복 (Control & Loops)</p>
      <div style={nodeListStyle('yellow')} onClick={addIfNode}>If (조건문)</div>
      <div style={nodeListStyle('purple')} onClick={addRepeatNode}>반복 (Loop)</div>

      {/* 4. 배열 */}
      <p style={categoryTitleStyle}>배열 (Array)</p>
      <div style={nodeListStyle('teal')} onClick={addArrayCreateNode}>배열 생성 (let)</div>
      <div style={nodeListStyle('teal')} onClick={addArrayPushNode}>배열: 요소 추가 (Push)</div>
      <div style={nodeListStyle('darkblue')} onClick={addArraySetNode}>배열: 요소 변경 (Set)</div>

      {/* 5. 입출력 */}
      <p style={categoryTitleStyle}>입출력 (Input/Output)</p>
      <div style={nodeListStyle('blue')} onClick={addPrintNode}>출력</div>
    </div>
  );
}

// 스타일 (V17.1과 동일)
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