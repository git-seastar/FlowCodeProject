/**
 * @file NodeList.tsx
 * @description (V25.5 - 반환 노드 활성화)
 * [버그 수정] 'FunctionReturnNode'가 함수 정의 화면에서만 보이던 문제를 수정합니다.
 * [수정] 'Return' 버튼을 공통 '함수' 카테고리로 이동하고,
 * 서브-캔버스(If, Repeat 포함)라면 어디서든 사용할 수 있도록 'context !== "main"' 조건을 적용합니다.
 */
import React from 'react';
import type { NodeDefinition } from '../constants/nodeDefinitions';
import { NODE_CATEGORIES } from '../constants/nodeDefinitions';
import { categoryTitleStyle, firstCategoryTitleStyle, getNodeListButtonStyle } from '../styles/nodeListStyles';

interface NodeListProps {
  onAddNode: (nodeType: string, data: object) => void;
  context?: string; 
}

export function NodeList({ onAddNode, context = 'main' }: NodeListProps) {
  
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
  const addFunctionDefineNode = () => onAddNode('functionDefineNode', { funcName: 'myFunc', params: 'n' });
  const addFunctionCallNode = () => onAddNode('functionCallNode', { funcName: 'myFunc', args: 'input_1', outputVar: 'result' });
  const addFunctionStartNode = () => onAddNode('functionStart', { params: '' });
  const addFunctionReturnNode = () => onAddNode('functionReturnNode', { expression: '' });

  const addArrayCreateNode = () => onAddNode('arrayCreateNode', { varName: 'myArr', value: '[]', inputCount: 3 });
  const addArrayGetNode = () => onAddNode('arrayGetNode', { arrayVar: 'input_1', indexExpr: 'input_2', outputVar: 'item' });
  const addArrayModifyNode = () => onAddNode('arrayModifyNode', { action: 'push', arrayVar: 'input_1', valueExpr: 'input_2' });

  return (
    <div style={{ padding: '10px' }}>
      <p style={{ marginTop: 0, color: '#555' }}>추가할 노드를 탭하세요.</p>
      
      {/* 1. 흐름 (시작점) */}
      {context === 'main' && (<><p style={firstCategoryTitleStyle}>흐름 (Flow)</p><div style={getNodeListButtonStyle('gray')} onClick={addInputNode}>시작</div></>)}
      {context === 'repeatNode' && (<><p style={firstCategoryTitleStyle}>반복문 흐름</p><div style={getNodeListButtonStyle('purple')} onClick={addBodyInputNode}>Body 시작</div></>)}
      {context === 'ifNode' && (<><p style={firstCategoryTitleStyle}>조건문 흐름</p><div style={getNodeListButtonStyle('yellow')} onClick={addTrueInputNode}>True 시작</div><div style={getNodeListButtonStyle('yellow')} onClick={addFalseInputNode}>False 시작</div></>)}
      
      {/* [수정] 함수 흐름 전용 메뉴에서 'Return' 제거 (공통으로 이동) */}
      {context === 'functionDefineNode' && (
        <>
          <p style={firstCategoryTitleStyle}>함수 흐름</p>
          <div style={getNodeListButtonStyle('teal')} onClick={addFunctionStartNode}>함수 시작</div>
        </>
      )}

      {/* 2. 함수 (Function) */}
      <p style={categoryTitleStyle}>함수 (Function)</p>
      {context === 'main' && (<div style={getNodeListButtonStyle('teal')} onClick={addFunctionDefineNode}>함수 정의 (Define)</div>)}
      <div style={getNodeListButtonStyle('teal')} onClick={addFunctionCallNode}>함수 호출 (Call)</div>
      
      {/* [추가 V25.5] 서브-캔버스라면 어디서든 Return 사용 가능 */}
      {context !== 'main' && (
        <div style={getNodeListButtonStyle('teal')} onClick={addFunctionReturnNode}>반환 (Return)</div>
      )}

      {/* 3. 변수 / 연산 */}
      <p style={categoryTitleStyle}>변수 / 연산</p>
      <div style={getNodeListButtonStyle('green')} onClick={addVariableNode}>변수 선언</div>
      <div style={getNodeListButtonStyle('lightgray')} onClick={addAssignNode}>값 할당</div>
      <div style={getNodeListButtonStyle('orange')} onClick={addOperationNode}>연산</div>
      
      {/* 4. 제어 / 반복 */}
      <p style={categoryTitleStyle}>제어 / 반복</p>
      <div style={getNodeListButtonStyle('yellow')} onClick={addIfNode}>If (조건문)</div>
      <div style={getNodeListButtonStyle('purple')} onClick={addRepeatNode}>반복 (Loop)</div>

      {/* 5. 배열 */}
      <p style={categoryTitleStyle}>배열 (Array)</p>
      <div style={getNodeListButtonStyle('teal')} onClick={addArrayCreateNode}>배열 생성 (Make)</div>
      <div style={getNodeListButtonStyle('teal')} onClick={addArrayGetNode}>배열 읽기 (Get)</div>
      <div style={getNodeListButtonStyle('darkblue')} onClick={addArrayModifyNode}>배열 수정 (Modify)</div>

      {/* 6. 입출력 */}
      <p style={categoryTitleStyle}>입출력</p>
      <div style={getNodeListButtonStyle('blue')} onClick={addPrintNode}>출력</div>
    </div>
  );
}