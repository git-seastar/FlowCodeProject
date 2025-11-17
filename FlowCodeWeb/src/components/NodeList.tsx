/**
 * @file NodeList.tsx
 * @description (V18.0-Step8 - 서브-캔버스)
 * [수정] 'context' prop을 'string'으로 변경 (예: "repeatNode", "ifNode")
 * [추가] 'BodyInputNode'를 import하고 'addBodyInputNode' 함수 추가.
 * [수정] 'context' 값에 따라 'InputNode', 'BodyInputNode' 등을 선택적으로 표시.
 */
import React from 'react';
// [추가 V18.0] 서브-그래프용 시작 노드 (향후 추가될 수 있음)
// import { BodyInputNode } from './BodyInputNode'; // (App.tsx에서 nodeTypes로 주입됨)

interface NodeListProps {
  onAddNode: (nodeType: string, data: object) => void;
  // [수정 V18.0] context 타입을 string으로 변경 (부모 노드 타입을 받음)
  context?: string; 
}

export function NodeList({ onAddNode, context = 'main' }: NodeListProps) {
  // (함수 선언부)
  const addInputNode = () => {
    onAddNode('input', {});
  };
  
  // [추가 V18.0] 'RepeatNode'의 서브-캔버스용 시작점
  const addBodyInputNode = () => {
    onAddNode('bodyInput', {});
  };

  // ... (다른 add...Node 함수들은 V17.1과 동일) ...
  const addVariableNode = () => {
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
  const addArrayCreateNode = () => {
    onAddNode('arrayCreateNode', { 
      varName: 'myArr', 
      value: '[]' 
    });
  };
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
      
      {/* [수정 V18.0] 'context' 값에 따라 다른 '시작' 노드를 표시 */}
      {context === 'main' && (
        <>
          <p style={firstCategoryTitleStyle}>흐름 (Flow)</p>
          <div style={nodeListStyle('gray')} onClick={addInputNode}>
            시작
          </div>
        </>
      )}
      
      {/* [추가 V18.0] 'RepeatNode' 서브-캔버스일 때 */}
      {context === 'repeatNode' && (
        <>
          <p style={firstCategoryTitleStyle}>반복문 흐름 (Loop Flow)</p>
          <div style={nodeListStyle('purple')} onClick={addBodyInputNode}>
            Body 시작
          </div>
        </>
      )}

      {/* [주석] V18.0-Step9: 'ifNode' 서브-캔버스일 때 (향후 구현)
      {context === 'ifNode' && (
        <>
          <p style={firstCategoryTitleStyle}>조건문 흐름 (Branch Flow)</p>
          <div style={nodeListStyle('yellow')}>True 시작</div>
          <div style={nodeListStyle('yellow')}>False 시작</div>
        </>
      )}
      */}

      {/* 2. 변수 / 연산 (Variables & Ops) */}
      <p style={context === 'main' ? categoryTitleStyle : firstCategoryTitleStyle}>
        변수 / 연산 (Variables & Ops)
      </p>
      <div style={nodeListStyle('green')} onClick={addVariableNode}>
        변수 선언 (let)
      </div>
      <div style={nodeListStyle('lightgray')} onClick={addAssignNode}>
        값 할당 (=)
      </div>
      <div style={nodeListStyle('orange')} onClick={addOperationNode}>
        연산 (Operation)
      </div>
      
      {/* [수정 V18.0] 'context'가 'main'일 때만 '제어/반복' 카테고리 표시 */}
      {context === 'main' && (
        <>
          <p style={categoryTitleStyle}>제어 / 반복 (Control & Loops)</p>
          <div style={nodeListStyle('yellow')} onClick={addIfNode}>
            If (조건문)
          </div>
          <div style={nodeListStyle('purple')} onClick={addRepeatNode}>
            반복 (Loop)
          </div>
        </>
      )}

      {/* 4. 배열 (Array) */}
      <p style={categoryTitleStyle}>배열 (Array)</p>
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

// ... (스타일 정의는 V17.1과 동일 - 생략) ...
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