/**
 * @file src/constants/nodeDefinitions.ts
 * @version V28.1-Context-Fix
 * @description [수정] FunctionReturnNode는 오직 함수 내부(functionDefineNode)에서만 보이도록 제한.
 */
export type NodeDefinition = { type: string; label: string; color: string; contexts: string[]; defaultData: object; };
export interface NodeCategory { title: string; items: NodeDefinition[]; }

export const NODE_CATEGORIES: NodeCategory[] = [
  // ... (흐름, 제어/반복, 변수/연산 카테고리는 동일 - 생략) ...
  {
    title: '흐름 (Flow)',
    items: [
      { type: 'input', label: '시작', color: 'gray', contexts: ['main'], defaultData: {} },
      { type: 'joinNode', label: '합류 (Join)', color: 'yellow', contexts: ['all'], defaultData: {} },
      { type: 'breakNode', label: '탈출 (Break)', color: 'purple', contexts: ['all'], defaultData: {} },
    ],
  },
  {
    title: '제어 / 반복',
    items: [
      { type: 'ifNode', label: 'If (조건문)', color: 'yellow', contexts: ['all'], defaultData: { condition: 'A > B', conditionLeft: 'A', conditionOp: '>', conditionRight: 'B' } },
      { type: 'whileNode', label: 'While (반복)', color: 'purple', contexts: ['all'], defaultData: { condition: 'A < B', conditionLeft: 'A', conditionOp: '<', conditionRight: 'B' } },
    ],
  },
  {
    title: '변수 / 연산',
    items: [
      { type: 'variableNode', label: '변수 선언', color: 'green', contexts: ['all'], defaultData: { varName: 'myVar', value: '10' } },
      { type: 'assignNode', label: '값 할당', color: 'lightgray', contexts: ['all'], defaultData: { varName: 'myVar', value: 'input_1' } },
      { type: 'operationNode', label: '연산', color: 'orange', contexts: ['all'], defaultData: { outputVar: 'result', expression: 'A + B', opLeft: 'A', op: '+', opRight: 'B' } },
    ],
  },
  {
    title: '함수',
    items: [
      // 함수 정의는 메인에서만 가능
      { type: 'functionDefineNode', label: '함수 정의', color: 'teal', contexts: ['main'], defaultData: { funcName: 'myFunc', params: 'n' } },
      // 함수 호출은 어디서나 가능
      { type: 'functionCallNode', label: '함수 호출', color: 'teal', contexts: ['all'], defaultData: { funcName: 'myFunc', args: 'input_1', outputVar: 'result' } },
      
      // [수정] 함수 반환은 오직 '함수 정의 내부'에서만 가능! ('all' -> 'functionDefineNode')
      { 
        type: 'functionReturnNode', 
        label: '반환 (Return)', 
        color: 'teal', 
        contexts: ['functionDefineNode'], // <--- 여기가 핵심 수정 사항
        defaultData: { expression: '' } 
      },
    ],
  },
  // ... (배열, 입출력 카테고리 동일 - 생략) ...
  {
    title: '배열',
    items: [
      { type: 'arrayCreateNode', label: '배열 생성', color: 'teal', contexts: ['all'], defaultData: { varName: 'myArr', value: '[]', inputCount: 3 } },
      { type: 'arrayGetNode', label: '배열 읽기', color: 'teal', contexts: ['all'], defaultData: { arrayVar: 'input_1', indexExpr: 'input_2', outputVar: 'item' } },
      { type: 'arrayModifyNode', label: '요소 수정', color: 'teal', contexts: ['all'], defaultData: { action: 'push', arrayVar: 'input_1', valueExpr: 'input_2' } },
    ],
  },
  {
    title: '입출력',
    items: [
      { type: 'printNode', label: '출력', color: 'blue', contexts: ['all'], defaultData: { expression: 'input_1' } },
    ],
  },
];