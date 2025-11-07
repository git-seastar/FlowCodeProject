/**
 * @file src/compiler.ts
 * @description (신규) 네이티브 앱('app/editor.tsx')에 있던 컴파일 로직을 웹으로 이전합니다.
 * 'reactflow'의 타입을 직접 사용하여 웹 환경에 최적화합니다.
 */

// [추가] React Flow의 타입을 직접 import합니다.
import type { Node, Edge } from 'reactflow';

// [추가] 'app/editor.tsx'에서 가져온 로직 (V13.3/V11)
const compileFlow = (nodes: Node[], edges: Edge[]): Node[] => {
  console.log("[LOG] 🕸️ Web (Compiler): 컴파일 시작...");
  if (nodes.length === 0) return [];

  // 'app/editor.tsx'의 FlowNode[] 대신 Node[] 타입을 사용합니다.
  const nodeMap = new Map(nodes.map(node => [node.id, node]));
  const codeEdges = edges.filter(edge => edge.data?.flowType === 'codeFlow');
  
  // [수정] 'app/editor.tsx'의 edgeMap 로직을 V11 원본으로 복구 (V14.0 버전의 버그 수정)
  // const edgeMap = new Map(codeEdges.map(edge => [edge.source, edge])); // V14.0 로직 (오류 가능성)
  const edgeMap = new Map<string, Edge>(); // V11 로직 (안정)
  for (const edge of codeEdges) {
    if (edge.sourceHandle) {
       // 'ifNode'의 'code_out_true'/'code_out_false' 등을 고려
      edgeMap.set(`${edge.source}/${edge.sourceHandle}`, edge);
    } else {
      // 일반 노드의 'code_out'
      edgeMap.set(edge.source, edge);
    }
  }

  const startNode = nodes.find(n => n.type === 'input');
  if (!startNode) return [];

  const sortedNodes: Node[] = [];
  let currentNode: Node | undefined = startNode;

  // [수정] V11 방식의 순회 (V14.0의 단순 순회는 IfNode 분기 처리를 못함)
  const buildSortedRecursive = (node: Node) => {
    sortedNodes.push(node);

    if (node.type === 'ifNode') {
      // If 노드인 경우 True/False 경로를 재귀적으로 탐색
      const trueEdge = edgeMap.get(`${node.id}/code_out_true`);
      if (trueEdge) {
        const nextTrueNode = nodeMap.get(trueEdge.target);
        if (nextTrueNode) buildSortedRecursive(nextTrueNode);
      }
      
      const falseEdge = edgeMap.get(`${node.id}/code_out_false`);
      if (falseEdge) {
        const nextFalseNode = nodeMap.get(falseEdge.target);
        if (nextFalseNode) buildSortedRecursive(nextFalseNode);
      }
      
      // Join 노드로 이동
      const joinEdge = edgeMap.get(`${node.id}/code_out_join`);
      if (joinEdge) {
        const nextJoinNode = nodeMap.get(joinEdge.target);
        // [중요] 이미 방문한 노드인지 확인하여 무한 루프 방지
        if (nextJoinNode && !sortedNodes.find(n => n.id === nextJoinNode.id)) {
          buildSortedRecursive(nextJoinNode);
        }
      }
    } else {
      // 일반 노드
      const nextEdge = edgeMap.get(node.id) || edgeMap.get(`${node.id}/code_out`);
      if (nextEdge) {
        const nextNode = nodeMap.get(nextEdge.target);
        if (nextNode && !sortedNodes.find(n => n.id === nextNode.id)) {
          buildSortedRecursive(nextNode);
        }
      }
    }
  };

  buildSortedRecursive(startNode);
  console.log(`[LOG] 🕸️ Web (Compiler): 노드 정렬 완료 (${sortedNodes.length}개).`);
  // V14.0의 컴파일러는 `sortedNodes`를 반환하지만,
  // V11의 `generateJavaScriptCode`는 `sortedNodes`를 사용하지 않습니다.
  // 대신 `generateJavaScriptCode` 내부의 `buildCodeRecursive`가 직접 순회합니다.
  // 여기서는 V14.0 호환성을 위해 `sortedNodes`를 반환하되, `generateJavaScriptCode`는 V11 방식을 사용합니다.
  return sortedNodes; 
};


// [추가] 'app/editor.tsx'에서 가져온 메인 함수
export const generateJavaScriptCode = (nodes: Node[], allEdges: Edge[]): string => {
  console.log("[LOG] 🕸️ Web (Compiler): JS 코드 생성 시작...");

  // V11 방식의 순회를 사용하므로 V14.0의 `compileFlow` 결과는 사용하지 않습니다.
  // const sortedNodes = compileFlow(nodes, allEdges); 
  if (nodes.length === 0) {
    return '// 노드를 추가해주세요.';
  }

  const nodeMap = new Map(nodes.map(node => [node.id, node]));
  
  // --- V11 데이터 흐름 분석 (app/editor.tsx와 동일) ---
  const dataOutputs = new Map<string, string>(); 
  const dataConnections = new Map<string, string>(); 
  const dataEdges = allEdges.filter(edge => edge.data?.flowType === 'dataFlow');
  for (const edge of dataEdges) {
    if (edge.target && edge.targetHandle) {
      dataConnections.set(`${edge.target}/${edge.targetHandle}`, edge.source);
    }
  }

  // --- V11 코드 흐름 분석 (app/editor.tsx와 동일) ---
  const codeEdgesBySource = new Map<string, Edge[]>();
  const codeEdges = allEdges.filter(edge => edge.data?.flowType === 'codeFlow');
  for (const edge of codeEdges) {
    if (!codeEdgesBySource.has(edge.source)) {
      codeEdgesBySource.set(edge.source, []);
    }
    codeEdgesBySource.get(edge.source)!.push(edge);
  }

  // --- V11 헬퍼 함수 (app/editor.tsx와 동일) ---
  const getNextNode = (sourceNodeId: string, sourceHandle: string): Node | undefined => {
    const edges = codeEdgesBySource.get(sourceNodeId);
    if (!edges) return undefined;
    const edge = edges.find(e => e.sourceHandle === sourceHandle);
    if (!edge) return undefined;
    return nodeMap.get(edge.target);
  };
  
  const resolveInputs = (node: Node, template: string): string => {
    let resolvedTemplate = template;
    const placeholders = template.match(/input_\d+/g) || [];
    for (const placeholder of placeholders) {
      const handleId = `data_in_${placeholder.split('_')[1]}`;
      const sourceNodeId = dataConnections.get(`${node.id}/${handleId}`);
      if (sourceNodeId) {
        const inputVarName = dataOutputs.get(sourceNodeId);
        if (inputVarName) {
          resolvedTemplate = resolvedTemplate.replace(placeholder, inputVarName);
        } else {
          // [수정] V11 원본 오류 메시지 (데이터 맵핑 오류 시)
          const sourceNode = nodeMap.get(sourceNodeId);
          const type = sourceNode?.type || '알 수 없는 노드';
          throw new Error(`데이터 연결 오류: 노드 ${sourceNodeId}(${type})가 'data_out'을 제공하지 않거나 'variableNode'/'operationNode'가 아닙니다.`);
        }
      } else {
        resolvedTemplate = resolvedTemplate.replace(placeholder, 'undefined');
      }
    }
    return resolvedTemplate;
  };

  // --- V11 1차 순회 (app/editor.tsx와 동일) ---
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
  
  // --- V11 2차 순회 (app/editor.tsx와 동일) ---
  const buildCodeRecursive = (currentNode: Node): string => {
    if (!currentNode) return "";
    let jsCode = ""; 

    try {
      switch (currentNode.type) {
        case 'input':
          break; 
        
        case 'variableNode':
          jsCode += `let ${currentNode.data.varName || 'var'} = ${currentNode.data.value || 'null'};\n`;
          break;
        
        case 'operationNode':
          const outputVar = currentNode.data.outputVar || 'result';
          const expression = resolveInputs(currentNode, currentNode.data.expression || '');
          jsCode += `let ${outputVar} = ${expression};\n`;
          break;
        
        case 'printNode':
          const printExpression = resolveInputs(currentNode, currentNode.data.expression || '');
          jsCode += `__output.push(${printExpression});\n`;
          break;

        case 'ifNode':
          const condition = resolveInputs(currentNode, currentNode.data.condition || 'true');
          jsCode += `if (${condition}) {\n`;
          
          const trueNode = getNextNode(currentNode.id, 'code_out_true');
          if (trueNode) jsCode += buildCodeRecursive(trueNode);
          
          jsCode += `} else {\n`; // [수정] V11 원본 로직 (False가 없어도 else 블록 생성)
          
          const falseNode = getNextNode(currentNode.id, 'code_out_false');
          if (falseNode) {
            jsCode += buildCodeRecursive(falseNode);
          }
          
          jsCode += `}\n`;
          break;
        
        default:
          break;
      }
    } catch (error: any) {
       // [추가] 헬퍼 함수(resolveInputs)에서 발생한 오류를 여기서 잡습니다.
       throw new Error(`[${currentNode.type} (id: ${currentNode.id})] ${error.message}`);
    }


    let nextNode: Node | undefined;
    if (currentNode.type === 'ifNode') {
      nextNode = getNextNode(currentNode.id, 'code_out_join');
    } else {
      nextNode = getNextNode(currentNode.id, 'code_out');
    }
    
    if (nextNode) jsCode += buildCodeRecursive(nextNode);
    return jsCode;
  };

  // --- V11 실행 (app/editor.tsx와 동일) ---
  try {
    const startNode = nodes.find(n => n.type === 'input');
    if (!startNode) {
      return '// 시작(input) 노드를 찾거나 노드를 연결해야 합니다.';
    }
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