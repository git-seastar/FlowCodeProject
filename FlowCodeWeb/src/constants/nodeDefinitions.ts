/**
 * @file src/constants/nodeDefinitions.ts
 * @role BottomPanel 내부에서 사용 가능한 노드 목록 정의
 * @contributors
 *  - 이정교 : 구조 구성 및 구현
 *  - 서명교 : 신규 노드에 대한 추가 적용
 */
export type NodeDefinition = { type: string; label: string; color: string; contexts: string[]; defaultData: object; };
export interface NodeCategory { title: string; items: NodeDefinition[]; }

export const NODE_CATEGORIES: NodeCategory[] = [
  {
    title: '흐름 (Flow)',
    items: [
      { type: 'startNode', label: '시작', color: 'gray', contexts: ['main'], defaultData: {} },
      { type: 'functionStart', label: '함수 시작', color: 'gray', contexts: ['functionDefineNode'], defaultData: { params: '' } },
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
      { type: 'parseIntNode', label: '정수 변환 (Parse Int)', color: 'orange', contexts: ['all'], defaultData: { outputVar: 'intVal', inputStr: '10' } },
    ],
  },
  {
    title: '함수',
    items: [
      { type: 'functionDefineNode', label: '함수 정의', color: 'teal', contexts: ['main'], defaultData: { funcName: 'myFunc', params: 'n' } },
      { type: 'functionCallNode', label: '함수 호출', color: 'teal', contexts: ['all'], defaultData: { funcName: 'myFunc', args: 'input_1', outputVar: 'result' } },
      { type: 'functionReturnNode', label: '반환 (Return)', color: 'teal', contexts: ['functionDefineNode'], defaultData: { expression: '' } },
    ],
  },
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
      { type: 'promptNode', label: '입력', color: 'blue', contexts: ['all'], defaultData: { varName: 'inputVal', message: '값을 입력하세요' } },
    ],
  },
];