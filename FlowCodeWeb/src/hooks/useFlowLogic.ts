/**
 * @file src/hooks/useFlowLogic.ts
 * @description (V25.5 - 오버라이드 우선순위 수정)
 * [버그 수정] 'ArrayCreateNode' 등의 출력 핸들('data_out_1')이
 * 함수 매개변수 로직에 의해 '1'이라는 변수명으로 잘못 파싱되는 문제를 수정합니다.
 * [수정] 시각적 오버라이드 계산 시, 'dataOutputs' 맵(등록된 변수명)을
 * 먼저 확인하고, 없을 경우에만 핸들 이름 파싱을 시도하도록 우선순위를 변경합니다.
 */
import { useState, useCallback, useMemo, useRef } from 'react';
import { useNodesState, useEdgesState, addEdge, useReactFlow } from 'reactflow';
import type { Node, Edge, Connection, XYPosition } from 'reactflow';

type FlowContext = string;

export const useFlowLogic = (initialNodes: Node[], initialEdges: Edge[], context: FlowContext) => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [errorNodeId, setErrorNodeId] = useState<string | null>(null);
  const [editingNode, setEditingNode] = useState<Node | null>(null); 
  const lastActiveNodeIdRef = useRef<string | null>(null);

  const { screenToFlowPosition, getNode, panBy: safePanBy, toObject, getViewport, setViewport } = useReactFlow();
  
  const panBy = useCallback((delta: { x: number, y: number }) => {
    const { x, y, zoom } = getViewport();
    setViewport({ x: x + delta.x, y: y + delta.y, zoom }, { duration: 300 });
  }, [getViewport, setViewport]);

  const onConnect = useCallback((params: Edge | Connection) => {
      if (params.source === params.target) return console.warn('Self-loop not allowed');
      const sourcePrefix = params.sourceHandle?.split('_')[0];
      const targetPrefix = params.targetHandle?.split('_')[0];
      if (sourcePrefix !== targetPrefix) return console.warn('Incompatible handles');

      const sourceNode = getNode(params.source!); 
      const targetNode = getNode(params.target!);

      const isSourceFuncDef = sourceNode?.type === 'functionDefineNode';
      const isTargetFuncDef = targetNode?.type === 'functionDefineNode';

      if (sourcePrefix === 'code') {
        if (isSourceFuncDef && !isTargetFuncDef) return console.warn('Function definition mismatch');
        if (!isSourceFuncDef && isTargetFuncDef) return console.warn('Function definition mismatch');

        if (sourceNode?.type !== 'ifNode' && sourceNode?.type !== 'repeatNode' && sourceNode?.type !== 'functionDefineNode') {
          if (edges.some(e => e.source === params.source && e.sourceHandle === params.sourceHandle)) return;
        }
        if (edges.some(e => e.target === params.target && e.targetHandle === params.targetHandle)) return;
      }
      
      let flowType = 'codeFlow';
      let animated = false;
      let edgeStyle: React.CSSProperties = { strokeWidth: 2 }; 
      
      if (sourcePrefix === 'data') {
        flowType = 'dataFlow';
        animated = true;
        edgeStyle.stroke = '#3498db'; 
      } else {
        edgeStyle.stroke = '#555';
      }
      
      if (sourceNode?.type === 'repeatNode' && params.sourceHandle === 'code_out_body') edgeStyle.stroke = '#ff8c00';
      if (sourceNode?.type === 'ifNode' && (params.sourceHandle === 'code_out_true' || params.sourceHandle === 'code_out_false')) edgeStyle.stroke = '#f0ad4e';

      setEdges((eds) => addEdge({ 
        ...params, 
        type: 'smoothstep', 
        animated, 
        style: edgeStyle,
        data: { flowType } 
      }, eds));
    }, [setEdges, edges, getNode]);

  const onEdgeClick = useCallback((_: React.MouseEvent, edge: Edge) => setEdges((eds) => eds.filter((e) => e.id !== edge.id)), [setEdges]);
  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => { lastActiveNodeIdRef.current = node.id; }, []); 
  const onNodeContextMenu = useCallback((event: React.MouseEvent, node: Node) => {
      event.preventDefault(); setErrorNodeId(null); lastActiveNodeIdRef.current = node.id; 
      if (node.type === 'input' || (context !== 'main' && node.type === 'bodyInput')) return;
      if (node.type === 'ifNode' || node.type === 'repeatNode' || node.type === 'functionDefineNode') return node;
      setEditingNode(node); return node;
    }, [context, setEditingNode]);

  const addNode = useCallback((type: string, data: object) => {
      let nodeData = data; if (type === 'input' || type === 'bodyInput') nodeData = {}; 
      let position: XYPosition; const panAmount = { x: 50, y: 100 }; 
      const lastNode = lastActiveNodeIdRef.current ? getNode(lastActiveNodeIdRef.current) : null; 
      if (lastNode) { position = { x: lastNode.position.x + panAmount.x, y: lastNode.position.y + panAmount.y }; } 
      else { 
        position = screenToFlowPosition({ x: window.innerWidth / 2 - (context !== 'main' ? 200 : 0), y: window.innerHeight / 2 - 100 });
        panAmount.x = 0; panAmount.y = 0;
      }
      const newNode: Node = { id: `${context}_node_${+new Date()}`, type, position, data: nodeData };
      setNodes((nds) => nds.concat(newNode)); lastActiveNodeIdRef.current = newNode.id;
      if (context === 'main' && (panAmount.y > 0 || panAmount.x > 0)) safePanBy({ x: -panAmount.x, y: -panAmount.y });
    }, [context, screenToFlowPosition, setNodes, safePanBy, getNode]);

  const handleSaveEditModal = (newData: object) => { if (!editingNode) return; setNodes((nds) => nds.map((node) => (node.id === editingNode.id ? { ...node, data: newData } : node))); setEditingNode(null); };
  const handleDeleteNode = (nodeId: string) => { setNodes((nds) => nds.filter((n) => n.id !== nodeId)); setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId)); }; 
  
  // --- 시각적 오버라이드 계산 ---
  const visualNodes = useMemo(() => {
    const dataOutputs = new Map<string, string>();
    for (const node of nodes) { 
      if (['variableNode', 'arrayCreateNode', 'assignNode'].includes(node.type || '')) {
        dataOutputs.set(node.id, node.data.varName || 'var');
      } else if (node.type === 'operationNode') {
        dataOutputs.set(node.id, node.data.outputVar || 'result');
      } else if (node.type === 'bodyInput') {
        dataOutputs.set(node.id, 'loopIndex');
      } else if (['trueInput', 'falseInput'].includes(node.type || '')) {
        dataOutputs.set(node.id, 'ifInput');
      } else if (node.type === 'arrayGetNode') {
        dataOutputs.set(node.id, node.data.outputVar || 'result');
      }
    }

    const inputEdges = new Map<string, Edge>();
    for (const edge of edges) {
      if (edge.data?.flowType === 'dataFlow' && edge.target && edge.targetHandle) {
        inputEdges.set(`${edge.target}/${edge.targetHandle}`, edge);
      }
    }

    const resolveVisualInputs = (node: Node, template: string): { text: string, overridden: boolean } => {
      let resolvedTemplate = template;
      let hasOverride = false;
      const placeholders = template.match(/input_\d+/g) || [];
      for (const placeholder of placeholders) {
        const handleId = `data_in_${placeholder.split('_')[1]}`;
        const edge = inputEdges.get(`${node.id}/${handleId}`);
        if (edge) {
          let varName: string | undefined;
          
          // [수정 V25.5] 1. dataOutputs(등록된 변수명)를 우선 확인
          const mappedVarName = dataOutputs.get(edge.source);
          
          if (mappedVarName) {
             varName = mappedVarName;
          } 
          // [수정 V25.5] 2. 맵에 없을 때만(함수 매개변수 등) 핸들 이름 파싱
          else if (edge.sourceHandle?.startsWith('data_out_') && edge.sourceHandle.length > 9) {
             varName = edge.sourceHandle.replace('data_out_', '');
          }

          if (varName) {
            resolvedTemplate = resolvedTemplate.replace(placeholder, varName);
            hasOverride = true;
          }
        }
      }
      return { text: resolvedTemplate, overridden: hasOverride };
    };

    return nodes.map(node => {
      let visualOverride: string | null = null;
      const nodeType = node.type;
      
      // A. ArrayCreateNode
      if (nodeType === 'arrayCreateNode') {
        const count = node.data.inputCount || 0;
        if (count > 0) {
          const elements: string[] = [];
          for (let i = 0; i < count; i++) {
            const edge = inputEdges.get(`${node.id}/data_in_${i}`);
            let val = 'undefined'; 
            if (edge) {
               // [수정 V25.5] 우선순위 적용
               const mappedVarName = dataOutputs.get(edge.source);
               if (mappedVarName) {
                  val = mappedVarName;
               } else if (edge.sourceHandle?.startsWith('data_out_')) {
                  val = edge.sourceHandle.replace('data_out_', '');
               }
            }
            elements.push(val);
          }
          visualOverride = `[${elements.join(', ')}]`;
        }
      }
      // B. ArrayGetNode
      else if (nodeType === 'arrayGetNode') {
        const arr = resolveVisualInputs(node, node.data.arrayVar || 'input_1');
        const idx = resolveVisualInputs(node, node.data.indexExpr || 'input_2');
        if (arr.overridden || idx.overridden) {
          visualOverride = `${arr.text}[${idx.text}]`;
        }
      }
      // C. ArrayModifyNode
      else if (nodeType === 'arrayModifyNode') {
        const action = node.data.action || 'push';
        if (action === 'push') {
          const arr = resolveVisualInputs(node, node.data.arrayVar || 'input_1');
          const val = resolveVisualInputs(node, node.data.valueExpr || 'input_2');
          if (arr.overridden || val.overridden) {
            visualOverride = `${arr.text}.push(${val.text})`;
          }
        } else {
          const arr = resolveVisualInputs(node, node.data.arrayVar || 'input_1');
          const idx = resolveVisualInputs(node, node.data.indexExpr || 'input_2');
          const val = resolveVisualInputs(node, node.data.valueExpr || 'input_3');
          if (arr.overridden || idx.overridden || val.overridden) {
            visualOverride = `${arr.text}[${idx.text}] = ${val.text}`;
          }
        }
      }
      // D. 단일 값 노드
      else if (['variableNode', 'printNode', 'repeatNode'].includes(nodeType || '')) {
        const edge = inputEdges.get(`${node.id}/data_in_1`);
        if (edge) {
           // [수정 V25.5] 우선순위 적용
           const mappedVarName = dataOutputs.get(edge.source);
           if (mappedVarName) {
              visualOverride = mappedVarName;
           } else if (edge.sourceHandle?.startsWith('data_out_')) {
              visualOverride = edge.sourceHandle.replace('data_out_', '');
           }
        }
      } 
      // E. 표현식 노드
      else if (['assignNode', 'operationNode', 'ifNode', 'functionCallNode'].includes(nodeType || '')) {
        const template = node.data.expression || node.data.condition || node.data.value || node.data.args || '';
        const { text, overridden } = resolveVisualInputs(node, template);
        if (overridden) visualOverride = text;
      }

      const errorStyle = node.id === errorNodeId ? { border: '2px solid #D32F2F', boxShadow: '0 0 10px rgba(211, 47, 47, 0.5)' } : undefined;
      return {
        ...node,
        style: errorStyle,
        data: { ...node.data, _visualOverride: visualOverride },
      };
    });
  }, [nodes, edges, errorNodeId]);

  return {
    nodes, edges, visualNodes, editingNode, errorNodeId, 
    setErrorNodeId, setEditingNode, setNodes, setEdges,
    reactFlowUtils: { getNode, toObject, panBy: safePanBy, screenToFlowPosition },
    handlers: { onNodesChange, onEdgesChange, onConnect, onEdgeClick, onNodeClick, onNodeContextMenu, addNode, handleSaveEditModal, handleDeleteNode }
  };
};