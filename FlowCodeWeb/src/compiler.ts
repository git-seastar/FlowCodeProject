/**
 * @file src/compiler.ts
 * @description (V15.1 - 'RepeatNode' 추가)
 * 네이티브 앱('app/editor.tsx')에 있던 컴파일 로직을 웹으로 이전합니다.
 * 'reactflow'의 타입을 직접 사용하여 웹 환경에 최적화합니다.
 * 'repeatNode' (N회 반복) 컴파일 로직을 포함합니다.
 */

// React Flow의 타입을 직접 import합니다.
import type { Node, Edge } from 'reactflow';

/**
 * [참고] V11 컴파일러 로직 (현재 V15.1에서는 사용되지 않음)
 * V14.0의 컴파일러는 이 함수를 사용했으나,
 * V11 기반의 'buildCodeRecursive'는 자체적으로 노드를 순회합니다.
 * 호환성을 위해 함수는 남겨둘 수 있습니다.
 */
const compileFlow = (nodes: Node[], edges: Edge[]): Node[] => {
  console.log("[LOG] 🕸️ Web (Compiler): compileFlow (V11) 시작...");
  if (nodes.length === 0) return [];

  const nodeMap = new Map(nodes.map(node => [node.id, node]));
  const codeEdges = edges.filter(edge => edge.data?.flowType === 'codeFlow');
  
  const edgeMap = new Map<string, Edge>();
  for (const edge of codeEdges) {
    if (edge.sourceHandle) {
      edgeMap.set(`${edge.source}/${edge.sourceHandle}`, edge);
    } else {
      edgeMap.set(edge.source, edge);
    }
  }

  const startNode = nodes.find(n => n.type === 'input');
  if (!startNode) return [];

  const sortedNodes: Node[] = [];
  
  const buildSortedRecursive = (node: Node) => {
    // 이미 방문한 노드인지 확인하여 무한 루프 방지
    if (sortedNodes.find(n => n.id === node.id)) {
      return;
    }
    sortedNodes.push(node);

    if (node.type === 'ifNode' || node.type === 'repeatNode') {
      // If/Repeat 노드인 경우 True/False/Body 경로를 재귀적으로 탐색
      const bodyOrTrueEdge = edgeMap.get(`${node.id}/code_out_body`) || edgeMap.get(`${node.id}/code_out_true`);
      if (bodyOrTrueEdge) {
        const nextNode = nodeMap.get(bodyOrTrueEdge.target);
        if (nextNode) buildSortedRecursive(nextNode);
      }
      
      const falseEdge = edgeMap.get(`${node.id}/code_out_false`);
      if (falseEdge) {
        const nextNode = nodeMap.get(falseEdge.target);
        if (nextNode) buildSortedRecursive(nextNode);
      }
      
      // Join 노드로 이동
      const joinEdge = edgeMap.get(`${node.id}/code_out_join`);
      if (joinEdge) {
        const nextJoinNode = nodeMap.get(joinEdge.target);
        if (nextJoinNode) {
          buildSortedRecursive(nextJoinNode);
        }
      }
    } else {
      // 일반 노드
      const nextEdge = edgeMap.get(node.id) || edgeMap.get(`${node.id}/code_out`);
      if (nextEdge) {
        const nextNode = nodeMap.get(nextEdge.target);
        if (nextNode) {
          buildSortedRecursive(nextNode);
        }
      }
    }
  };

  buildSortedRecursive(startNode);
  console.log(`[LOG] 🕸️ Web (Compiler): 노드 정렬 완료 (${sortedNodes.length}개).`);
  return sortedNodes;
};


/**
 * 메인 컴파일 함수 (V11 기반)
 * 'app/editor.tsx'에서 가져온 로직을 기반으로 합니다.
 */
export const generateJavaScriptCode = (nodes: Node[], allEdges: Edge[]): string => {
  console.log("[LOG] 🕸️ Web (Compiler): JS 코드 생성 시작...");

  if (nodes.length === 0) {
    return '// 노드를 추가해주세요.';
  }

  const nodeMap = new Map(nodes.map(node => [node.id, node]));
  
  // --- V11 데이터 흐름 분석 ---
  // dataOutputs: 'variableNode' 또는 'operationNode'가 제공하는 변수명 (예: 'myVar', 'result')
  const dataOutputs = new Map<string, string>(); 
  // dataConnections: 데이터 핸들 연결 정보 (예: 'printNode_1/data_in_1' -> 'variableNode_1')
  const dataConnections = new Map<string, string>(); 
  
  const dataEdges = allEdges.filter(edge => edge.data?.flowType === 'dataFlow');
  for (const edge of dataEdges) {
    if (edge.target && edge.targetHandle) {
      dataConnections.set(`${edge.target}/${edge.targetHandle}`, edge.source);
    }
  }

  // --- V11 코드 흐름 분석 ---
  // 코드 엣지를 'source' ID 기준으로 그룹화
  const codeEdgesBySource = new Map<string, Edge[]>();
  const codeEdges = allEdges.filter(edge => edge.data?.flowType === 'codeFlow');
  for (const edge of codeEdges) {
    if (!codeEdgesBySource.has(edge.source)) {
      codeEdgesBySource.set(edge.source, []);
    }
    codeEdgesBySource.get(edge.source)!.push(edge);
  }

  // --- V11 헬퍼 함수: 다음 코드 노드 찾기 ---
  const getNextNode = (sourceNodeId: string, sourceHandle: string): Node | undefined => {
    const edges = codeEdgesBySource.get(sourceNodeId);
    if (!edges) return undefined;
    const edge = edges.find(e => e.sourceHandle === sourceHandle);
    if (!edge) return undefined;
    return nodeMap.get(edge.target);
  };
  
  // --- V11 헬퍼 함수: 데이터 입력값 해석 ---
  const resolveInputs = (node: Node, template: string): string => {
    let resolvedTemplate = template;
    // 'input_1', 'input_2' ... 플레이스홀더를 찾습니다.
    const placeholders = template.match(/input_\d+/g) || [];
    
    for (const placeholder of placeholders) {
      // 예: 'data_in_1'
      const handleId = `data_in_${placeholder.split('_')[1]}`;
      // 예: 'variableNode_1'
      const sourceNodeId = dataConnections.get(`${node.id}/${handleId}`);
      
      if (sourceNodeId) {
        // 예: 'myVar'
        const inputVarName = dataOutputs.get(sourceNodeId);
        if (inputVarName) {
          // 'input_1'을 'myVar'로 치환
          resolvedTemplate = resolvedTemplate.replace(placeholder, inputVarName);
        } else {
          // 데이터 소스 노드가 'variableNode'나 'operationNode'가 아닌 경우 오류
          const sourceNode = nodeMap.get(sourceNodeId);
          const type = sourceNode?.type || '알 수 없는 노드';
          throw new Error(`데이터 연결 오류: 노드 ${sourceNodeId}(${type})가 'data_out'을 제공하지 않습니다.`);
        }
      } else {
        // 데이터가 연결되지 않은 경우 'undefined'로 처리 (V11 원본 로직)
        // resolvedTemplate = resolvedTemplate.replace(placeholder, 'undefined');
        // [수정 V15.1] 'input_1'이 연결되지 않아도 '10'과 같은 정적 값을 사용할 수 있도록
        // 'undefined'로 치환하는 로직을 제거합니다.
      }
    }
    // 'input_1 + 10' -> 'myVar + 10'
    // '10' -> '10' (수정된 로직)
    return resolvedTemplate;
  };

  // --- V11 1차 순회: 데이터 출력 맵 생성 ---
  try {
    for (const node of nodes) {
      if (node.type === 'variableNode') {
        const varName = node.data.varName || 'var';
        dataOutputs.set(node.id, varName);
      } else if (node.type === 'operationNode') {
        const outputVar = node.data.outputVar || 'result';
        dataOutputs.set(node.id, outputVar);
      }
    }
  } catch (error: any) {
    console.error("[LOG] 🕸️ Web (Compiler): 1st Pass 오류", error);
    return `// 데이터 맵 생성 중 오류가 발생했습니다:\n// ${error.message}`;
  }
  
  // --- V11 2차 순회: JavaScript 코드 재귀 생성 ---
  const buildCodeRecursive = (currentNode: Node): string => {
    if (!currentNode) return "";
    let jsCode = ""; 

    try {
      // 1. 현재 노드의 타입에 따라 JS 코드를 생성
      switch (currentNode.type) {
        case 'input':
          // '시작' 노드는 특별한 코드를 생성하지 않음
          break; 
        
        case 'variableNode':
          jsCode += `let ${currentNode.data.varName || 'var'} = ${currentNode.data.value || 'null'};\n`;
          break;
        
        case 'operationNode':
          const outputVar = currentNode.data.outputVar || 'result';
          // 'input_1 + 10' -> 'myVar + 10'
          const expression = resolveInputs(currentNode, currentNode.data.expression || '');
          jsCode += `let ${outputVar} = ${expression};\n`;
          break;
        
        case 'printNode':
          // 'input_1' -> 'myVar'
          const printExpression = resolveInputs(currentNode, currentNode.data.expression || '');
          jsCode += `__output.push(${printExpression});\n`;
          break;

        case 'ifNode':
          // 'input_1 > 10' -> 'myVar > 10'
          const condition = resolveInputs(currentNode, currentNode.data.condition || 'true');
          jsCode += `if (${condition}) {\n`;
          
          // 'True' 경로 재귀 빌드
          const trueNode = getNextNode(currentNode.id, 'code_out_true');
          if (trueNode) jsCode += buildCodeRecursive(trueNode);
          
          jsCode += `} else {\n`; // 'False'가 연결되지 않아도 else 블록은 생성
          
          // 'False' 경로 재귀 빌드
          const falseNode = getNextNode(currentNode.id, 'code_out_false');
          if (falseNode) {
            jsCode += buildCodeRecursive(falseNode);
          }
          
          jsCode += `}\n`;
          break;

        // [추가 V15.1] 'RepeatNode' (반복 노드) 컴파일 로직
        case 'repeatNode':
          // 1. 'data.iterations' 값을 가져옵니다. (예: '10' 또는 'input_1')
          const iterationsTemplate = currentNode.data.iterations || '0';
          
          // 2. 'resolveInputs'를 사용해 'data_in_1' 핸들 값을 적용합니다.
          // (예: 'input_1'이 'myVar'에 연결되면 'myVar'를 반환, 아니면 '10'을 반환)
          const iterations = resolveInputs(currentNode, iterationsTemplate);

          // 3. 초보자를 위해 내부 루프 변수(_i_)를 숨긴 'for' 루프를 생성합니다.
          // 'let' 스코프 덕분에 중첩되어도 안전합니다.
          jsCode += `for (let _i_ = 0; _i_ < ${iterations}; _i_++) {\n`;

          // 4. 'code_out_body' 핸들로 연결된 노드들을 재귀적으로 빌드합니다.
          const bodyNode = getNextNode(currentNode.id, 'code_out_body');
          if (bodyNode) jsCode += buildCodeRecursive(bodyNode);
          
          jsCode += `}\n`;
          break;
        
        default:
          // 알 수 없는 노드 타입은 무시
          break;
      }
    } catch (error: any) {
       // 'resolveInputs' 등에서 오류 발생 시
       throw new Error(`[${currentNode.type} (id: ${currentNode.id})] ${error.message}`);
    }

    // 2. 다음 노드를 찾아 재귀 호출
    let nextNode: Node | undefined;
    
    // [수정 V15.1] 'ifNode'와 'repeatNode'는 'code_out_join' 핸들을 사용합니다.
    if (currentNode.type === 'ifNode' || currentNode.type === 'repeatNode') {
      nextNode = getNextNode(currentNode.id, 'code_out_join');
    } else {
      // 그 외 노드들은 'code_out' 핸들을 사용
      nextNode = getNextNode(currentNode.id, 'code_out');
    }
    
    if (nextNode) jsCode += buildCodeRecursive(nextNode);
    return jsCode;
  };

  // --- V11 실행 ---
  try {
    const startNode = nodes.find(n => n.type === 'input');
    if (!startNode) {
      return '// 시작(input) 노드를 찾거나 노드를 연결해야 합니다.';
    }
    
    // 'input' 노드부터 재귀적으로 코드 빌드 시작
    const finalCode = buildCodeRecursive(startNode).trim();
    
    if (finalCode === "") {
        return "// '시작' 노드에 다른 노드를 연결해주세요.";
    }
    return finalCode;

  } catch (error: any) {
    console.error("[LOG] 🕸️ Web (Compiler): 2nd Pass 오류", error);
    return `// 코드 생성 중 오류가 발생했습니다:\n// ${error.message}`;
  }
};