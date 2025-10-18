// ... (파일 상단 import 등은 이전과 동일) ...

// 컴파일러 함수(compileFlow)는 이전과 동일합니다.

/**
 * 컴파일된 노드를 기반으로 최종 출력 값을 생성하는 '가상 실행 엔진'
 * @param {FlowNode[]} sortedNodes - compileFlow 함수를 통해 정렬된 노드 배열
 * @returns {string} 최종 출력 결과 문자열
 */
const generateOutput = (sortedNodes: FlowNode[]): string => {
  if (sortedNodes.length === 0) return '...';

  // 1. 코드 실행 중 변수를 저장할 공간 (Symbol Table)
  const variables = new Map<string, any>();
  let output = '';

  try {
    // 2. 순서대로 정렬된 노드를 하나씩 실행합니다.
    for (const node of sortedNodes) {
      const label = node.data.label || '';
      
      // 3. 노드의 타입에 따라 다른 동작을 수행합니다.
      if (node.type === 'variableNode') {
        // '변수명 = 값' 형태의 문자열을 파싱합니다.
        const parts = label.split('=').map(p => p.trim());
        if (parts.length === 2) {
          const varName = parts[0];
          let value: any = parts[1];
          
          // 값이 따옴표로 감싸져 있으면 문자열로, 아니면 일단 그대로 저장
          if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
            value = value.substring(1, value.length - 1); // 따옴표 제거
          }
          variables.set(varName, value);
        }
      } else if (node.type === 'printNode') {
        // 'print(내용)' 형태의 문자열에서 괄호 안의 내용을 추출합니다.
        const match = label.match(/print\((.*)\)/);
        if (match) {
          const content = match[1].trim();
          
          // 내용이 변수명인지, 아니면 문자열 리터럴인지 확인합니다.
          if (variables.has(content)) {
            // 변수이면 변수 값을 가져와 출력에 추가
            output += `${variables.get(content)}\n`;
          } else {
            // 변수가 아니면 내용 그대로 출력에 추가 (예: print("Hello"))
             if ((content.startsWith('"') && content.endsWith('"')) || (content.startsWith("'") && content.endsWith("'"))) {
                output += `${content.substring(1, content.length - 1)}\n`;
             } else {
                output += `${content}\n`;
             }
          }
        }
      }
    }
  } catch (error) {
    // 실행 중 오류가 발생하면 오류 메시지를 반환합니다.
    return `실행 오류: ${error.message}`;
  }

  // 4. 최종 누적된 출력 결과를 반환합니다.
  return output.trim() || '(출력 없음)';
};

// ... (EditorScreen 컴포넌트의 나머지 부분은 이전과 동일) ...