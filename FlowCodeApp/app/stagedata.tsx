export type StageInfo = {
  id: number;
  title: string;
  subtitle: string;
  concept: string; // 문제 설명
  steps: string[]; // 조건
  example: string; // 힌트 
 // excode: string;
 // [추가] 채점 데이터 (5회 분량)
  testCases: string[]; // 입력값이 필요 없으면 "-1"
  answers: string[];   // 기대하는 정답 문자열
};

export const STAGES: StageInfo[] = [
  {
    id: 1,
    title: "Stage 1 · Hello, FlowCode",
    subtitle: "출력",
    concept:
      '시작 노드와 출력 노드를 연결하여 실행했을 때 정확히 "FlowCode"를 출력하는 문제입니다.',
    steps: [
      "시작 노드 → 출력 노드를 연결하세요.",
      "출력은 한 줄만 나와야 합니다.",
      "문자열 오타 없이 정확히 출력해야 합니다.",
    ],
    example: 'print("FlowCode") 형태를 떠올려보세요.',
    testCases: ["-1", "-1", "-1", "-1", "-1"],
    answers: ["FlowCode", "FlowCode", "FlowCode", "FlowCode", "FlowCode"],
  },

  {
     id: 2,
    title: "Stage 2 · Square the Number",
    subtitle: "정수 제곱하기",
    concept:
      "하나의 정수를 입력받아 그 수의 제곱 값을 계산하고 출력하는 기본 연산 문제입니다.",
    steps: [
    "정수를 하나 입력받습니다.",
    "연산 노드를 사용해 입력값을 자기 자신과 곱합니다.",
    "계산된 제곱 값을 출력 노드에 연결하여 출력하세요.",
  ],
  example: "입력된 정수 n에 대해 n * n 연산 흐름을 구성해보세요.",
    testCases: ["2", "-3", "10", "1", "7"],
    answers: ["4", "9", "100", "1", "49"]
  },

  {
    id: 3,
    title: "Stage 3 · bring String to Life",
    subtitle: "문장 생동감 더하기",
    concept:
      "입력받은 문자열에 느낌표를 붙여 출력하는 문제입니다.",
    steps: [
      "문자열 변수를 준비합니다.",
      "느낌표를 붙여 새로운 문자열을 만드세요.",
      "출력 노드에서는 결합된 문자열 한 줄만 출력되도록 설정합니다.",
    ],
    example: "문자열을 + 연산으로 결합하는 방식을 떠올리면 도움이 됩니다.",
    testCases: ["React", "Native", "Flow", "Coding", "String"],
    answers: ["React!", "Native!", "Flow!", "Coding!", "String!"],
  },

  {
    id: 4,
    title: "Stage 4 · PASS/NON PASS",
    subtitle: "성적 판정",
    concept:
      "점수를 입력받아 PASS/NON PASS 여부를 판정해 출력하는 조건문 문제입니다.",
    steps: [
      "점수를 입력받아 변수에 저장합니다.",
      "60점 이상이면 PASS, 아니면 NON PASS를 출력합니다.",
    ],
    example: "조건문을 두 단계로 나누어 PASS 여부를 결정하는 흐름을 구성해보세요.",
    testCases: ["12", "63", "60", "91", "34"],
    answers: ["NON PASS", "PASS", "PASS", "PASS", "NON PASS"],
  },

  {
    id: 5,
    title: "Stage 5 · Sum of List",
    subtitle: "리스트 합",
    concept:
      "리스트 내부의 모든 요소를 반복문을 사용해 합산한 뒤, 최종 합계를 출력하는 문제입니다.",
    steps: [
      "정수 리스트를 변수로 준비하세요.",
      "누적용 total 변수를 0으로 초기화합니다.",
      "반복문으로 리스트 값을 하나씩 더해 total에 누적합니다.",
      "반복이 종료되면 total 값을 출력하세요.",
    ],
    example: "리스트의 값을 순서대로 순회하며 누적하는 패턴을 떠올려보세요.",
    testCases: ["-1", "-1", "-1", "-1", "-1"],
    answers: ["Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode"],
  },

  {
    id: 6,
    title: "Stage 6 · Repeat String",
    subtitle: "문자 반복",
    concept:
      "특정 문자열(당근)을 지정된 횟수만큼 반복하여 출력하는 문제입니다.",
    steps: [
      "반복 횟수를 입력받으세요.",
      "반복문을 이용해 결과 문자열을 만듭니다.",
      "최종 문자열만 출력되도록 흐름을 구성합니다.",
    ],
    example: '같은 문자열(당근)을 여러 번 이어 붙이는 구조를 구현해보세요.',
    testCases: ["1", "7", "4", "3", "9"],
    answers: ["당근", "당근당근당근당근당근당근당근", "당근당근당근당근", "당근당근당근", "당근당근당근당근당근당근당근당근당근"],
  },

  {
    id: 7,
    title: "Stage 7 · factorial",
    subtitle: "팩토리얼",
    concept:
      "반복문을 이용해 입력된 숫자의 팩토리얼 값을 출력하는 문제입니다.",
    steps: [
      "팩토리얼을 취할 값을 입력받아 정수로 변환시킵니다.",
      "각 단계의 값이 곱해지도록 반복문을 구성하세요.",
    ],
    example: "각 반복마다 곱할 값이 1씩 줄어들도록 구현해보세요.",
    testCases: ["1", "2", "4", "5", "7"],
    answers: ["1", "2", "24", "120", "5040"],
  },

  {
    id: 8,
    title: "Stage 8 · Repeat character",
    subtitle: "문자 반복",
    concept:
      "숫자(1~9)와 문자(a~z)가 연속으로 붙어있는 문자열을 입력받아, 해당 문자를 숫자만큼 반복하여 출력하는 문제입니다.",
    steps: [
      "원소 추출 노드를 활용해 입력된 문자열에서 숫자와 문자를 분리합니다.",
      "반복문을 사용해 문자를 숫자만큼 반복하여 새로운 문자열을 만듭니다.",
    ],
    example:
      "문자열은 숫자와 문자 한 쌍, 2칸으로만 이루어져 있음을 기억하세요.",
      testCases: ["2a", "7b", "4c", "1f", "5z"],
    answers: ["aa", "bbbbbbb", "cccc", "f", "zzzzz"],
  },

  {
    id: 9,
    title: "Stage 9 · Fibonacci Sequence",
    subtitle: "피보나치",
    concept:
      "피보나치 수열의 규칙을 이용해 원하는 위치의 값 또는 일정 개수의 수열을 만들어 출력하는 문제입니다.",
    steps: [
      "0과 1을 초기값으로 설정합니다.",
      "반복 또는 재귀를 활용해 다음 피보나치 수를 생성하세요.",
      "원하는 n번째 항 또는 수열을 출력합니다.",
    ],
    example:
      "이전 두 값을 더해 다음 값을 구하는 규칙을 흐름으로 구현해보세요.",
      testCases: ["-1", "-1", "-1", "-1", "-1"],
    answers: ["Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode"],
  },
];
