/**
 * @file src/compiler.ts
 * @version V28.4-Type-Fix
 * @description [Fix] 'Parameter p implicitly has an any type' 오류 완벽 수정.
 * - 모든 map/forEach 콜백에 (p: string) 타입 명시.
 * - 변수명 충돌 방지(toSafeName) 로직 포함.
 */
import type { Node, Edge } from 'reactflow';

const indentCode = (code: string, indent = '  '): string => {
  return code.split('\n').map(line => line ? indent + line : '').join('\n');
};

const toSafeName = (name: string): string => {
  if (!name) return 'undefined';
  return `usr_${name.trim()}`;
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

  const codeEdgesBySource = new Map<string, Edge[]>();
  const codeEdges = allEdges.filter(edge => 
    edge.data?.flowType === 'codeFlow' || 
    edge.sourceHandle?.startsWith('code_') || 
    edge.sourceHandle?.startsWith('loop_')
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
  
  // 2. 변수 및 출력값 맵핑
  for (const node of nodes) {
    if (['variableNode', 'arrayCreateNode', 'assignNode'].includes(node.type || '')) {
      dataOutputs.set(node.id, toSafeName(node.data.varName || 'var'));
    } 
    else if (['operationNode', 'arrayGetNode', 'functionCallNode'].includes(node.type || '')) {
      if (node.type === 'operationNode' && !node.data.outputVar) {
         // 인라인 연산은 스킵
      } else {
         dataOutputs.set(node.id, toSafeName(node.data.outputVar || 'result'));
      }
    } 
    // [Fix] 함수 파라미터 맵핑 시 타입 명시
    else if (node.type === 'functionStart') {
        const paramsStr = node.data.params as string || '';
        const params = paramsStr.split(',').map((p: string) => p.trim());
        params.forEach((p: string) => {
          if (p) dataOutputs.set(`${node.id}_${p}`, toSafeName(p));
        });
    }
  }

  const resolveValue = (node: Node, handleIndex: number, manualValue: string): string => {
    const handleId = `data_in_${handleIndex}`;
    const edge = inputEdges.get(`${node.id}/${handleId}`);
    
    if (edge) {
      const sourceNode = nodeMap.get(edge.source);
      if (sourceNode?.type === 'functionStart' && edge.sourceHandle?.startsWith('data_out_')) {
         const rawParam = edge.sourceHandle.replace('data_out_', '');
         return toSafeName(rawParam);
      }
      const inputVarName = dataOutputs.get(edge.source);
      if (inputVarName) return inputVarName;
    }
    return manualValue || '0';
  };

  const resolveInputs = (node: Node, template: string): string => {
    let resolvedTemplate = template;
    const placeholders = template.match(/input_\d+/g) || [];
    for (const placeholder of placeholders) {
      const idx = parseInt(placeholder.split('_')[1], 10);
      const val = resolveValue(node, idx, ''); 
      resolvedTemplate = resolvedTemplate.replace(placeholder, val !== '0' ? val : 'undefined');
    }
    return resolvedTemplate;
  };

  const resolveConditionBuilder = (node: Node): string => {
    const processManual = (val: string) => {
       if (!val) return '0';
       if (!isNaN(Number(val)) || val.startsWith('"') || val.startsWith("'")) return val;
       return toSafeName(val);
    };

    const getFinalVal = (idx: number, manual: string) => {
        const edge = inputEdges.get(`${node.id}/data_in_${idx}`);
        if (edge) return resolveValue(node, idx, ''); 
        return processManual(manual);
    };

    const finalLeft = getFinalVal(1, node.data.conditionLeft);
    const finalRight = getFinalVal(2, node.data.conditionRight);
    
    return `${finalLeft} ${node.data.conditionOp || '>'} ${finalRight}`;
  };

  // --- 3. 재귀 컴파일 ---
  const buildCodeRecursive = (currentNode: Node, stopAt?: { nodeId: string, handleId: string }): string => {
    if (!currentNode) return "";
    let jsCode = "";

    switch (currentNode.type) {
      case 'input': break;
      case 'joinNode': break; 
      case 'functionStart': break;
      case 'breakNode': return "break;\n"; 

      case 'variableNode':
        jsCode += `let ${toSafeName(currentNode.data.varName || 'var')} = ${resolveInputs(currentNode, currentNode.data.value)};\n`;
        break;
      case 'assignNode':
        jsCode += `${toSafeName(currentNode.data.varName || 'var')} = ${resolveValue(currentNode, 1, currentNode.data.value)};\n`;
        break;
      case 'printNode':
        jsCode += `__output.push(${resolveInputs(currentNode, currentNode.data.expression)});\n`;
        break;
      case 'operationNode':
        const outputVar = toSafeName(currentNode.data.outputVar || 'result');
        const left = resolveValue(currentNode, 1, currentNode.data.opLeft || '0');
        const right = resolveValue(currentNode, 2, currentNode.data.opRight || '0');
        const op = currentNode.data.op || '+';
        jsCode += `let ${outputVar} = ${left} ${op} ${right};\n`;
        break;
      
      case 'arrayCreateNode':
        jsCode += `let ${toSafeName(currentNode.data.varName || 'arr')} = ${currentNode.data.inputCount > 0 ? '[]' : currentNode.data.value};\n`;
        break;
      case 'arrayModifyNode':
        const action = currentNode.data.action || 'push';
        if(action === 'push') jsCode += `${toSafeName(currentNode.data.arrayVar)}.push(${resolveInputs(currentNode, currentNode.data.valueExpr)});\n`;
        else jsCode += `${toSafeName(currentNode.data.arrayVar)}[${resolveInputs(currentNode, currentNode.data.indexExpr)}] = ${resolveInputs(currentNode, currentNode.data.valueExpr)};\n`;
        break;
      case 'arrayGetNode':
        jsCode += `let ${toSafeName(currentNode.data.outputVar || 'item')} = ${toSafeName(currentNode.data.arrayVar)}[${resolveInputs(currentNode, currentNode.data.indexExpr)}];\n`;
        break;

      case 'functionReturnNode':
        jsCode += `return ${resolveInputs(currentNode, currentNode.data.expression)};\n`;
        break;
      case 'functionCallNode':
        const args = resolveInputs(currentNode, currentNode.data.args || '');
        const funcName = toSafeName(currentNode.data.funcName || 'myFunc');
        if(currentNode.data.outputVar) jsCode += `let ${toSafeName(currentNode.data.outputVar)} = ${funcName}(${args});\n`;
        else jsCode += `${funcName}(${args});\n`;
        break;
      
      case 'whileNode': {
        const condition = resolveConditionBuilder(currentNode);
        const guardName = `__loopGuard_${currentNode.id.replace(/[^a-zA-Z0-9]/g, '')}`;
        jsCode += `let ${guardName} = 0;\n`;
        jsCode += `while (${condition}) {\n`;
        jsCode += `  if (++${guardName} > 1000) { throw new Error("무한 루프 감지!"); }\n`;
        
        const startNode = getNextNode(currentNode.id, 'code_loop_start');
        if (startNode) jsCode += indentCode(buildCodeRecursive(startNode, { nodeId: currentNode.id, handleId: 'code_loop_return' }));
        jsCode += `}\n`;
        
        const exitNode = getNextNode(currentNode.id, 'code_loop_exit');
        if (exitNode) jsCode += buildCodeRecursive(exitNode, stopAt);
        return jsCode;
      }

      case 'ifNode': {
        const condition = resolveConditionBuilder(currentNode);
        jsCode += `if (${condition}) {\n`;
        const t = getNextNode(currentNode.id, 'code_out_true'); if(t) jsCode += indentCode(buildCodeRecursive(t, stopAt));
        jsCode += `} else {\n`;
        const f = getNextNode(currentNode.id, 'code_out_false'); if(f) jsCode += indentCode(buildCodeRecursive(f, stopAt));
        jsCode += `}\n`;
        return jsCode; 
      }
    }

    const nextNode = getNextNode(currentNode.id, 'code_out');
    if (!nextNode) {
      if (stopAt) {
        const edges = codeEdgesBySource.get(currentNode.id) || [];
        const targetEdge = edges.find(e => e.sourceHandle === 'code_out');
        if (targetEdge && targetEdge.target === stopAt.nodeId && targetEdge.targetHandle === stopAt.handleId) return jsCode;
      }
      return jsCode + "return;\n"; 
    }
    if (stopAt && nextNode.id === stopAt.nodeId) return jsCode;
    jsCode += buildCodeRecursive(nextNode, stopAt);
    return jsCode;
  };

  try {
    let fullCode = '';
    const funcNodes = nodes.filter(n => n.type === 'functionDefineNode');
    for(const func of funcNodes) {
        const funcName = toSafeName(func.data.funcName || 'myFunc');
        const paramsStr = func.data.params as string || '';
        // [Fix] map 콜백 타입 명시
        const params = paramsStr.split(',').map((p: string) => toSafeName(p.trim())).join(', ');
        
        fullCode += `function ${funcName}(${params}) {\n`;
        
        // [Fix] forEach 콜백 타입 명시
        const paramRaw = paramsStr.split(',').map((p: string) => p.trim());
        paramRaw.forEach((p: string) => { if(p) dataOutputs.set(`${func.id}_${p}`, toSafeName(p)); });

        if (func.data.subgraph?.nodes?.length > 0) {
           const bodyCode = generateJavaScriptCode(func.data.subgraph.nodes, func.data.subgraph.edges, 'functionStart');
           fullCode += indentCode(bodyCode);
        }
        fullCode += `}\n\n`;
    }

    if (startNodeType !== 'functionStart') {
      const startNode = nodes.find(n => n.type === startNodeType);
      if (!startNode && startNodeType === 'input') return '// 시작 노드를 연결해주세요.';
      if (startNode) fullCode += buildCodeRecursive(startNode);
    } else {
      const startNode = nodes.find(n => n.type === 'functionStart');
      if (startNode) fullCode += buildCodeRecursive(startNode);
    }
    return fullCode;
  } catch (error: any) {
    return `// 오류: ${error.message}`;
  }
};