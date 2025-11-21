/**
 * @file src/compiler.ts
 * @description (V26.0-Cyclic) 순환형 아키텍처를 지원하는 재귀 컴파일러.
 * [규칙 구현]
 * 1. Dead End Rule: 끊기면 Return.
 * 2. Closed Loop Rule: Return 핸들로 돌아오면 Continue.
 * 3. Explicit Break Rule: BreakNode는 Break.
 */
import type { Node, Edge } from 'reactflow';

const indentCode = (code: string, indent = '  '): string => {
  return code.split('\n').map(line => line ? indent + line : '').join('\n');
};

export const generateJavaScriptCode = (
  nodes: Node[], 
  allEdges: Edge[],
  startNodeType: string = 'input'
): string => {
  if (nodes.length === 0) return '';

  const nodeMap = new Map(nodes.map(node => [node.id, node]));
  const dataOutputs = new Map<string, string>(); 
  const inputEdges = new Map<string, Edge>(); 

  // 1. 데이터 흐름 분석
  const dataEdges = allEdges.filter(edge => 
    edge.data?.flowType === 'dataFlow' || 
    edge.sourceHandle?.startsWith('data_') || 
    edge.targetHandle?.startsWith('data_')
  );
  for (const edge of dataEdges) {
    if (edge.target && edge.targetHandle) {
      inputEdges.set(`${edge.target}/${edge.targetHandle}`, edge);
    }
  }

  // 2. 코드 흐름 분석 (Loop 핸들 포함)
  const codeEdgesBySource = new Map<string, Edge[]>();
  const codeEdges = allEdges.filter(edge => 
    edge.data?.flowType === 'codeFlow' || 
    edge.sourceHandle?.startsWith('code_') || 
    edge.sourceHandle === 'loop_start' || 
    edge.sourceHandle === 'loop_exit'
  );

  for (const edge of codeEdges) {
    if (!codeEdgesBySource.has(edge.source)) {
      codeEdgesBySource.set(edge.source, []);
    }
    codeEdgesBySource.get(edge.source)!.push(edge);
  }

  const getNextNode = (sourceNodeId: string, sourceHandle: string): Node | undefined => {
    const edges = codeEdgesBySource.get(sourceNodeId);
    if (!edges) return undefined;
    const edge = edges.find(e => e.sourceHandle === sourceHandle);
    if (!edge) return undefined;
    return nodeMap.get(edge.target);
  };
  
  // 3. 변수 맵핑 (1차 순회)
  for (const node of nodes) {
    if (['variableNode', 'arrayCreateNode', 'assignNode'].includes(node.type || '')) {
      dataOutputs.set(node.id, node.data.varName || 'var');
    } else if (['operationNode', 'arrayGetNode', 'functionCallNode'].includes(node.type || '')) {
      dataOutputs.set(node.id, node.data.outputVar || 'result');
    } else if (node.type === 'functionStart') {
        const params = (node.data.params || '').split(',').map((p: string) => p.trim());
        params.forEach((p: string) => dataOutputs.set(`${node.id}_${p}`, p));
    }
  }

  const resolveInputs = (node: Node, template: string): string => {
    let resolvedTemplate = template;
    const placeholders = template.match(/input_\d+/g) || [];
    for (const placeholder of placeholders) {
      const handleId = `data_in_${placeholder.split('_')[1]}`;
      const edge = inputEdges.get(`${node.id}/${handleId}`);
      if (edge) {
        const sourceNode = nodeMap.get(edge.source);
        // 함수 파라미터 처리
        if (sourceNode?.type === 'functionStart' && edge.sourceHandle?.startsWith('data_out_')) {
             resolvedTemplate = resolvedTemplate.replace(placeholder, edge.sourceHandle.replace('data_out_', ''));
        } else {
            const inputVarName = dataOutputs.get(edge.source);
            if (inputVarName) resolvedTemplate = resolvedTemplate.replace(placeholder, inputVarName);
        }
      } else {
        resolvedTemplate = resolvedTemplate.replace(placeholder, 'undefined');
      }
    }
    return resolvedTemplate;
  };

// [수정 V26.1] 조건식 처리 로직 변경
  // 데이터 핸들이 연결되어 있어도, 그것을 'input_1'으로 치환하여 표현식(expression)을 완성합니다.
  const resolveCondition = (node: Node, defaultExpr: string): string => {
    // 단순히 resolveInputs를 호출하면, 'input_1'이 연결된 변수명으로 바뀝니다.
    // 예: defaultExpr이 "input_1 > 10"이고, input_1에 'myVar'가 연결되면 -> "myVar > 10"
    return resolveInputs(node, defaultExpr);
  };

  // --- 4. 재귀 컴파일러 (핵심 로직) ---
  // stopAt: { nodeId, handleId } -> 이 핸들에 도착하면 탐색 종료 (Closed Loop)
  const buildCodeRecursive = (
    currentNode: Node, 
    stopAt?: { nodeId: string, handleId: string }
  ): string => {
    if (!currentNode) return "";

    let jsCode = "";

    // (1) 노드별 코드 생성
    switch (currentNode.type) {
      case 'input': break;
      case 'joinNode': break; // Pass-through
      case 'functionStart': break;
      
      case 'breakNode':
        return "break;\n"; // [Explicit Break]

      case 'variableNode':
        jsCode += `let ${currentNode.data.varName} = ${resolveInputs(currentNode, currentNode.data.value)};\n`;
        break;
      case 'assignNode':
        jsCode += `${currentNode.data.varName} = ${resolveInputs(currentNode, currentNode.data.value)};\n`;
        break;
      case 'printNode':
        jsCode += `__output.push(${resolveInputs(currentNode, currentNode.data.expression)});\n`;
        break;
      case 'operationNode':
        jsCode += `let ${currentNode.data.outputVar} = ${resolveInputs(currentNode, currentNode.data.expression)};\n`;
        break;
      case 'arrayCreateNode':
        jsCode += `let ${currentNode.data.varName} = ${currentNode.data.inputCount > 0 ? '[]' : currentNode.data.value};\n`;
        break;
      case 'arrayModifyNode':
        const action = currentNode.data.action || 'push';
        if(action === 'push') jsCode += `${currentNode.data.arrayVar}.push(${resolveInputs(currentNode, currentNode.data.valueExpr)});\n`;
        else jsCode += `${currentNode.data.arrayVar}[${resolveInputs(currentNode, currentNode.data.indexExpr)}] = ${resolveInputs(currentNode, currentNode.data.valueExpr)};\n`;
        break;
      case 'functionReturnNode':
        jsCode += `return ${resolveInputs(currentNode, currentNode.data.expression)};\n`;
        break;
      case 'functionCallNode':
        const args = resolveInputs(currentNode, currentNode.data.args || '');
        if(currentNode.data.outputVar) jsCode += `let ${currentNode.data.outputVar} = ${currentNode.data.funcName}(${args});\n`;
        else jsCode += `${currentNode.data.funcName}(${args});\n`;
        break;
      
      // [WhileNode]
      case 'whileNode': {
        const condition = resolveCondition(currentNode, currentNode.data.condition || 'true');
        jsCode += `while (${condition}) {\n`;
        
        // Loop Body 탐색 (Start -> Return)
        const startNode = getNextNode(currentNode.id, 'loop_start');
        if (startNode) {
          jsCode += indentCode(buildCodeRecursive(startNode, { nodeId: currentNode.id, handleId: 'loop_return' }));
        }
        jsCode += `}\n`;
        
        // Loop Exit 탐색 (Exit -> ...)
        const exitNode = getNextNode(currentNode.id, 'loop_exit');
        if (exitNode) {
           jsCode += buildCodeRecursive(exitNode, stopAt);
        }
        return jsCode; 
      }

      // [IfNode]
      case 'ifNode': {
        const condition = resolveCondition(currentNode, currentNode.data.condition || 'true');
        jsCode += `if (${condition}) {\n`;
        
        const trueNode = getNextNode(currentNode.id, 'code_out_true');
        if (trueNode) jsCode += indentCode(buildCodeRecursive(trueNode, stopAt));
        
        jsCode += `} else {\n`;
        
        const falseNode = getNextNode(currentNode.id, 'code_out_false');
        if (falseNode) jsCode += indentCode(buildCodeRecursive(falseNode, stopAt));
        
        jsCode += `}\n`;
        return jsCode; 
      }
    }

    // (2) 다음 노드 탐색
    const nextNode = getNextNode(currentNode.id, 'code_out');

    if (!nextNode) {
      // [규칙: Closed Loop] Stop Target에 도달했는지 확인
      if (stopAt) {
        const edges = codeEdgesBySource.get(currentNode.id) || [];
        const targetEdge = edges.find(e => e.sourceHandle === 'code_out');
        if (targetEdge && targetEdge.target === stopAt.nodeId && targetEdge.targetHandle === stopAt.handleId) {
          return jsCode; // 정상 반복 (Continue)
        }
      }
      // [규칙: Dead End] 진짜 끊김 -> Return
      return jsCode + "return;\n"; 
    }
    
    // Stop Target에 직접 도달한 경우 (JoinNode 등)
    if (stopAt && nextNode.id === stopAt.nodeId) return jsCode;

    jsCode += buildCodeRecursive(nextNode, stopAt);
    return jsCode;
  };

  // 메인 실행
  try {
    let fullCode = '';
    // 함수 정의
    const funcNodes = nodes.filter(n => n.type === 'functionDefineNode');
    for(const func of funcNodes) {
        fullCode += `function ${func.data.funcName}(${func.data.params}) {\n`;
        const startNode = getNextNode(func.id, 'code_out_join');
        if(startNode) fullCode += indentCode(buildCodeRecursive(startNode));
        fullCode += `}\n\n`;
    }

    const startNode = nodes.find(n => n.type === startNodeType);
    if (!startNode && startNodeType === 'input') return '// 시작 노드를 연결해주세요.';
    if (startNode) fullCode += buildCodeRecursive(startNode);
    return fullCode;
  } catch (error: any) {
    return `// 오류: ${error.message}`;
  }
};