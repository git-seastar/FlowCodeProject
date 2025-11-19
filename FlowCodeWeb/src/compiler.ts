/**
 * @file src/compiler.ts
 * @description (V22.2 - Void 반환 최적화)
 * [수정] 'functionReturnNode' 컴파일 시, 반환값이 없거나('undefined')
 * 빈 문자열인 경우 'return;' (Void) 코드를 생성하도록 개선합니다.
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
  console.log(`[LOG] 🕸️ Web (Compiler): JS 코드 생성 시작 (시작 타입: ${startNodeType})...`);

  if (nodes.length === 0) return '';

  const nodeMap = new Map(nodes.map(node => [node.id, node]));
  
  const dataOutputs = new Map<string, string>(); 
  const inputEdges = new Map<string, Edge>(); 
  const dataEdges = allEdges.filter(edge => edge.data?.flowType === 'dataFlow');
  for (const edge of dataEdges) {
    if (edge.target && edge.targetHandle) {
      inputEdges.set(`${edge.target}/${edge.targetHandle}`, edge);
    }
  }

  const codeEdgesBySource = new Map<string, Edge[]>();
  const codeEdges = allEdges.filter(edge => edge.data?.flowType === 'codeFlow');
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
    if (placeholders && placeholders.length > 0) {
      return 'undefined'; 
    }
    return staticValue;
  }

  let functionDefinitionsCode = '';
  if (startNodeType === 'input') { 
    const functionNodes = nodes.filter(n => n.type === 'functionDefineNode');
    for (const funcNode of functionNodes) {
      const funcName = funcNode.data.funcName || 'myFunc';
      const params = funcNode.data.params || '';
      // [V21.6] 주석 제거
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
  
  const buildCodeRecursive = (currentNode: Node): string => {
    if (!currentNode) return "";
    let jsCode = ""; 
    try {
      switch (currentNode.type) {
        case 'input': case 'bodyInput': case 'trueInput': case 'falseInput': case 'functionStart':
          break; 
        case 'arrayCreateNode': case 'variableNode':
          const varName = currentNode.data.varName || 'var';
          let varValue = '';
          const varEdge = inputEdges.get(`${currentNode.id}/data_in_1`);
          if (varEdge) {
            varValue = dataOutputs.get(varEdge.source) || 'undefined';
             if (varValue === 'undefined' && nodeMap.get(varEdge.source)?.type === 'functionStart') {
                varValue = varEdge.sourceHandle?.replace('data_out_', '') || 'undefined';
             }
          } else {
            varValue = resolveStaticValue(currentNode, currentNode.data.value);
          }
          jsCode += `let ${varName} = ${varValue};\n`;
          break;
        case 'assignNode':
          const assignVarName = currentNode.data.varName || 'variable';
          let assignVarValue = '';
          const assignEdge = inputEdges.get(`${currentNode.id}/data_in_1`);
          if (assignEdge) {
             const sourceNode = nodeMap.get(assignEdge.source);
             if (sourceNode?.type === 'functionStart') {
                assignVarValue = assignEdge.sourceHandle?.replace('data_out_', '') || 'undefined';
             } else {
                assignVarValue = dataOutputs.get(assignEdge.source) || 'undefined';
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
          const printEdge = inputEdges.get(`${currentNode.id}/data_in_1`);
          if (printEdge) {
            const sourceNode = nodeMap.get(printEdge.source);
            if (sourceNode?.type === 'functionStart') {
                printValue = printEdge.sourceHandle?.replace('data_out_', '') || 'undefined';
            } else {
                printValue = dataOutputs.get(printEdge.source) || 'undefined';
            }
          } else {
            printValue = resolveStaticValue(currentNode, currentNode.data.expression);
          }
          jsCode += `__output.push(${printValue});\n`;
          break;
        case 'ifNode':
          let ifInputValue = 'undefined';
          const ifEdge = inputEdges.get(`${currentNode.id}/data_in_1`);
          if (ifEdge) {
            const sourceNode = nodeMap.get(ifEdge.source);
            if (sourceNode?.type === 'functionStart') {
              ifInputValue = ifEdge.sourceHandle?.replace('data_out_', '') || 'undefined';
            } else {
              ifInputValue = dataOutputs.get(ifEdge.source) || 'undefined';
            }
          }
          const conditionExpr = resolveInputs(currentNode, currentNode.data.condition || 'true');
          jsCode += `{\n  let ifInput = ${ifInputValue};\n  if (${conditionExpr}) {\n`;
          const ifSubNodes = currentNode.data.subgraph?.nodes || [];
          const ifSubEdges = currentNode.data.subgraph?.edges || [];
          if (ifSubNodes.length > 0) {
            const trueCode = generateJavaScriptCode(ifSubNodes, ifSubEdges, 'trueInput');
            jsCode += indentCode(trueCode, '    '); 
          }
          jsCode += `  } else {\n`;
          if (ifSubNodes.length > 0) {
            const falseCode = generateJavaScriptCode(ifSubNodes, ifSubEdges, 'falseInput');
            jsCode += indentCode(falseCode, '    ');
          }
          jsCode += `  }\n}\n`;
          break;
        case 'repeatNode':
          let iterationsValue = '';
          const repeatEdge = inputEdges.get(`${currentNode.id}/data_in_1`);
          if (repeatEdge) {
            const sourceNode = nodeMap.get(repeatEdge.source);
            if (sourceNode?.type === 'functionStart') {
              iterationsValue = repeatEdge.sourceHandle?.replace('data_out_', '') || '0';
            } else {
              iterationsValue = dataOutputs.get(repeatEdge.source) || '0';
            }
          } else {
            iterationsValue = resolveStaticValue(currentNode, currentNode.data.iterations);
          }
          const safeIterations = `parseInt(${iterationsValue}, 10) || 0`;
          jsCode += `for (let loopIndex = 0; loopIndex < ${safeIterations}; loopIndex++) {\n`;
          const repNodes = currentNode.data.subgraph?.nodes || [];
          const repEdges = currentNode.data.subgraph?.edges || [];
          if (repNodes.length > 0) {
            const subgraphCode = generateJavaScriptCode(repNodes, repEdges, 'bodyInput');
            jsCode += indentCode(subgraphCode);
          }
          jsCode += `}\n`;
          break;
        case 'arrayPushNode':
          const pushTemplate = `${currentNode.data.arrayVar || 'input_1'}.push(${currentNode.data.valueExpr || 'input_2'})`;
          jsCode += `${resolveInputs(currentNode, pushTemplate)};\n`;
          break;
        case 'arraySetNode':
          const setTemplate = `${currentNode.data.arrayVar || 'input_1'}[${currentNode.data.indexExpr || 'input_2'}] = ${currentNode.data.valueExpr || 'input_3'}`;
          jsCode += `${resolveInputs(currentNode, setTemplate)};\n`;
          break;
        case 'functionCallNode':
          const funcName = currentNode.data.funcName || 'myFunc';
          const args = resolveInputs(currentNode, currentNode.data.args || '');
          const callOutput = currentNode.data.outputVar;
          if (callOutput) jsCode += `let ${callOutput} = ${funcName}(${args});\n`;
          else jsCode += `${funcName}(${args});\n`;
          break;

        // [수정 V22.2] Void 반환 최적화
        case 'functionReturnNode':
          const returnValue = resolveInputs(currentNode, currentNode.data.expression || '');
          if (!returnValue || returnValue === 'undefined') {
            jsCode += `return;\n`; // 값이 없으면 그냥 return;
          } else {
            jsCode += `return ${returnValue};\n`;
          }
          break;

        default: break;
      }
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