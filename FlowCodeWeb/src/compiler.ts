/**
 * @file src/compiler.ts
 * @description (V18.0-Step8 - 'RepeatNode' 재귀 컴파일)
 * [추가] 'indentCode' 헬퍼 함수를 추가합니다.
 * [수정] 'generateJavaScriptCode'가 'startNodeType' 인자를 받도록 수정하여,
 * 메인 캔버스('input')와 서브-캔버스('bodyInput' 등)의 시작점을 구분합니다.
 * [수정] 'buildCodeRecursive'의 'case 'repeatNode''가 'data.subgraph'를
 * 가져와 'generateJavaScriptCode'를 *재귀 호출*하고, 그 결과를
 * 'indentCode'로 들여쓰기하여 'for' 루프 내부에 삽입합니다.
 */

// React Flow의 타입을 직접 import합니다.
import type { Node, Edge } from 'reactflow';

// [추가 V18.0] 서브-그래프 코드 들여쓰기 헬퍼
const indentCode = (code: string, indent = '  '): string => {
  return code.split('\n').map(line => line ? indent + line : '').join('\n');
};


/**
 * 메인 컴파일 함수 (V11 기반)
 * [수정 V18.0] 'startNodeType' 인자를 추가하여 재귀 호출 시
 * 서브-그래프의 시작 노드 타입을 지정할 수 있도록 합니다.
 */
export const generateJavaScriptCode = (
  nodes: Node[], 
  allEdges: Edge[],
  startNodeType: string = 'input' // [수정 V18.0]
): string => {
  // [주석] V18.0: 이 함수는 이제 메인 캔버스(startNodeType: 'input')와
  // 서브-캔버스(startNodeType: 'bodyInput' 등) 모두에서 호출됩니다.
  console.log(`[LOG] 🕸️ Web (Compiler): JS 코드 생성 시작 (시작 타입: ${startNodeType})...`);

  if (nodes.length === 0) {
    // [주석] 서브-그래프가 비어있는 것은 오류가 아님.
    return '';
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
    // ... (V15.9.1과 동일) ...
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
          throw new Error(`[E102][NODE_ID:${node.id}] '${type}' 노드에서는 데이터를 가져올 수 없습니다.`);
        }
      } else {
        // [주석] V18.0: 이 오류는 이제 메인 캔버스와 서브-캔버스 모두에서 발생 가능
        throw new Error(`[E101][NODE_ID:${node.id}] '${placeholder}'가 사용되었지만, 해당 핸들에 데이터가 연결되지 않았습니다.`);
      }
    }
    return resolvedTemplate;
  };

  // [V15.9.2] 정적 값 해석 헬퍼 (단순 값 노드 용) (변경 없음)
  const resolveStaticValue = (node: Node, template: string | undefined): string => {
    // ... (V15.9.2와 동일) ...
    const staticValue = String(template || 'undefined');
    const placeholders = staticValue.match(/input_\d+/g);
    if (placeholders && placeholders.length > 0) {
      throw new Error(`[E101][NODE_ID:${node.id}] '${placeholders[0]}'가 사용되었지만, 해당 핸들에 데이터가 연결되지 않았습니다.`);
    }
    return staticValue;
  }


  // --- V11 1차 순회: 데이터 출력 맵 생성 (V17.1과 동일) ---
  try {
    for (const node of nodes) {
      if (node.type === 'variableNode' || node.type === 'arrayCreateNode') {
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
        // [수정 V18.0] 'input'과 'bodyInput'은 동일하게 아무 코드도 생성하지 않음
        case 'input':
        case 'bodyInput':
          break; 
        
        // (V17.1과 동일 - 생략)
        case 'arrayCreateNode':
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
            varValue = resolveStaticValue(currentNode, currentNode.data.value);
          }
          jsCode += `let ${varName} = ${varValue};\n`;
          break;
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
            assignVarValue = resolveInputs(currentNode, currentNode.data.value || 'null');
          }
          jsCode += `${assignVarName} = ${assignVarValue};\n`;
          break;
        case 'operationNode':
          const outputVar = currentNode.data.outputVar || 'result';
          const expression = resolveInputs(currentNode, currentNode.data.expression || '');
          jsCode += `let ${outputVar} = ${expression};\n`;
          break;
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
            printValue = resolveStaticValue(currentNode, currentNode.data.expression);
          }
          jsCode += `__output.push(${printValue});\n`;
          break;

        // [수정 V18.0] 'ifNode' (컴파일 로직은 아직 미구현)
        case 'ifNode':
          const condition = resolveInputs(currentNode, currentNode.data.condition || 'true');
          jsCode += `if (${condition}) {\n`;
          
          // [주석] V18.1: 여기에 'ifNode'의 'True' 서브-그래프를 컴파일하는
          // 재귀 호출 로직이 추가되어야 합니다.
          
          jsCode += `} else {\n`;
          
          // [주석] V18.1: 여기에 'ifNode'의 'False' 서브-그래프를 컴파일하는
          // 재귀 호출 로직이 추가되어야 합니다.
          
          jsCode += `}\n`;
          break;

        // [수정 V18.0] 'repeatNode' (서브-그래프 재귀 컴파일 구현)
        case 'repeatNode':
          // 1. 'for' 루프 래퍼(Wrapper) 생성 (V17.1과 동일)
          let iterationsValue = '';
          const repeat_dataIn1_SourceId = dataConnections.get(`${currentNode.id}/data_in_1`);
          if (repeat_dataIn1_SourceId) {
            iterationsValue = dataOutputs.get(repeat_dataIn1_SourceId);
             if (iterationsValue === undefined) {
              const sourceNode = nodeMap.get(repeat_dataIn1_SourceId);
              throw new Error(`[E102][NODE_ID:${currentNode.id}] '${sourceNode?.type || '알 수 없는'}' 노드에서 데이터를 가져올 수 없습니다.`);
            }
          } else {
            iterationsValue = resolveStaticValue(currentNode, currentNode.data.iterations);
          }
          const safeIterations = `parseInt(${iterationsValue}, 10) || 0`;
          jsCode += `for (let _i_ = 0; _i_ < ${safeIterations}; _i_++) {\n`;
          
          // 2. [추가 V18.0] 서브-그래프 컴파일
          const subNodes = currentNode.data.subgraph?.nodes || [];
          const subEdges = currentNode.data.subgraph?.edges || [];

          if (subNodes.length > 0) {
            // 'generateJavaScriptCode'를 재귀 호출합니다.
            // [중요] 서브-그래프의 시작 노드 타입('bodyInput')을 전달합니다.
            const subgraphCode = generateJavaScriptCode(subNodes, subEdges, 'bodyInput');
            
            // 3. [추가 V18.0] 서브-코드를 들여쓰기하여 삽입
            jsCode += indentCode(subgraphCode);
          }
          
          jsCode += `}\n`;
          break;
        
        // (V17.0과 동일 - 생략)
        case 'arrayPushNode':
          const pushTemplate = `${currentNode.data.arrayVar || 'input_1'}.push(${currentNode.data.valueExpr || 'input_2'})`;
          const pushExpression = resolveInputs(currentNode, pushTemplate);
          jsCode += `${pushExpression};\n`;
          break;
        case 'arraySetNode':
          const setTemplate = `${currentNode.data.arrayVar || 'input_1'}[${currentNode.data.indexExpr || 'input_2'}] = ${currentNode.data.valueExpr || 'input_3'}`;
          const setExpression = resolveInputs(currentNode, setTemplate);
          jsCode += `${setExpression};\n`;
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

  // --- V11 실행 ---
  try {
    // [수정 V18.0] 'startNodeType'을 기반으로 시작 노드를 찾습니다.
    const startNode = nodes.find(n => n.type === startNodeType);
    
    if (!startNode) {
      if (startNodeType === 'input') {
        return '// 시작(input) 노드를 찾거나 노드를 연결해야 합니다.';
      } else {
        // [주석] 서브-그래프의 시작 노드(예: 'bodyInput')가 없는 경우.
        // 이것은 빈 서브-그래프이므로 오류가 아닙니다.
        return ''; 
      }
    }
    
    const finalCode = buildCodeRecursive(startNode).trim();
    if (finalCode === "" && startNodeType === 'input') {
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