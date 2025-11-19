/**
 * @file NodeList.tsx
 * @description (V22.2 - Return 기본값 변경)
 * [수정] 'FunctionReturnNode'의 기본값을 'input_1'에서 ''(빈 문자열)로 변경합니다.
 * 이제 반환 노드는 기본적으로 'Void'(반환값 없음) 상태로 생성되며,
 * 데이터 연결 시에만 값을 반환합니다.
 */
import React from 'react';

interface NodeListProps {
  onAddNode: (nodeType: string, data: object) => void;
  context?: string; 
}

export function NodeList({ onAddNode, context = 'main' }: NodeListProps) {
  // (기존 함수들 - V21.5와 동일)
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
  const addFunctionDefineNode = () => onAddNode('functionDefineNode', { funcName: 'myFunc', params: 'n' });
  
  // (V21.5) 함수 호출 기본값
  const addFunctionCallNode = () => onAddNode('functionCallNode', { funcName: 'myFunc', args: 'input_1', outputVar: 'result' });
  const addFunctionStartNode = () => onAddNode('functionStart', { params: '' });

  // [수정 V22.2] 기본값을 빈 문자열('')로 변경 -> Void 상태
  const addFunctionReturnNode = () => {
    onAddNode('functionReturnNode', { expression: '' });
  };

  return (
    <div style={{ padding: '10px' }}>
      <p style={{ marginTop: 0, color: '#555' }}>추가할 노드를 탭하세요.</p>
      
      {/* 1. 흐름 */}
      {context === 'main' && (
        <>
          <p style={firstCategoryTitleStyle}>흐름 (Flow)</p>
          <div style={nodeListStyle('gray')} onClick={addInputNode}>시작</div>
        </>
      )}
      {context === 'repeatNode' && (
        <>
          <p style={firstCategoryTitleStyle}>반복문 흐름</p>
          <div style={nodeListStyle('purple')} onClick={addBodyInputNode}>Body 시작</div>
        </>
      )}
      {context === 'ifNode' && (
        <>
          <p style={firstCategoryTitleStyle}>조건문 흐름</p>
          <div style={nodeListStyle('yellow')} onClick={addTrueInputNode}>True 시작</div>
          <div style={nodeListStyle('yellow')} onClick={addFalseInputNode}>False 시작</div>
        </>
      )}
      {context === 'functionDefineNode' && (
        <>
          <p style={firstCategoryTitleStyle}>함수 흐름</p>
          <div style={nodeListStyle('teal')} onClick={addFunctionStartNode}>함수 시작</div>
          {/* (V22.0) 반환 버튼 */}
          <div style={nodeListStyle('teal')} onClick={addFunctionReturnNode}>반환 (Return)</div>
        </>
      )}

      {/* 함수 */}
      <p style={categoryTitleStyle}>함수 (Function)</p>
      {context === 'main' && (
        <div style={nodeListStyle('teal')} onClick={addFunctionDefineNode}>함수 정의 (Define)</div>
      )}
      <div style={nodeListStyle('teal')} onClick={addFunctionCallNode}>함수 호출 (Call)</div>

      {/* 2. 변수 / 연산 */}
      <p style={categoryTitleStyle}>변수 / 연산</p>
      <div style={nodeListStyle('green')} onClick={addVariableNode}>변수 선언</div>
      <div style={nodeListStyle('lightgray')} onClick={addAssignNode}>값 할당</div>
      <div style={nodeListStyle('orange')} onClick={addOperationNode}>연산</div>
      
      {/* 3. 제어 / 반복 */}
      <p style={categoryTitleStyle}>제어 / 반복</p>
      <div style={nodeListStyle('yellow')} onClick={addIfNode}>If (조건문)</div>
      <div style={nodeListStyle('purple')} onClick={addRepeatNode}>반복 (Loop)</div>

      {/* 4. 배열 */}
      <p style={categoryTitleStyle}>배열</p>
      <div style={nodeListStyle('teal')} onClick={addArrayCreateNode}>배열 생성</div>
      <div style={nodeListStyle('teal')} onClick={addArrayPushNode}>요소 추가</div>
      <div style={nodeListStyle('darkblue')} onClick={addArraySetNode}>요소 변경</div>

      {/* 5. 입출력 */}
      <p style={categoryTitleStyle}>입출력</p>
      <div style={nodeListStyle('blue')} onClick={addPrintNode}>출력</div>
    </div>
  );
}

// 스타일 (V17.1과 동일 - 생략)
const categoryTitleStyle: React.CSSProperties = { fontWeight: 'bold', fontSize: '14px', color: '#333', marginTop: '15px', marginBottom: '5px', paddingBottom: '3px', borderBottom: '1px solid #ddd' };
const firstCategoryTitleStyle: React.CSSProperties = { ...categoryTitleStyle, marginTop: '5px' };
const nodeListStyle = (color: string): React.CSSProperties => {
  const colors = { gray: { bg: '#f4f4f4', border: '#ccc' }, green: { bg: '#d1e7dd', border: '#a3cfbb' }, lightgray: { bg: '#f5f5f5', border: '#e0e0e0' }, orange: { bg: '#fff3cd', border: '#ffe69c' }, blue: { bg: '#cff4fc', border: '#9eeaf9' }, yellow: { bg: '#fcf8e3', border: '#faebcc' }, purple: { bg: '#f3e5f5', border: '#e1bee7' }, teal: { bg: '#d4eaf7', border: '#b0cde0' }, darkblue: { bg: '#d1c4e9', border: '#b39ddb' } };
  const style = colors[color] || colors.gray;
  return { padding: '10px', background: style.bg, border: `1px solid ${style.border}`, borderRadius: 5, marginBottom: 10, cursor: 'pointer' };
};