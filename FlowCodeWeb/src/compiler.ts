/**
 * @file src/compiler.ts
 * @version V31.0-Final
 * @description [최종 통합] 순환형, 하이브리드 입력, 배열 버그 수정, 안전장치 포함.
 */
import type { Node, Edge } from 'reactflow';

const indentCode = (code: string, indent = '  '): string => {
  return code.split('\n').map(line => line ? indent + line : '').join('\n');
};

const toSafeName = (name: string): string => {
  if (!name) return 'undefined';
  return `usr_${name.trim()}`;
};

// [Fix] 배열/객체 리터럴 보존 로직
const processManualValue = (val: string) => {
  if (!val) return '0';
  const trimmed = val.trim();
  if (!isNaN(Number(trimmed))) return trimmed;
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) return trimmed;
  // 배열/객체는 그대로 반환 (변수명화 X)
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) return trimmed;
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) return trimmed;
  return toSafeName(trimmed);
};

export const generateJavaScriptCode = (
  nodes: Node[], 
  allEdges: Edge[],
  startNodeType: string = 'input',
  initialScope?: Set<string>
): string => {
  if (nodes.length === 0) return '';

  const nodeMap = new Map(nodes.map(node => [node.id, node]));
  const dataOutputs = new Map<string, string>(); 
  const inputEdges = new Map<string, Edge>(); 

  allEdges.forEach(e => {
    if (e.data?.flowType === 'dataFlow' || e.sourceHandle?.startsWith('data_')) {
      if(e.target && e.targetHandle) inputEdges.set(`${e.target}/${e.targetHandle}`, e);
    }
  });
  const codeEdgesBySource = new Map<string, Edge[]>();
  allEdges.forEach(e => {
    if (e.data?.flowType === 'codeFlow' || e.sourceHandle?.startsWith('code_') || e.sourceHandle?.startsWith('loop_')) {
      if (!codeEdgesBySource.has(e.source)) codeEdgesBySource.set(e.source, []);
      codeEdgesBySource.get(e.source)!.push(e);
    }
  });

  const getNextNode = (id: string, handle: string) => {
    const edges = codeEdgesBySource.get(id);
    if (!edges) return undefined;
    const edge = edges.find(e => e.sourceHandle === handle);
    return edge ? nodeMap.get(edge.target) : undefined;
  };
  
  // Variable Mapping
  nodes.forEach(n => {
    if (['variableNode', 'arrayCreateNode', 'assignNode'].includes(n.type || '')) {
      dataOutputs.set(n.id, toSafeName(n.data.varName || 'var'));
    } else if (['operationNode', 'arrayGetNode', 'functionCallNode'].includes(n.type || '')) {
      if (n.type === 'operationNode' && !n.data.outputVar) { /* Inline */ }
      else dataOutputs.set(n.id, toSafeName(n.data.outputVar || 'result'));
    } else if (n.type === 'promptNode') {
      dataOutputs.set(n.id, toSafeName(n.data.varName || 'inputVal'));
    } else if (n.type === 'parseIntNode') {
      dataOutputs.set(n.id, toSafeName(n.data.outputVar || 'intVal'));
    } else if (n.type === 'functionStart') {
        const params = (n.data.params || '').split(',').map((p: string) => p.trim());
        params.forEach((p: string) => { if(p) dataOutputs.set(`${n.id}_${p}`, toSafeName(p)); });
    }
  });

  const resolveValue = (node: Node, handleIndex: number, manualValue: string): string => {
    const edge = inputEdges.get(`${node.id}/data_in_${handleIndex}`);
    if (edge) {
      const src = nodeMap.get(edge.source);
      if (src?.type === 'functionStart' && edge.sourceHandle?.startsWith('data_out_')) return toSafeName(edge.sourceHandle.replace('data_out_', ''));
      const inputVarName = dataOutputs.get(edge.source);
      if (inputVarName) return inputVarName;
    }
    return processManualValue(manualValue);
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
    const getFinalVal = (idx: number, manual: string) => {
        const edge = inputEdges.get(`${node.id}/data_in_${idx}`);
        if (edge) return resolveValue(node, idx, ''); 
        return processManualValue(manual);
    };
    const finalLeft = getFinalVal(1, node.data.conditionLeft);
    const finalRight = getFinalVal(2, node.data.conditionRight);
    return `${finalLeft} ${node.data.conditionOp || '>'} ${finalRight}`;
  };

  // Recursive Compiler
  const buildCodeRecursive = (
    currentNode: Node, 
    stopAt?: { nodeId: string, handleId: string },
    declaredVars: Set<string> = new Set(initialScope)
  ): string => {
    if (!currentNode) return "";
    let jsCode = "";

    switch (currentNode.type) {
      case 'input': case 'joinNode': case 'functionStart': break;
      case 'breakNode': return "break;\n"; 

      case 'promptNode': {
        const varName = toSafeName(currentNode.data.varName || 'inputVal');
        const edge = inputEdges.get(`${currentNode.id}/data_in_1`);
        const message = edge ? resolveValue(currentNode, 1, '') : `"${currentNode.data.message || '값을 입력하세요'}"`;
        if (declaredVars.has(varName)) jsCode += `${varName} = await __input(${message});\n`;
        else { jsCode += `let ${varName} = await __input(${message});\n`; declaredVars.add(varName); }
        break;
      }
      case 'parseIntNode': {
        const outputVar = toSafeName(currentNode.data.outputVar || 'result');
        const inputVal = resolveValue(currentNode, 1, currentNode.data.inputStr || '0');
        const expr = `parseInt(${inputVal}, 10)`;
        if (declaredVars.has(outputVar)) jsCode += `${outputVar} = ${expr};\n`;
        else { jsCode += `let ${outputVar} = ${expr};\n`; declaredVars.add(outputVar); }
        break;
      }

      case 'variableNode': {
        const varName = toSafeName(currentNode.data.varName || 'var');
        const val = resolveValue(currentNode, 1, currentNode.data.value); 
        if (declaredVars.has(varName)) jsCode += `${varName} = ${val};\n`;
        else { jsCode += `let ${varName} = ${val};\n`; declaredVars.add(varName); }
        break;
      }
      case 'assignNode':
        jsCode += `${toSafeName(currentNode.data.varName || 'var')} = ${resolveValue(currentNode, 1, currentNode.data.value)};\n`;
        break;
      case 'printNode':
        jsCode += `__output.push(${resolveValue(currentNode, 1, currentNode.data.expression)});\n`;
        break;
      case 'operationNode':
        const outputVar = toSafeName(currentNode.data.outputVar || 'result');
        const left = resolveValue(currentNode, 1, currentNode.data.opLeft || '0');
        const right = resolveValue(currentNode, 2, currentNode.data.opRight || '0');
        const op = currentNode.data.op || '+';
        if (declaredVars.has(outputVar)) jsCode += `${outputVar} = ${left} ${op} ${right};\n`;
        else { jsCode += `let ${outputVar} = ${left} ${op} ${right};\n`; declaredVars.add(outputVar); }
        break;
      
      case 'arrayCreateNode': 
         const arrName = toSafeName(currentNode.data.varName || 'arr');
         const initVal = currentNode.data.inputCount > 0 ? '[]' : processManualValue(currentNode.data.value);
         if (declaredVars.has(arrName)) jsCode += `${arrName} = ${initVal};\n`;
         else { jsCode += `let ${arrName} = ${initVal};\n`; declaredVars.add(arrName); }
         
         if (currentNode.data.inputCount > 0) {
             const count = currentNode.data.inputCount;
             const elements = [];
             for(let i=0; i<count; i++) {
                 const edge = inputEdges.get(`${currentNode.id}/data_in_${i}`);
                 if (edge) {
                     const src = nodeMap.get(edge.source);
                     if (src?.type === 'functionStart' && edge.sourceHandle?.startsWith('data_out_')) {
                         elements.push(toSafeName(edge.sourceHandle.replace('data_out_', '')));
                     } else {
                         elements.push(dataOutputs.get(edge.source) || 'null');
                     }
                 } else {
                     elements.push('null');
                 }
             }
             jsCode += `${arrName} = [${elements.join(', ')}];\n`;
         }
         break;
      case 'arrayModifyNode':
        const action = currentNode.data.action || 'push';
        if(action === 'push') jsCode += `${toSafeName(currentNode.data.arrayVar)}.push(${resolveValue(currentNode, 2, currentNode.data.valueExpr)});\n`;
        else jsCode += `${toSafeName(currentNode.data.arrayVar)}[${resolveValue(currentNode, 2, currentNode.data.indexExpr)}] = ${resolveValue(currentNode, 3, currentNode.data.valueExpr)};\n`;
        break;
      case 'arrayGetNode':
        const getOut = toSafeName(currentNode.data.outputVar || 'item');
        const getExpr = `${toSafeName(currentNode.data.arrayVar)}[${resolveValue(currentNode, 2, currentNode.data.indexExpr)}]`;
        if(declaredVars.has(getOut)) jsCode += `${getOut} = ${getExpr};\n`;
        else { jsCode += `let ${getOut} = ${getExpr};\n`; declaredVars.add(getOut); }
        break;

      case 'functionReturnNode': jsCode += `return ${resolveValue(currentNode, 1, currentNode.data.expression)};\n`; break;
      case 'functionCallNode':
        const args = resolveValue(currentNode, 1, currentNode.data.args || '');
        const funcName = toSafeName(currentNode.data.funcName || 'myFunc');
        const callExpr = `${funcName}(${args})`;
        if(currentNode.data.outputVar) {
            const outVar = toSafeName(currentNode.data.outputVar);
            if(declaredVars.has(outVar)) jsCode += `${outVar} = ${callExpr};\n`;
            else { jsCode += `let ${outVar} = ${callExpr};\n`; declaredVars.add(outVar); }
        } else jsCode += `${callExpr};\n`;
        break;
      
      case 'whileNode': {
        const condition = resolveConditionBuilder(currentNode);
        const guardName = `__loopGuard_${currentNode.id.replace(/[^a-zA-Z0-9]/g, '')}`;
        jsCode += `let ${guardName} = 0;\nwhile (${condition}) {\n  if (++${guardName} > 1000) throw new Error("무한 루프 감지!");\n`;
        const start = getNextNode(currentNode.id, 'code_loop_start');
        if (start) jsCode += indentCode(buildCodeRecursive(start, { nodeId: currentNode.id, handleId: 'code_loop_return' }, new Set(declaredVars)));
        jsCode += `}\n`;
        const exit = getNextNode(currentNode.id, 'code_loop_exit');
        if (exit) jsCode += buildCodeRecursive(exit, stopAt, declaredVars);
        return jsCode;
      }
      case 'ifNode': {
        const condition = resolveConditionBuilder(currentNode);
        jsCode += `if (${condition}) {\n`;
        const t = getNextNode(currentNode.id, 'code_out_true'); if(t) jsCode += indentCode(buildCodeRecursive(t, stopAt, new Set(declaredVars)));
        jsCode += `} else {\n`;
        const f = getNextNode(currentNode.id, 'code_out_false'); if(f) jsCode += indentCode(buildCodeRecursive(f, stopAt, new Set(declaredVars)));
        jsCode += `}\n`;
        return jsCode; 
      }
    }

    const nextNode = getNextNode(currentNode.id, 'code_out');
    if (!nextNode) {
      if (stopAt) {
        const edges = codeEdgesBySource.get(currentNode.id);
        if (edges?.some(e => e.target===stopAt.nodeId && e.targetHandle===stopAt.handleId)) return jsCode;
      }
      return jsCode + "return;\n"; 
    }
    if (stopAt && nextNode.id === stopAt.nodeId) return jsCode;
    jsCode += buildCodeRecursive(nextNode, stopAt, declaredVars);
    return jsCode;
  };

  try {
    let fullCode = '';
    const funcNodes = nodes.filter(n => n.type === 'functionDefineNode');
    for(const func of funcNodes) {
        const fName = toSafeName(func.data.funcName || 'myFunc');
        const pStr = func.data.params as string || '';
        const params = pStr.split(',').map((p: string) => toSafeName(p.trim())).join(', ');
        fullCode += `function ${fName}(${params}) {\n`;
        
        const declaredInFunc = new Set<string>();
        pStr.split(',').map((p: string) => p.trim()).forEach((p: string) => { if(p) declaredInFunc.add(toSafeName(p)); });

        if (func.data.subgraph?.nodes?.length > 0) {
           const bodyCode = generateJavaScriptCode(func.data.subgraph.nodes, func.data.subgraph.edges, 'functionStart', declaredInFunc);
           fullCode += indentCode(bodyCode);
        }
        fullCode += `}\n\n`;
    }
    
    const start = startNodeType==='input' ? nodes.find(n=>n.type==='input') : nodes.find(n=>n.type===startNodeType);
    if(!start && startNodeType==='input') return '// 시작 노드 필요';
    if(start) fullCode += buildCodeRecursive(start);
    return fullCode;
  } catch(error: any) {
    return `// 오류: ${error.message}`;
  }
};