import type { Node, Edge } from 'reactflow';

const indentCode = (code: string, indent = '  '): string => {
  return code.split('\n').map(line => line ? indent + line : '').join('\n');
};

export const generateJavaScriptCode = (nodes: Node[], allEdges: Edge[], startNodeType: string = 'input'): string => {
  if (nodes.length === 0) return '';

  const nodeMap = new Map(nodes.map(node => [node.id, node]));
  const dataOutputs = new Map<string, string>(); 
  const inputEdges = new Map<string, Edge>(); 

  const dataEdges = allEdges.filter(edge => edge.data?.flowType === 'dataFlow' || edge.sourceHandle?.startsWith('data_') || edge.targetHandle?.startsWith('data_'));
  for (const edge of dataEdges) { if (edge.target && edge.targetHandle) inputEdges.set(`${edge.target}/${edge.targetHandle}`, edge); }

  const codeEdgesBySource = new Map<string, Edge[]>();
  const codeEdges = allEdges.filter(edge => edge.data?.flowType === 'codeFlow' || edge.sourceHandle?.startsWith('code_') || edge.sourceHandle?.startsWith('loop_'));
  for (const edge of codeEdges) {
    if (!codeEdgesBySource.has(edge.source)) codeEdgesBySource.set(edge.source, []);
    codeEdgesBySource.get(edge.source)!.push(edge);
  }

  const getNextNode = (sourceNodeId: string, sourceHandle: string): Node | undefined => {
    const edges = codeEdgesBySource.get(sourceNodeId);
    if (!edges) return undefined;
    const edge = edges.find(e => e.sourceHandle === sourceHandle);
    return edge ? nodeMap.get(edge.target) : undefined;
  };
  
  for (const node of nodes) {
    if (['variableNode', 'arrayCreateNode', 'assignNode'].includes(node.type || '')) dataOutputs.set(node.id, node.data.varName || 'var');
    else if (['operationNode', 'arrayGetNode', 'functionCallNode'].includes(node.type || '')) dataOutputs.set(node.id, node.data.outputVar || 'result');
    else if (node.type === 'functionStart') {
        const params = (node.data.params || '').split(',').map((p: string) => p.trim());
        params.forEach((p: string) => dataOutputs.set(`${node.id}_${p}`, p));
    }
  }

  const resolveValue = (node: Node, handleIndex: number, manualValue: string): string => {
    const edge = inputEdges.get(`${node.id}/data_in_${handleIndex}`);
    if (edge) {
      const sourceNode = nodeMap.get(edge.source);
      if (sourceNode?.type === 'functionStart' && edge.sourceHandle?.startsWith('data_out_')) return edge.sourceHandle.replace('data_out_', '');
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
    const finalLeft = resolveValue(node, 1, node.data.conditionLeft || '');
    const finalRight = resolveValue(node, 2, node.data.conditionRight || '');
    return `${finalLeft} ${node.data.conditionOp || '>'} ${finalRight}`;
  };

  const buildCodeRecursive = (currentNode: Node, stopAt?: { nodeId: string, handleId: string }): string => {
    if (!currentNode) return "";
    let jsCode = "";

    switch (currentNode.type) {
      case 'input': case 'joinNode': case 'functionStart': break;
      case 'breakNode': return "break;\n"; 
      case 'variableNode': jsCode += `let ${currentNode.data.varName} = ${resolveInputs(currentNode, currentNode.data.value)};\n`; break;
      case 'assignNode': jsCode += `${currentNode.data.varName} = ${resolveInputs(currentNode, currentNode.data.value)};\n`; break;
      case 'printNode': jsCode += `__output.push(${resolveInputs(currentNode, currentNode.data.expression)});\n`; break;
      case 'operationNode': jsCode += `let ${currentNode.data.outputVar} = ${resolveInputs(currentNode, currentNode.data.expression)};\n`; break;
      case 'arrayCreateNode': jsCode += `let ${currentNode.data.varName} = ${currentNode.data.inputCount > 0 ? '[]' : currentNode.data.value};\n`; break;
      case 'arrayModifyNode':
        const action = currentNode.data.action || 'push';
        if(action === 'push') jsCode += `${currentNode.data.arrayVar}.push(${resolveInputs(currentNode, currentNode.data.valueExpr)});\n`;
        else jsCode += `${currentNode.data.arrayVar}[${resolveInputs(currentNode, currentNode.data.indexExpr)}] = ${resolveInputs(currentNode, currentNode.data.valueExpr)};\n`;
        break;
      case 'functionReturnNode': jsCode += `return ${resolveInputs(currentNode, currentNode.data.expression)};\n`; break;
      case 'functionCallNode':
        const args = resolveInputs(currentNode, currentNode.data.args || '');
        if(currentNode.data.outputVar) jsCode += `let ${currentNode.data.outputVar} = ${currentNode.data.funcName}(${args});\n`;
        else jsCode += `${currentNode.data.funcName}(${args});\n`;
        break;
      case 'whileNode': {
        jsCode += `while (${resolveConditionBuilder(currentNode)}) {\n`;
        const startNode = getNextNode(currentNode.id, 'loop_start');
        if (startNode) jsCode += indentCode(buildCodeRecursive(startNode, { nodeId: currentNode.id, handleId: 'loop_return' }));
        jsCode += `}\n`;
        const exitNode = getNextNode(currentNode.id, 'loop_exit');
        if (exitNode) jsCode += buildCodeRecursive(exitNode, stopAt);
        return jsCode;
      }
      case 'ifNode': {
        jsCode += `if (${resolveConditionBuilder(currentNode)}) {\n`;
        const trueNode = getNextNode(currentNode.id, 'code_out_true');
        if (trueNode) jsCode += indentCode(buildCodeRecursive(trueNode, stopAt));
        jsCode += `} else {\n`;
        const falseNode = getNextNode(currentNode.id, 'code_out_false');
        if (falseNode) jsCode += indentCode(buildCodeRecursive(falseNode, stopAt));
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
    for(const func of nodes.filter(n => n.type === 'functionDefineNode')) {
        fullCode += `function ${func.data.funcName || 'myFunc'}(${func.data.params || ''}) {\n`;
        if (func.data.subgraph?.nodes?.length > 0) fullCode += indentCode(generateJavaScriptCode(func.data.subgraph.nodes, func.data.subgraph.edges, 'functionStart'));
        fullCode += `}\n\n`;
    }
    const startNode = startNodeType === 'input' ? nodes.find(n => n.type === 'input') : nodes.find(n => n.type === startNodeType);
    if (!startNode && startNodeType === 'input') return '// 시작 노드를 연결해주세요.';
    if (startNode) fullCode += buildCodeRecursive(startNode);
    return fullCode;
  } catch (error: any) { return `// 오류: ${error.message}`; }
};