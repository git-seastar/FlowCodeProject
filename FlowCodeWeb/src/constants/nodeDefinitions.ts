/**
 * @file src/constants/nodeDefinitions.ts
 * @description (V26.0-Cyclic) 아키텍처 변경에 따른 노드 정의 업데이트.
 * - [삭제] 서브-그래프 노드 (bodyInput, trueInput 등)
 * - [추가] 순환형 노드 (whileNode, joinNode, breakNode)
 */
export type NodeDefinition = {
  type: string;
  label: string;
  color: string;
  contexts: string[]; // V26.0에서는 주로 'all' 또는 'main' 사용
  defaultData: object;
};

export interface NodeCategory {
  title: string;
  items: NodeDefinition[];
}

export const NODE_CATEGORIES: NodeCategory[] = [
  {
    title: '흐름 (Flow)',
    items: [
      { type: 'input', label: '시작', color: 'gray', contexts: ['main'], defaultData: {} },
      { type: 'joinNode', label: '합류 (Join)', color: 'yellow', contexts: ['all'], defaultData: {} },
      { type: 'breakNode', label: '탈출 (Break)', color: 'purple', contexts: ['all'], defaultData: {} },
    ],
  },
  {
    title: '제어 / 반복 (Control & Loops)',
    items: [
      { type: 'ifNode', label: 'If (조건문)', color: 'yellow', contexts: ['all'], defaultData: { condition: 'input_1 > 10' } },
      { type: 'whileNode', label: 'While (반복)', color: 'purple', contexts: ['all'], defaultData: { condition: 'i < 10' } },
    ],
  },
  {
    title: '변수 / 연산',
    items: [
      { type: 'variableNode', label: '변수 선언', color: 'green', contexts: ['all'], defaultData: { varName: 'myVar', value: '10' } },
      { type: 'assignNode', label: '값 할당', color: 'lightgray', contexts: ['all'], defaultData: { varName: 'myVar', value: 'input_1' } },
      { type: 'operationNode', label: '연산', color: 'orange', contexts: ['all'], defaultData: { outputVar: 'result', expression: 'input_1 + 10' } },
    ],
  },
  {
    title: '함수 (Function)',
    items: [
      { type: 'functionDefineNode', label: '함수 정의', color: 'teal', contexts: ['main'], defaultData: { funcName: 'myFunc', params: 'n' } },
      { type: 'functionCallNode', label: '함수 호출', color: 'teal', contexts: ['all'], defaultData: { funcName: 'myFunc', args: 'input_1', outputVar: 'result' } },
      { type: 'functionReturnNode', label: '반환 (Return)', color: 'teal', contexts: ['all'], defaultData: { expression: '' } },
    ],
  },
  {
    title: '배열 (Array)',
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