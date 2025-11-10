/**
 * @file src/compiler.ts
 * @description (V15.9.2 - 버그 수정)
 * [버그 수정] 'Override' 로직의 허점을 수정합니다.
 * 'data_in_1'이 연결되지 않았을 때, 정적 값(data.expression)이 'input_1'인지
 * 확인하지 않아 런타임 오류가 발생하는 버그를 수정합니다.
 * [추가] 'resolveStaticValue' 헬퍼 함수를 추가하여, 'VariableNode', 'PrintNode',
 * 'RepeatNode'가 정적 값을 사용할 때 'input_1'이 포함되어 있는지 검사합니다.
 */

// React Flow의 타입을 직접 import합니다.
import type { Node, Edge } from 'reactflow';

/**
 * 메인 컴파일 함수 (V11 기반)
 */
export const generateJavaScriptCode = (nodes: Node[], allEdges: Edge[]): string => {
  console.log("[LOG] 🕸️ Web (Compiler): JS 코드 생성 시작...");

  if (nodes.length === 0) {
    return '// 노드를 추가해주세요.';
  }

  const nodeMap = new Map(nodes.map(node => [node.id, node]));
  
  // --- V11 데이터 흐름 분석 (변경 없음) ---
  const dataOutputs = new Map<string, string>(); 
  const dataConnections = new Map<string, string>(); 
  const dataEdges = allEdges.filter(edge => edge.data?.flowType === 'dataFlow');
  for (const edge of dataEdges) {
    if (edge.target && edge.targetHandle) {
      dataConnections.set(`${edge.target}/${edge.targetHandle}`, edge.source);
    }
  }

  // --- V11 코드 흐름 분석 (변경 없음) ---
  const codeEdgesBySource = new Map<string, Edge[]>();
  const codeEdges = allEdges.filter(edge => edge.data?.flowType === 'codeFlow');
  for (const edge of codeEdges) {
    if (!codeEdgesBySource.has(edge.source)) {
      codeEdgesBySource.set(edge.source, []);
    }
    codeEdgesBySource.get(edge.source)!.push(edge);
  }

  // --- V11 헬퍼 함수: 다음 코드 노드 찾기 (변경 없음) ---
  const getNextNode = (sourceNodeId: string, sourceHandle: string): Node | undefined => {
    const edges = codeEdgesBySource.get(sourceNodeId);
    if (!edges) return undefined;
    const edge = edges.find(e => e.sourceHandle === sourceHandle);
    if (!edge) return undefined;
    return nodeMap.get(edge.target);
  };
  
  // --- V11 헬퍼 함수: 데이터 입력값 해석 (표현식 용) (변경 없음) ---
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
          const sourceNode = nodeMap.get(sourceNodeId);
          const type = sourceNode?.type || '알 수 없는 노드';
          throw new Error(`[E102][NODE_ID:${node.id}] '${type}' 노드에서는 데이터를 가져올 수 없습니다. 'data_out' 핸들이 있는 노드(변수, 연산 등)만 연결하세요.`);
        }
      } else {
        throw new Error(`[E101][NODE_ID:${node.id}] '${placeholder}'가 사용되었지만, 해당 핸들에 데이터가 연결되지 않았습니다.`);
      }
    }
    return resolvedTemplate;
  };

  // [추가 V15.9.2] 정적 값 해석 헬퍼 (단순 값 노드 용)
  /**
   * 'data_in_1'이 연결되지 않았을 때, 정적 값이 'input_1' 같은 플레이스홀더를
   * 포함하고 있는지 확인합니다.
   * @param node - 현재 노드 (오류 리포팅용)
   * @param template - 'data.value' 또는 'data.expression'의 정적 값
   * @returns - 안전한 정적 값 (예: "Hello" 또는 10)
   * @throws - 'E101' (정적 값이 'input_1'을 포함하고 있을 경우)
   */
  const resolveStaticValue = (node: Node, template: string | undefined): string => {
    const staticValue = String(template || 'undefined'); // 'null' 또는 'undefined' 방지
    const placeholders = staticValue.match(/input_\d+/g);
    
    if (placeholders && placeholders.length > 0) {
      // 버그 상황: 'data_in_1'이 연결되지 않았는데, 정적 값에 'input_1'이 있습니다.
      // (예: PrintNode의 기본값)
      throw new Error(`[E101][NODE_ID:${node.id}] '${placeholders[0]}'가 사용되었지만, 해당 핸들에 데이터가 연결되지 않았습니다.`);
    }
    // 'input_1'이 없는 안전한 정적 값 (예: "Hello", 10, 또는 'myVar + 1')
    return staticValue;
  }


  // --- V11 1차 순회: 데이터 출력 맵 생성 (V15.6과 동일) ---
  try {
    for (const node of nodes) {
      if (node.type === 'variableNode') {
        const varName = node.data.varName || 'var';
        dataOutputs.set(node.id, varName);
      } else if (node.type === 'operationNode') {
        const outputVar = node.data.outputVar || 'result';
        dataOutputs.set(node.id, outputVar);
      }
      else if (node.type === 'assignNode') {
        const varName = node.data.varName || 'var';
        dataOutputs.set(node.id, varName);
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
      switch (currentNode.type) {
        case 'input':
          break; 
        
        // [수정 V15.9.2] 'VariableNode'
        case 'variableNode':
          const varName = currentNode.data.varName || 'var';
          let varValue = '';
          const var_dataIn1_SourceId = dataConnections.get(`${currentNode.id}/data_in_1`);
          if (var_dataIn1_SourceId) {
            varValue = dataOutputs.get(var_dataIn1_SourceId);
            if (varValue === undefined) {
              const sourceNode = nodeMap.get(var_dataIn1_SourceId);
              throw new Error(`[E102][NODE_ID:${currentNode.id}] '${sourceNode?.type || '알 수 없는'}' 노드에서 데이터를 가져올 수 없습니다.`);
            }
          } else {
            // 'else' 블록에서 'resolveStaticValue'를 사용하도록 수정
            varValue = resolveStaticValue(currentNode, currentNode.data.value);
          }
          jsCode += `let ${varName} = ${varValue};\n`;
          break;
        
        // [수정 V15.9.2] 'AssignNode' (V15.9와 동일, 'resolveInputs' 사용)
        case 'assignNode':
          const assignVarName = currentNode.data.varName || 'variable';
          let assignVarValue = '';
          const assign_dataIn1_SourceId = dataConnections.get(`${currentNode.id}/data_in_1`);
          if (assign_dataIn1_SourceId) {
            assignVarValue = dataOutputs.get(assign_dataIn1_SourceId);
            if (assignVarValue === undefined) {
              const sourceNode = nodeMap.get(assign_dataIn1_SourceId);
              throw new Error(`[E102][NODE_ID:${currentNode.id}] '${sourceNode?.type || '알 수 없는'}' 노드에서 데이터를 가져올 수 없습니다.`);
            }
          } else {
            // 'AssignNode'는 'myVar + 1' 또는 'input_1' 같은 표현식을 허용하므로
            // 'resolveInputs'를 사용합니다. (V15.9 로직 유지)
            assignVarValue = resolveInputs(currentNode, currentNode.data.value || 'null');
          }
          jsCode += `${assignVarName} = ${assignVarValue};\n`;
          break;

        // [유지] 'OperationNode' (V15.9와 동일, 'resolveInputs' 사용)
        case 'operationNode':
          const outputVar = currentNode.data.outputVar || 'result';
          const expression = resolveInputs(currentNode, currentNode.data.expression || '');
          jsCode += `let ${outputVar} = ${expression};\n`;
          break;
        
        // [수정 V15.9.2] 'PrintNode' (사용자 버그 수정)
        case 'printNode':
          let printValue = '';
          const print_dataIn1_SourceId = dataConnections.get(`${currentNode.id}/data_in_1`);
          if (print_dataIn1_SourceId) {
            printValue = dataOutputs.get(print_dataIn1_SourceId);
            if (printValue === undefined) {
              const sourceNode = nodeMap.get(print_dataIn1_SourceId);
              throw new Error(`[E102][NODE_ID:${currentNode.id}] '${sourceNode?.type || '알 수 없는'}' 노드에서 데이터를 가져올 수 없습니다.`);
            }
          } else {
            // 'else' 블록에서 'resolveStaticValue'를 사용하도록 수정
            printValue = resolveStaticValue(currentNode, currentNode.data.expression);
          }
          jsCode += `__output.push(${printValue});\n`;
          break;

        // [유지] 'IfNode' (V15.9와 동일, 'resolveInputs' 사용)
        case 'ifNode':
          const condition = resolveInputs(currentNode, currentNode.data.condition || 'true');
          jsCode += `if (${condition}) {\n`;
          const trueNode = getNextNode(currentNode.id, 'code_out_true');
          if (trueNode) jsCode += buildCodeRecursive(trueNode);
          jsCode += `} else {\n`;
          const falseNode = getNextNode(currentNode.id, 'code_out_false');
          if (falseNode) {
            jsCode += buildCodeRecursive(falseNode);
          }
          jsCode += `}\n`;
          break;

        // [수정 V15.9.2] 'RepeatNode'
        case 'repeatNode':
          let iterationsValue = '';
          const repeat_dataIn1_SourceId = dataConnections.get(`${currentNode.id}/data_in_1`);
          if (repeat_dataIn1_SourceId) {
            iterationsValue = dataOutputs.get(repeat_dataIn1_SourceId);
             if (iterationsValue === undefined) {
              const sourceNode = nodeMap.get(repeat_dataIn1_SourceId);
              throw new Error(`[E102][NODE_ID:${currentNode.id}] '${sourceNode?.type || '알 수 없는'}' 노드에서 데이터를 가져올 수 없습니다.`);
            }
          } else {
            // 'else' 블록에서 'resolveStaticValue'를 사용하도록 수정
            iterationsValue = resolveStaticValue(currentNode, currentNode.data.iterations);
          }
          // 'parseInt' 안정성 로직 (V15.5) 유지
          const safeIterations = `parseInt(${iterationsValue}, 10) || 0`;
          jsCode += `for (let _i_ = 0; _i_ < ${safeIterations}; _i_++) {\n`;
          const bodyNode = getNextNode(currentNode.id, 'code_out_body');
          if (bodyNode) jsCode += buildCodeRecursive(bodyNode);
          jsCode += `}\n`;
          break;
        
        default:
          break;
      }
    } catch (error: any) {
       // (V15.9와 동일)
       if (String(error.message).startsWith('[E')) {
         throw error;
       } else {
         throw new Error(`[E999][NODE_ID:${currentNode.id}] ${error.message}`);
       }
    }

    // --- 다음 노드 찾기 (V15.6과 동일) ---
    let nextNode: Node | undefined;
    if (currentNode.type === 'ifNode' || currentNode.type === 'repeatNode') {
      nextNode = getNextNode(currentNode.id, 'code_out_join');
    } else {
      nextNode = getNextNode(currentNode.id, 'code_out');
    }
    
    if (nextNode) jsCode += buildCodeRecursive(nextNode);
    return jsCode;
  };

  // --- V11 실행 (V15.9와 동일) ---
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
    if (error.message.startsWith('[E')) {
      throw error;
    } else {
      return `// 코드 생성 중 오류가 발생했습니다:\n// ${error.message}`;
    }
  }
};