// app/stagedata.tsx

export type StageInfo = {
  id: number;
  title: string;
  subtitle: string;
  concept: string; // 문제 설명
  steps: string[]; // 조건/힌트
  example: string; // 정답 코드 
  // [추가] 채점 데이터
  testCases: string[][]; // 입력값 세트 (여러 줄 입력 대비 2차원 배열)
  answers: string[];     // 예상 출력값
};

export const STAGES: StageInfo[] = [
  {
    id: 1,
    title: "Stage 1 · Hello, FlowCode",
    subtitle: '출력창에 정확히 "Hello, FlowCode" 를 출력하라.',
    concept:
      '시작 노드와 출력 노드를 연결하여 실행했을 때 "Hello, FlowCode" 한 줄만 나오게 만드는 문제입니다.',
    steps: [
      "시작 노드 → 출력 노드 방향으로만 연결해야 합니다.",
      '출력 노드에는 print("Hello, FlowCode") 가 정확히 들어가야 합니다.',
    ],
    example: 'print("Hello, FlowCode")',
    // 입력 없음, 결과만 비교
    testCases: [[], [], []], 
    answers: ["Hello, FlowCode", "Hello, FlowCode", "Hello, FlowCode"],
  },
  {
    id: 2,
    title: "Stage 2 · 두 수의 합",
    subtitle: "정수 a와 b의 합을 계산해 result만 출력하라.",
    concept:
      "변수 a, b를 선언하고, 두 값을 더한 후 result 변수에 저장하여 출력하는 문제입니다.",
    steps: [
      "변수 a, b에 정수를 할당합니다.",
      "a + b 를 result 변수에 저장하는 연산 노드를 구성합니다.",
      "출력 노드에는 result 한 줄만 출력되어야 합니다.",
    ],
    example: "a = 3\nb = 5\nresult = a + b\nprint(result)",
    // 입력값 2개씩 5세트
    testCases: [
      ["3", "5"], 
      ["10", "20"], 
      ["-5", "5"], 
      ["0", "0"], 
      ["100", "200"]
    ],
    answers: ["8", "30", "0", "0", "300"],
  },
  {
    id: 3,
    title: "Stage 3 · PASS / FAIL",
    subtitle: "score 값에 따라 PASS / FAIL 중 하나만 출력하라.",
    concept:
      "조건(score >= 60)에 따라 서로 다른 출력이 나오도록 True/False 포트를 사용해 흐름을 설계해야 합니다.",
    steps: [
      "score 변수를 선언하고 정수 값으로 초기화합니다.",
      "if(score >= 60) 조건 노드를 사용합니다.",
      "True 포트 → PASS 출력",
      "False 포트 → FAIL 출력",
      "실행 결과가 두 줄 이상이면 오답입니다.",
    ],
    example:
      "score = 75\nif score >= 60:\n    print('PASS')\nelse:\n    print('FAIL')",
    testCases: [
      ["70"], ["50"], ["60"], ["0"], ["100"]
    ],
    answers: ["PASS", "FAIL", "PASS", "FAIL", "PASS"],
  },
  // (나머지 스테이지도 필요에 따라 데이터 추가)
  {
    id: 4,
    title: "Stage 4 · 리스트의 합",
    subtitle: "리스트 [1, 2, 3, 4, 5] 의 합을 구해 출력하라.",
    concept: "리스트 선언 노드와 for 반복 노드를 사용해 누적(sum) 변수를 더해가는 흐름을 만들어야 합니다.",
    steps: ["반복 종료 후 sum을 출력하면 정답입니다."],
    example: "...",
    testCases: [[]],
    answers: ["15"],
  },
  {
    id: 5,
    title: "Stage 5 · 등급 함수",
    subtitle: "점수를 넣으면 A~F 를 반환하는 grade(score) 함수 완성",
    concept: "함수 정의 노드 + 조건 분기 노드를 사용해 점수에 따른 등급을 반환하는 함수 구조를 완성해야 합니다.",
    steps: ["어떤 score를 입력해도 정확한 등급이 출력되면 정답입니다."],
    example: "...",
    testCases: [["95"], ["85"], ["75"], ["65"], ["50"]],
    answers: ["A", "B", "C", "D", "F"],
  },
  { id: 6, title: "Stage 6", subtitle: "...", concept: "...", steps: [], example: "", testCases: [], answers: [] },
  { id: 7, title: "Stage 7", subtitle: "...", concept: "...", steps: [], example: "", testCases: [], answers: [] },
  { id: 8, title: "Stage 8", subtitle: "...", concept: "...", steps: [], example: "", testCases: [], answers: [] },
  { id: 9, title: "Stage 9", subtitle: "...", concept: "...", steps: [], example: "", testCases: [], answers: [] },
];