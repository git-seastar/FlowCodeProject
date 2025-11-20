/**
 * @file src/compiler.ts
 * @description (V25.2 - 컴파일러 안정화)
 * [수정] 엣지 필터링 조건을 완화합니다. 'edge.data.flowType'이 없더라도
 * 'sourceHandle'이 'code_'로 시작하면 코드 흐름으로 간주합니다.
 * [수정] 'getNextNode' 로직을 강화하여 연결을 더 확실하게 찾습니다.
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
  // console.log(`[Compiler] Nodes: ${nodes.length}, Edges: ${allEdges.length}`);

  if (nodes.length === 0) return '';

  const nodeMap = new Map(nodes.map(node => [node.id, node]));
  const dataOutputs = new Map<string, string>(); 
  const inputEdges = new Map<string, Edge>(); 

  // 1. 데이터 흐름 분석 (Data Flow)
  // 조건: data.flowType === 'dataFlow' 또는 핸들 이름이 'data_'로 시작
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

  // 2. 코드 흐름 분석 (Code Flow)
  const codeEdgesBySource = new Map<string, Edge[]>();
  
  // [수정] 필터링 조건 완화: 명시적 타입이 없어도 핸들 이름으로 추론
  const codeEdges = allEdges.filter(edge => 
    edge.data?.flowType === 'codeFlow' || 
    edge.sourceHandle === 'code_out' || 
    edge.sourceHandle === 'code_out_true' ||
    edge.sourceHandle === 'code_out_false' ||
    edge.sourceHandle === 'code_out_join' ||
    edge.targetHandle === 'code_in'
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
    
    // [수정] 정확히 일치하는 핸들 찾기
    const edge = edges.find(e => e.sourceHandle === sourceHandle);
    
    if (!edge) return undefined;
    return nodeMap.get(edge.target);
  };
  
  // ... (resolveInputs, resolveStaticValue, 1차 순회, Pass 0 등 기존 로직은 V25.0과 동일) ...
  // (파일이 너무 길어지므로 변경 없는 부분은 생략하고 핵심 변경점만 적용합니다.
  //  사용자님 파일의 기존 로직을 그대로 두시면 됩니다.)
  
  // (여기서부터는 V25.0 코드와 동일합니다. 위에서 수정한 '1. 데이터 흐름'과 '2. 코드 흐름' 
  //  분석 부분만 교체해주시면 됩니다.)

  // [편의를 위해 전체 코드 다시 제공]
  
  try {
    for (const node of nodes) {
      if (['variableNode', 'arrayCreateNode', 'assignNode'].includes(node.type || '')) {
        dataOutputs.set(node.id, node.data.varName || 'var');
      } else if (['operationNode', 'arrayGetNode'].includes(node.type || '')) {
        dataOutputs.set(node.id, node.data.outputVar || 'result');
      } else if (node.type === 'bodyInput') {
        dataOutputs.set(node.id, 'loopIndex'); 
      } else if (['trueInput', 'falseInput'].includes(node.type || '')) {
        dataOutputs.set(node.id, 'ifInput');
      }
    }
  } catch (error: any) {
    return `// 1차 순회 오류: ${error.message}`;
  }

  const resolveInputs = (node: Node, template: string): string => {
    let resolvedTemplate = template;
    const placeholders = template.match(/input_\d+/g) || [];
    for (const placeholder of placeholders) {
      const handleId = `data_in_${placeholder.split('_')[1]}`;
      const edge = inputEdges.get(`${node.id}/${handleId}`);
      if (edge) {
        const sourceNode = nodeMap.get(edge.source);
        let inputVarName: string | undefined;
        if (sourceNode?.type === 'functionStart') {
          if (edge.sourceHandle?.startsWith('data_out_')) {
             inputVarName = edge.sourceHandle.replace('data_out_', '');
          }
        } else {
          inputVarName = dataOutputs.get(edge.source);
        }
        if (inputVarName) {
          resolvedTemplate = resolvedTemplate.replace(placeholder, inputVarName);
        } else {
          throw new Error(`[E102][NODE_ID:${node.id}] 데이터를 가져올 수 없습니다.`);
        }
      } else {
        resolvedTemplate = resolvedTemplate.replace(placeholder, 'undefined');
      }
    }
    return resolvedTemplate;
  };

  const resolveStaticValue = (node: Node, template: string | undefined): string => {
    const staticValue = String(template || 'undefined');
    const placeholders = staticValue.match(/input_\d+/g);
    if (placeholders && placeholders.length > 0) return 'undefined'; 
    return staticValue;
  }

  let functionDefinitionsCode = '';
  if (startNodeType === 'input') { 
    const functionNodes = nodes.filter(n => n.type === 'functionDefineNode');
    for (const funcNode of functionNodes) {
      const funcName = funcNode.data.funcName || 'myFunc';
      const params = funcNode.data.params || '';
      functionDefinitionsCode += `function ${funcName}(${params}) {\n`;
      const subNodes = funcNode.data.subgraph?.nodes || [];
      const subEdges = funcNode.data.subgraph?.edges || [];
      if (subNodes.length > 0) {
        const bodyCode = generateJavaScriptCode(subNodes, subEdges, 'functionStart');
        functionDefinitionsCode += indentCode(bodyCode);
      }
      functionDefinitionsCode += `}\n\n`;
    }
  }
  
  const strategies: Record<string, (node: Node) => string> = {
    input: () => '', bodyInput: () => '', trueInput: () => '', falseInput: () => '', functionStart: () => '',

    variableNode: (node) => {
      const varName = node.data.varName || 'var';
      let varValue = '';
      const varEdge = inputEdges.get(`${node.id}/data_in_1`);
      if (varEdge) {
        varValue = dataOutputs.get(varEdge.source) || 'undefined';
         if (varValue === 'undefined' && nodeMap.get(varEdge.source)?.type === 'functionStart') {
            varValue = varEdge.sourceHandle?.replace('data_out_', '') || 'undefined';
         }
      } else {
        varValue = resolveStaticValue(node, node.data.value);
      }
      return `let ${varName} = ${varValue};\n`;
    },
    arrayCreateNode: (node) => {
      const varName = node.data.varName || 'arr';
      const count = node.data.inputCount || 0;
      if (count > 0) {
        const elements: string[] = [];
        for (let i = 0; i < count; i++) {
          const edge = inputEdges.get(`${node.id}/data_in_${i}`);
          let val = 'undefined';
          if (edge) {
             const sourceNode = nodeMap.get(edge.source);
             if (sourceNode?.type === 'functionStart') {
                val = edge.sourceHandle?.replace('data_out_', '') || 'undefined';
             } else {
                val = dataOutputs.get(edge.source) || 'undefined';
             }
          }
          elements.push(val);
        }
        return `let ${varName} = [${elements.join(', ')}];\n`;
      } else {
        const varValue = resolveStaticValue(node, node.data.value);
        return `let ${varName} = ${varValue};\n`;
      }
    },
    assignNode: (node) => {
      const assignVarName = node.data.varName || 'variable';
      let assignVarValue = '';
      const assignEdge = inputEdges.get(`${node.id}/data_in_1`);
      if (assignEdge) {
         const sourceNode = nodeMap.get(assignEdge.source);
         if (sourceNode?.type === 'functionStart') {
            assignVarValue = assignEdge.sourceHandle?.replace('data_out_', '') || 'undefined';
         } else {
            assignVarValue = dataOutputs.get(assignEdge.source) || 'undefined';
         }
      } else {
        assignVarValue = resolveInputs(node, node.data.value || 'null');
      }
      return `${assignVarName} = ${assignVarValue};\n`;
    },
    operationNode: (node) => {
      const outputVar = node.data.outputVar || 'result';
      const expression = resolveInputs(node, node.data.expression || '');
      return `let ${outputVar} = ${expression};\n`;
    },
    printNode: (node) => {
      let printValue = '';
      const printEdge = inputEdges.get(`${node.id}/data_in_1`);
      if (printEdge) {
        const sourceNode = nodeMap.get(printEdge.source);
        if (sourceNode?.type === 'functionStart') {
            printValue = printEdge.sourceHandle?.replace('data_out_', '') || 'undefined';
        } else {
            printValue = dataOutputs.get(printEdge.source) || 'undefined';
        }
      } else {
        printValue = resolveStaticValue(node, node.data.expression);
      }
      return `__output.push(${printValue});\n`;
    },
    ifNode: (node) => {
      let ifInputValue = 'undefined';
      const ifEdge = inputEdges.get(`${node.id}/data_in_1`);
      if (ifEdge) {
        const sourceNode = nodeMap.get(ifEdge.source);
        if (sourceNode?.type === 'functionStart') {
          ifInputValue = ifEdge.sourceHandle?.replace('data_out_', '') || 'undefined';
        } else {
          ifInputValue = dataOutputs.get(ifEdge.source) || 'undefined';
        }
      }
      const conditionExpr = resolveInputs(node, node.data.condition || 'true');
      let code = `{\n  let ifInput = ${ifInputValue};\n  if (${conditionExpr}) {\n`;
      const subNodes = node.data.subgraph?.nodes || [];
      const subEdges = node.data.subgraph?.edges || [];
      if (subNodes.length > 0) {
        const trueCode = generateJavaScriptCode(subNodes, subEdges, 'trueInput');
        code += indentCode(trueCode, '    '); 
      }
      code += `  } else {\n`;
      if (subNodes.length > 0) {
        const falseCode = generateJavaScriptCode(subNodes, subEdges, 'falseInput');
        code += indentCode(falseCode, '    ');
      }
      code += `  }\n}\n`;
      return code;
    },
    repeatNode: (node) => {
      let iterationsValue = '';
      const repeatEdge = inputEdges.get(`${node.id}/data_in_1`);
      if (repeatEdge) {
        const sourceNode = nodeMap.get(repeatEdge.source);
        if (sourceNode?.type === 'functionStart') {
          iterationsValue = repeatEdge.sourceHandle?.replace('data_out_', '') || '0';
        } else {
          iterationsValue = dataOutputs.get(repeatEdge.source) || '0';
        }
      } else {
        iterationsValue = resolveStaticValue(node, node.data.iterations);
      }
      const safeIterations = `parseInt(${iterationsValue}, 10) || 0`;
      let code = `for (let loopIndex = 0; loopIndex < ${safeIterations}; loopIndex++) {\n`;
      const repNodes = node.data.subgraph?.nodes || [];
      const repEdges = node.data.subgraph?.edges || [];
      if (repNodes.length > 0) {
        const subgraphCode = generateJavaScriptCode(repNodes, repEdges, 'bodyInput');
        code += indentCode(subgraphCode);
      }
      code += `}\n`;
      return code;
    },
    arrayModifyNode: (node) => {
      const action = node.data.action || 'push';
      if (action === 'push') {
        const pushTemplate = `${node.data.arrayVar || 'input_1'}.push(${node.data.valueExpr || 'input_2'})`;
        return `${resolveInputs(node, pushTemplate)};\n`;
      } else {
        const setTemplate = `${node.data.arrayVar || 'input_1'}[${node.data.indexExpr || 'input_2'}] = ${node.data.valueExpr || 'input_3'}`;
        return `${resolveInputs(node, setTemplate)};\n`;
      }
    },
    arrayGetNode: (node) => {
      const getArr = resolveInputs(node, node.data.arrayVar || 'input_1');
      const getIdx = resolveInputs(node, node.data.indexExpr || 'input_2');
      const getOut = node.data.outputVar || 'result';
      return `let ${getOut} = ${getArr}[${getIdx}];\n`;
    },
    functionCallNode: (node) => {
      const funcName = node.data.funcName || 'myFunc';
      const args = resolveInputs(node, node.data.args || '');
      const callOutput = node.data.outputVar;
      if (callOutput) return `let ${callOutput} = ${funcName}(${args});\n`;
      else return `${funcName}(${args});\n`;
    },
    functionReturnNode: (node) => {
      const returnValue = resolveInputs(node, node.data.expression || '');
      if (!returnValue || returnValue === 'undefined') return `return;\n`;
      else return `return ${returnValue};\n`;
    },
    functionDefineNode: () => '', 
  };
  
  const buildCodeRecursive = (currentNode: Node): string => {
    if (!currentNode) return "";
    let jsCode = ""; 
    try {
      const strategy = strategies[currentNode.type || ''];
      if (strategy) jsCode += strategy(currentNode);
    } catch (error: any) {
       if (String(error.message).startsWith('[E')) throw error;
       else throw new Error(`[E999][NODE_ID:${currentNode.id}] ${error.message}`);
    }

    let nextNode: Node | undefined;
    if (currentNode.type === 'ifNode' || currentNode.type === 'repeatNode' || currentNode.type === 'functionDefineNode') {
      nextNode = getNextNode(currentNode.id, 'code_out_join');
    } else {
      nextNode = getNextNode(currentNode.id, 'code_out');
    }
    
    if (nextNode) jsCode += buildCodeRecursive(nextNode);
    return jsCode;
  };

  try {
    const startNode = nodes.find(n => n.type === startNodeType);
    if (!startNode) {
      return startNodeType === 'input' ? '// 시작(input) 노드를 찾거나 노드를 연결해야 합니다.' : '';
    }
    const finalCode = buildCodeRecursive(startNode).trim();
    return functionDefinitionsCode + finalCode;
  } catch (error: any) {
    if (error.message.startsWith('[E')) throw error;
    return `// 코드 생성 중 오류가 발생했습니다:\n// ${error.message}`;
  }
};