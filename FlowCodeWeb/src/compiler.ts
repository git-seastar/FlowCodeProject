/**
 * @file src/compiler.ts
 * @version V28.2-Compiler-Fix
 * @description [Fix] 'generateJavaScriptCodeWithScope' 오류 수정.
 * - generateJavaScriptCode가 initialScope(이미 선언된 변수 목록)를 인자로 받아 처리하도록 통합.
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
  startNodeType: string = 'input',
  initialScope?: Set<string> // [신규] 초기 변수 스코프 (함수 인자 등)
): string => {
  if (nodes.length === 0) return '';

  const nodeMap = new Map(nodes.map(node => [node.id, node]));
  const dataOutputs = new Map<string, string>(); 
  const inputEdges = new Map<string, Edge>(); 

  // 1. Edge Maps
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

  // 2. Variable Mapping
  nodes.forEach(n => {
    if (['variableNode','arrayCreateNode','assignNode'].includes(n.type||'')) {
      dataOutputs.set(n.id, toSafeName(n.data.varName||'var'));
    } else if (['operationNode','arrayGetNode','functionCallNode'].includes(n.type||'')) {
      if (n.type === 'operationNode' && !n.data.outputVar) { /* Inline */ }
      else dataOutputs.set(n.id, toSafeName(n.data.outputVar||'result'));
    } else if (n.type==='functionStart') {
      const paramsStr = n.data.params as string || '';
      paramsStr.split(',').map((p: string) => p.trim()).forEach((p: string) => {
        if(p) dataOutputs.set(`${n.id}_${p}`, toSafeName(p));
      });
    }
  });

  const resolveValue = (node: Node, idx: number, manual: string): string => {
    const edge = inputEdges.get(`${node.id}/data_in_${idx}`);
    if (edge) {
      const src = nodeMap.get(edge.source);
      if (src?.type==='functionStart' && edge.sourceHandle?.startsWith('data_out_')) return toSafeName(edge.sourceHandle.replace('data_out_', ''));
      const val = dataOutputs.get(edge.source);
      if (val) return val;
    }
    return manual || '0';
  };

  const resolveInputs = (node: Node, tmpl: string) => {
    let res = tmpl;
    const placeholders = tmpl.match(/input_\d+/g) || [];
    placeholders.forEach(ph => {
      const idx = parseInt(ph.split('_')[1]);
      res = res.replace(ph, resolveValue(node, idx, ''));
    });
    return res;
  };

  const resolveConditionBuilder = (node: Node) => {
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
    const L = getFinalVal(1, node.data.conditionLeft);
    const R = getFinalVal(2, node.data.conditionRight);
    return `${L} ${node.data.conditionOp||'>'} ${R}`;
  };

  // --- 3. Recursive Compiler ---
  const buildCodeRecursive = (
    curr: Node, 
    stop?: { nodeId: string, handleId: string },
    declaredVars: Set<string> = new Set(initialScope) // [Fix] 초기 스코프 상속
  ): string => {
    if (!curr) return '';
    let code = '';
    
    switch(curr.type) {
      case 'breakNode': return 'break;\n';
      
      case 'variableNode': {
        const varName = toSafeName(curr.data.varName || 'var');
        const val = resolveInputs(curr, curr.data.value);
        if (declaredVars.has(varName)) code += `${varName} = ${val};\n`;
        else { code += `let ${varName} = ${val};\n`; declaredVars.add(varName); }
        break;
      }
      case 'assignNode':
        code += `${toSafeName(curr.data.varName||'var')} = ${resolveValue(curr, 1, curr.data.value)};\n`;
        break;
      case 'operationNode':
        const outVar = toSafeName(curr.data.outputVar || 'result');
        const L = resolveValue(curr, 1, curr.data.opLeft || '0');
        const R = resolveValue(curr, 2, curr.data.opRight || '0');
        const op = curr.data.op || '+';
        if (declaredVars.has(outVar)) code += `${outVar} = ${L} ${op} ${R};\n`;
        else { code += `let ${outVar} = ${L} ${op} ${R};\n`; declaredVars.add(outVar); }
        break;

      case 'printNode': code += `__output.push(${resolveInputs(curr, curr.data.expression)});\n`; break;
      
      case 'arrayCreateNode': 
         const arr = toSafeName(curr.data.varName || 'arr');
         const init = curr.data.inputCount > 0 ? '[]' : curr.data.value;
         if (declaredVars.has(arr)) code += `${arr} = ${init};\n`;
         else { code += `let ${arr} = ${init};\n`; declaredVars.add(arr); }
         break;
      case 'arrayModifyNode':
        const act = curr.data.action || 'push';
        if(act === 'push') code += `${toSafeName(curr.data.arrayVar)}.push(${resolveInputs(curr, curr.data.valueExpr)});\n`;
        else code += `${toSafeName(curr.data.arrayVar)}[${resolveInputs(curr, curr.data.indexExpr)}] = ${resolveInputs(curr, curr.data.valueExpr)};\n`;
        break;
      case 'arrayGetNode':
        const getOut = toSafeName(curr.data.outputVar || 'item');
        const getExpr = `${toSafeName(curr.data.arrayVar)}[${resolveInputs(curr, curr.data.indexExpr)}]`;
        if(declaredVars.has(getOut)) code += `${getOut} = ${getExpr};\n`;
        else { code += `let ${getOut} = ${getExpr};\n`; declaredVars.add(getOut); }
        break;

      case 'functionReturnNode': code += `return ${resolveInputs(curr, curr.data.expression)};\n`; break;
      case 'functionCallNode':
        const args = resolveInputs(curr, curr.data.args || '');
        const func = toSafeName(curr.data.funcName || 'myFunc');
        const call = `${func}(${args})`;
        if(curr.data.outputVar) {
            const out = toSafeName(curr.data.outputVar);
            if(declaredVars.has(out)) code += `${out} = ${call};\n`;
            else { code += `let ${out} = ${call};\n`; declaredVars.add(out); }
        } else code += `${call};\n`;
        break;
      
      case 'whileNode':
        const wCond = resolveConditionBuilder(curr);
        const guard = `__loopGuard_${curr.id.replace(/[^a-zA-Z0-9]/g, '')}`;
        code += `let ${guard} = 0;\nwhile (${wCond}) {\n  if (++${guard} > 1000) throw new Error("Loop limit exceeded");\n`;
        const start = getNextNode(curr.id, 'code_loop_start');
        if(start) code += indentCode(buildCodeRecursive(start, { nodeId: curr.id, handleId: 'code_loop_return' }, new Set(declaredVars)));
        code += `}\n`;
        const exit = getNextNode(curr.id, 'code_loop_exit');
        if(exit) code += buildCodeRecursive(exit, stop, declaredVars);
        return code;

      case 'ifNode':
        const iCond = resolveConditionBuilder(curr);
        code += `if (${iCond}) {\n`;
        const t = getNextNode(curr.id, 'code_out_true'); if(t) code += indentCode(buildCodeRecursive(t, stop, new Set(declaredVars)));
        code += `} else {\n`;
        const f = getNextNode(curr.id, 'code_out_false'); if(f) code += indentCode(buildCodeRecursive(f, stop, new Set(declaredVars)));
        code += `}\n`;
        return code; 
    }

    const next = getNextNode(curr.id, 'code_out');
    if(!next) {
      if(stop) {
         const edges = codeEdgesBySource.get(curr.id);
         if(edges?.some(e => e.target===stop.nodeId && e.targetHandle===stop.handleId)) return code;
      }
      return code + 'return;\n';
    }
    if(stop && next.id === stop.nodeId) return code;
    return code + buildCodeRecursive(next, stop, declaredVars);
  };

  try {
    let full = '';
    // Function Definitions
    const funcNodes = nodes.filter(n => n.type === 'functionDefineNode');
    for(const func of funcNodes) {
        const fName = toSafeName(func.data.funcName || 'myFunc');
        const pStr = func.data.params as string || '';
        const params = pStr.split(',').map((p: string) => toSafeName(p.trim())).join(', ');
        
        full += `function ${fName}(${params}) {\n`;
        
        // [Fix] 함수 인자는 이미 선언된 것으로 처리
        const declaredInFunc = new Set<string>();
        pStr.split(',').map((p: string) => p.trim()).forEach((p: string) => {
            if(p) declaredInFunc.add(toSafeName(p));
        });

        if (func.data.subgraph?.nodes?.length > 0) {
           // [Fix] 재귀 호출 시 scope 전달
           const bodyCode = generateJavaScriptCode(
             func.data.subgraph.nodes, 
             func.data.subgraph.edges, 
             'functionStart', 
             declaredInFunc
           );
           full += indentCode(bodyCode);
        }
        full += `}\n\n`;
    }
    
    const start = startNodeType==='input' ? nodes.find(n=>n.type==='input') : nodes.find(n=>n.type===startNodeType);
    if(!start && startNodeType==='input') return '// 시작 노드 필요';
    if(start) full += buildCodeRecursive(start);
    return full;
  } catch(e: any) { return `// Err: ${e.message}`; }
};