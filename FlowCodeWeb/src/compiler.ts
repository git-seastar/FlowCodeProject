/**
 * @file src/compiler.ts
 * @description (V19.5 - IfNode 로직 수정)
 * [버그 수정] 'ifNode' 컴파일 시 'ifInput' 변수에 '조건 결과(Boolean)'가 아닌
 * '입력 값(Value)'이 저장되도록 수정합니다.
 * 이제 서브-캔버스 내부에서 'TrueInput'/'FalseInput'을 통해
 * 부모 노드에 연결된 원래 데이터 값에 접근할 수 있습니다.
 */

// React Flow의 타입을 직접 import합니다.
import type { Node, Edge } from 'reactflow';

// [V18.0] 서브-그래프 코드 들여쓰기 헬퍼
const indentCode = (code: string, indent = '  '): string => {
  return code.split('\n').map(line => line ? indent + line : '').join('\n');
};


/**
 * 메인 컴파일 함수 (V18.0-Step8과 동일)
 */
export const generateJavaScriptCode = (
  nodes: Node[], 
  allEdges: Edge[],
  startNodeType: string = 'input'
): string => {
  console.log(`[LOG] 🕸️ Web (Compiler): JS 코드 생성 시작 (시작 타입: ${startNodeType})...`);

  if (nodes.length === 0) {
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
  
  // --- V11 헬퍼 함수: 데이터 입력값 해석 (표현식 용) (V19.2 유지) ---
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
          throw new Error(`[E102][NODE_ID:${node.id}] '${type}' 노드에서는 데이터를 가져올 수 없습니다.`);
        }
      } else {
        // [V19.2] 안전한 undefined 치환
        resolvedTemplate = resolvedTemplate.replace(placeholder, 'undefined');
      }
    }
    return resolvedTemplate;
  };

  // [V19.2] 정적 값 해석 헬퍼 (V19.2 유지)
  const resolveStaticValue = (node: Node, template: string | undefined): string => {
    const staticValue = String(template || 'undefined');
    const placeholders = staticValue.match(/input_\d+/g);
    
    if (placeholders && placeholders.length > 0) {
      return 'undefined';
    }
    return staticValue;
  }


  // --- 1차 순회: 데이터 출력 맵 생성 (V19.4와 동일) ---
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
      else if (node.type === 'bodyInput') {
        dataOutputs.set(node.id, 'loopIndex'); 
      }
      // [V19.4] True/False Input -> 'ifInput' 출력
      else if (node.type === 'trueInput' || node.type === 'falseInput') {
        dataOutputs.set(node.id, 'ifInput');
      }
    }
  } catch (error: any) {
    console.error("[LOG] 🕸️ Web (Compiler): 1st Pass 오류", error);
    return `// 데이터 맵 생성 중 오류가 발생했습니다:\n// ${error.message}`;
  }
  
  // --- 2차 순회: JavaScript 코드 재귀 생성 ---
  const buildCodeRecursive = (currentNode: Node): string => {
    if (!currentNode) return "";
    let jsCode = ""; 

    try {
      switch (currentNode.type) {
        case 'input':
        case 'bodyInput':
        case 'trueInput':
        case 'falseInput':
          break; 
        
        // (V19.2와 동일 - 생략)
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

        // [수정 V19.5] 'ifNode' 로직 수정
        case 'ifNode':
          // 1. 'ifInput' 변수에 들어갈 '값(Value)' 찾기
          let ifInputValue = 'undefined';
          const ifInputSourceId = dataConnections.get(`${currentNode.id}/data_in_1`);
          if (ifInputSourceId) {
            // 연결된 변수명 가져오기 (예: 'myVar')
            ifInputValue = dataOutputs.get(ifInputSourceId) || 'undefined';
          }

          // 2. 조건식 해석 (예: 'myVar > 10')
          const conditionExpr = resolveInputs(currentNode, currentNode.data.condition || 'true');
          
          jsCode += `{\n`; // 스코프 블록 시작
          // [수정] 'ifInput'에 조건 결과가 아닌 '입력 값'을 할당
          jsCode += `  let ifInput = ${ifInputValue};\n`;
          
          // [수정] 'if' 문에는 원래 조건식을 사용
          jsCode += `  if (${conditionExpr}) {\n`;
          
          // 3. True 서브-그래프 컴파일
          const subNodes = currentNode.data.subgraph?.nodes || [];
          const subEdges = currentNode.data.subgraph?.edges || [];
          if (subNodes.length > 0) {
            const trueCode = generateJavaScriptCode(subNodes, subEdges, 'trueInput');
            jsCode += indentCode(trueCode, '    '); 
          }
          
          jsCode += `  } else {\n`;
          
          // 4. False 서브-그래프 컴파일
          if (subNodes.length > 0) {
            const falseCode = generateJavaScriptCode(subNodes, subEdges, 'falseInput');
            jsCode += indentCode(falseCode, '    ');
          }

          jsCode += `  }\n`;
          jsCode += `}\n`; // 스코프 블록 끝
          break;

        // (V18.0-Step9와 동일)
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
            iterationsValue = resolveStaticValue(currentNode, currentNode.data.iterations);
          }
          const safeIterations = `parseInt(${iterationsValue}, 10) || 0`;
          jsCode += `for (let loopIndex = 0; loopIndex < ${safeIterations}; loopIndex++) {\n`;
          const repeatSubNodes = currentNode.data.subgraph?.nodes || [];
          const repeatSubEdges = currentNode.data.subgraph?.edges || [];
          if (repeatSubNodes.length > 0) {
            const subgraphCode = generateJavaScriptCode(repeatSubNodes, repeatSubEdges, 'bodyInput');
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

  // --- V11 실행 (V18.0-Step8과 동일) ---
  try {
    const startNode = nodes.find(n => n.type === startNodeType);
    if (!startNode) {
      if (startNodeType === 'input') {
        return '// 시작(input) 노드를 찾거나 노드를 연결해야 합니다.';
      } else {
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