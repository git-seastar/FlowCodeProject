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
      '시작 노드와 출력 노드를 연결하여 실행했을 때 정확히 "Hello, FlowCode"를 출력하는 문제입니다.',
    steps: [
      "시작 노드 → 출력 노드를 연결하세요.",
      "출력은 한 줄만 나와야 합니다.",
      "문자열 오타 없이 정확히 출력해야 합니다.",
    ],
    example: 'print("Hello, FlowCode") 형태를 떠올려보세요.',
    testCases: ["-1", "-1", "-1", "-1", "-1"],
    answers: ["Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode"],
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
    testCases: ["-1", "-1", "-1", "-1", "-1"],
    answers: ["Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode"],
  },

  {
    id: 3,
    title: "Stage 3 · Merge Strings",
    subtitle: "문자열 병합",
    concept:
      "두 문자열을 이어 붙여 하나의 문자열로 만들고 출력하는 문제입니다.",
    steps: [
      "두 개의 문자열 변수를 준비합니다.",
      "연산 노드에서 문자열 결합 흐름을 구성하세요.",
      "출력 노드에서는 결합된 문자열 한 줄만 출력되도록 설정합니다.",
    ],
    example: "문자열을 + 연산으로 결합하는 방식을 떠올리면 도움이 됩니다.",
    testCases: ["-1", "-1", "-1", "-1", "-1"],
    answers: ["Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode"],
  },

  {
    id: 4,
    title: "Stage 4 · Score & Grade",
    subtitle: "성적 판정",
    concept:
      "점수를 입력받아 PASS/NON PASS 여부와 A~F 등급을 판정해 출력하는 조건문 문제입니다.",
    steps: [
      "점수를 입력받아 변수에 저장합니다.",
      "60점 이상이면 PASS, 아니면 NON PASS를 출력합니다.",
      "점수 구간별로 알맞은 등급(Grade)을 출력하는 흐름을 구성합니다.",
      "PASS 여부와 Grade는 각각 별도로 출력됩니다.",
    ],
    example: "조건문을 두 단계로 나누어 PASS 여부와 Grade를 결정하는 흐름을 구성해보세요.",
    testCases: ["-1", "-1", "-1", "-1", "-1"],
    answers: ["Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode"],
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
      "특정 문자열을 지정된 횟수만큼 반복하여 출력하는 문제입니다.",
    steps: [
      "문자열 변수와 반복 횟수를 준비하세요.",
      "반복문 또는 문자열 반복 기능을 이용해 결과 문자열을 만듭니다.",
      "최종 문자열만 출력되도록 흐름을 구성합니다.",
    ],
    example: '같은 문자열을 여러 번 이어 붙이는 구조를 구현해보세요.',
    testCases: ["-1", "-1", "-1", "-1", "-1"],
    answers: ["Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode"],
  },

  {
    id: 7,
    title: "Stage 7 · Star Pyramid",
    subtitle: "별 피라미드",
    concept:
      "중첩 반복문을 사용해 별(*) 문자를 이용해 피라미드 형태를 출력하는 문제입니다.",
    steps: [
      "피라미드 높이 N을 변수로 준비합니다.",
      "각 줄마다 공백 수와 별 개수를 계산하는 흐름을 만듭니다.",
      "줄 단위로 출력되도록 반복문을 구성하세요.",
    ],
    example: "각 줄마다 '공백 + 별' 조합으로 한 줄의 문자열을 만들면 됩니다.",
    testCases: ["-1", "-1", "-1", "-1", "-1"],
    answers: ["Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode"],
  },

  {
    id: 8,
    title: "Stage 8 · Fibonacci Sequence",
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

  {
    id: 9,
    title: "Stage 9 · Recursive Function",
    subtitle: "재귀 함수",
    concept:
      "재귀 호출을 이용해 문제를 해결하는 스테이지입니다. 종료 조건과 반복 호출 흐름을 함께 구성해야 합니다.",
    steps: [
      "자기 자신을 다시 호출하는 함수 흐름을 만듭니다.",
      "무한 재귀가 발생하지 않도록 종료 조건(Base Case)을 반드시 설정하세요.",
      "재귀 호출을 통해 원하는 값을 계산하거나 출력하세요.",
    ],
    example:
      "함수가 자신을 호출하면서 값 또는 카운터를 감소시키는 구조를 떠올려보세요.",
      testCases: ["-1", "-1", "-1", "-1", "-1"],
    answers: ["Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode"],
  },
];
