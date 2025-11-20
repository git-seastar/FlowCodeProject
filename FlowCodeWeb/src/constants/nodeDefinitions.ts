/**
 * @file src/constants/nodeDefinitions.ts
 * @description (V24.2 - 설정 통합)
 * NodeList에서 사용할 모든 노드의 메타데이터를 정의합니다.
 * [수정] V24.0(배열), V21.5(함수), V22.2(Return)의 최신 기본값을 모두 반영했습니다.
 */

// [중요] 타입은 반드시 'import type'으로 가져와야 합니다 (verbatimModuleSyntax 에러 방지)
export type NodeDefinition = {
  type: string;
  label: string;
  color: string;
  contexts: string[]; // 'main', 'repeatNode', 'ifNode', 'functionDefineNode', 'all'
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
      { 
        type: 'input', label: '시작', color: 'gray', 
        contexts: ['main'], defaultData: {} 
      },
      { 
        type: 'bodyInput', label: 'Body 시작', color: 'purple', 
        contexts: ['repeatNode'], defaultData: {} 
      },
      { 
        type: 'trueInput', label: 'True (참) 시작', color: 'yellow', 
        contexts: ['ifNode'], defaultData: {} 
      },
      { 
        type: 'falseInput', label: 'False (거짓) 시작', color: 'yellow', 
        contexts: ['ifNode'], defaultData: {} 
      },
      { 
        type: 'functionStart', label: '함수 시작', color: 'teal', 
        contexts: ['functionDefineNode'], defaultData: { params: '' } 
      },
      { 
        type: 'functionReturnNode', label: '반환 (Return)', color: 'teal', 
        contexts: ['functionDefineNode'], defaultData: { expression: '' } // (V22.2 Void 기본값)
      },
    ],
  },
  {
    title: '함수 (Function)',
    items: [
      { 
        type: 'functionDefineNode', label: '함수 정의 (Define)', color: 'teal', 
        contexts: ['main'], 
        defaultData: { funcName: 'myFunc', params: 'n' } 
      },
      { 
        type: 'functionCallNode', label: '함수 호출 (Call)', color: 'teal', 
        contexts: ['all'], 
        defaultData: { funcName: 'myFunc', args: 'input_1', outputVar: 'result' } // (V21.5 input_1)
      },
    ],
  },
  {
    title: '변수 / 연산 (Variables & Ops)',
    items: [
      { 
        type: 'variableNode', label: '변수 선언 (let)', color: 'green', 
        contexts: ['all'], defaultData: { varName: 'myVar', value: '10' } 
      },
      { 
        type: 'assignNode', label: '값 할당 (=)', color: 'lightgray', 
        contexts: ['all'], defaultData: { varName: 'myVar', value: 'input_1' } // (V19.2 롤백)
      },
      { 
        type: 'operationNode', label: '연산 (Operation)', color: 'orange', 
        contexts: ['all'], defaultData: { outputVar: 'result', expression: 'input_1 + 10' } // (V19.2 롤백)
      },
    ],
  },
  {
    title: '제어 / 반복 (Control & Loops)',
    items: [
      { 
        type: 'ifNode', label: 'If (조건문)', color: 'yellow', 
        contexts: ['all'], defaultData: { condition: 'input_1 > 10' } 
      },
      { 
        type: 'repeatNode', label: '반복 (Loop)', color: 'purple', 
        contexts: ['all'], defaultData: { iterations: '10' } 
      },
    ],
  },
  {
    title: '배열 (Array)',
    items: [
      { 
        type: 'arrayCreateNode', label: '배열 생성 (Make)', color: 'teal', 
        contexts: ['all'], 
        defaultData: { varName: 'myArr', value: '[]', inputCount: 3 } // (V24.0 동적 핸들)
      },
      { 
        type: 'arrayGetNode', label: '배열 읽기 (Get)', color: 'teal', 
        contexts: ['all'], 
        defaultData: { arrayVar: 'input_1', indexExpr: 'input_2', outputVar: 'item' } // (V24.0 신규)
      },
      { 
        type: 'arrayPushNode', label: '요소 추가 (Push)', color: 'teal', 
        contexts: ['all'], 
        defaultData: { arrayVar: 'input_1', valueExpr: 'input_2' } 
      },
      { 
        type: 'arraySetNode', label: '요소 변경 (Set)', color: 'darkblue', 
        contexts: ['all'], 
        defaultData: { arrayVar: 'input_1', indexExpr: 'input_2', valueExpr: 'input_3' } 
      },
    ],
  },
  {
    title: '입출력 (Input/Output)',
    items: [
      { 
        type: 'printNode', label: '출력', color: 'blue', 
        contexts: ['all'], defaultData: { expression: 'input_1' } 
      },
    ],
  },
];