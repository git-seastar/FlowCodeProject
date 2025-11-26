export type StageInfo = {
  id: number;
  title: string;
  subtitle: string;
  concept: string; // 문제 설명
  steps: string[]; // 조건/힌트
  example: string; // 정답 코드 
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
  },
  {
    id: 4,
    title: "Stage 4 · 리스트의 합",
    subtitle: "리스트 [1, 2, 3, 4, 5] 의 합을 구해 출력하라.",
    concept:
      "리스트 선언 노드와 for 반복 노드를 사용해 누적(sum) 변수를 더해가는 흐름을 만들어야 합니다.",
    steps: [
      "numbers = [1,2,3,4,5] 배열을 선언하세요.",
      "sum = 0 변수를 선언하세요.",
      "for n in numbers 반복 노드를 사용합니다.",
      "반복 내부에서 sum += n 을 구성합니다.",
      "반복 종료 후 sum을 출력하면 정답입니다.",
    ],
    example:
      "numbers = [1,2,3,4,5]\nsum = 0\nfor n in numbers:\n    sum += n\nprint(sum)",
  },
  {
    id: 5,
    title: "Stage 5 · 등급 함수",
    subtitle: "점수를 넣으면 A~F 를 반환하는 grade(score) 함수 완성",
    concept:
      "함수 정의 노드 + 조건 분기 노드를 사용해 점수에 따른 등급을 반환하는 함수 구조를 완성해야 합니다.",
    steps: [
      "grade(score) 함수 내부에서 조건을 순서대로 구성하세요.",
      "score >= 90 → A / >= 80 → B / ... / else → F",
      "메인 흐름에서 grade(score)를 호출하고 print로 출력하세요.",
      "어떤 score를 입력해도 정확한 등급이 출력되면 정답입니다.",
    ],
    
    example:
      "def grade(score):\n" +
      "    if score >= 90:\n        return 'A'\n" +
      "    elif score >= 80:\n        return 'B'\n" +
      "    elif score >= 70:\n        return 'C'\n" +
      "    elif score >= 60:\n        return 'D'\n" +
      "    else:\n        return 'F'\n\n" +
      "print(grade(85))",
  },
  {
    id: 6,
    title: "Stage 6 · PASS / FAIL",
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
  },
  {
    id: 7,
    title: "Stage 7 · Hello, FlowCode",
    subtitle: '출력창에 정확히 "Hello, FlowCode" 를 출력하라.',
    concept:
      '시작 노드와 출력 노드를 연결하여 실행했을 때 "Hello, FlowCode" 한 줄만 나오게 만드는 문제입니다.',
    steps: [
      "시작 노드 → 출력 노드 방향으로만 연결해야 합니다.",
      '출력 노드에는 print("Hello, FlowCode") 가 정확히 들어가야 합니다.',
    ],
    example: 'print("Hello, FlowCode")',
  },
  {
    id: 8,
    title: "Stage 8 · Hello, FlowCode",
    subtitle: '출력창에 정확히 "Hello, FlowCode" 를 출력하라.',
    concept:
      '시작 노드와 출력 노드를 연결하여 실행했을 때 "Hello, FlowCode" 한 줄만 나오게 만드는 문제입니다.',
    steps: [
      "시작 노드 → 출력 노드 방향으로만 연결해야 합니다.",
      '출력 노드에는 print("Hello, FlowCode") 가 정확히 들어가야 합니다.',
    ],
    example: 'print("Hello, FlowCode")',
  },
  {
    id: 9,
    title: "Stage 9 · Hello, FlowCode",
    subtitle: '출력창에 정확히 "Hello, FlowCode" 를 출력하라.',
    concept:
      '시작 노드와 출력 노드를 연결하여 실행했을 때 "Hello, FlowCode" 한 줄만 나오게 만드는 문제입니다.',
    steps: [
      "시작 노드 → 출력 노드 방향으로만 연결해야 합니다.",
      '출력 노드에는 print("Hello, FlowCode") 가 정확히 들어가야 합니다.',
    ],
    example: 'print("Hello, FlowCode")',
  },
];
