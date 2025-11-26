/**
 * @file src/hooks/useFlowLogic.ts
 * @version V31.4-Final-Fix
 * @description [Fix] safePanBy 변수명 오류 수정 및 전체 로직 통합.
 * - 모든 노드(Array, Prompt, ParseInt 등)의 시각적 오버라이드 지원.
 * - Wire Wins (선 연결 시 값 우선) 시각화 적용.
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

  const { screenToFlowPosition, getNode, toObject, getViewport, setViewport } = useReactFlow();
  
  // [Fix] 함수 이름을 'safePanBy'로 명확하게 정의
  const safePanBy = useCallback((delta: { x: number, y: number }) => {
    const { x, y, zoom } = getViewport();
    setViewport({ x: x + delta.x, y: y + delta.y, zoom }, { duration: 300 });
  }, [getViewport, setViewport]);

  const onConnect = useCallback((params: Edge | Connection) => {
      if (params.source === params.target) return console.warn('Self-loop not allowed');
      const sourcePrefix = params.sourceHandle?.split('_')[0];
      const targetPrefix = params.targetHandle?.split('_')[0];
      
      const isCodeSource = sourcePrefix === 'code' || sourcePrefix === 'loop';
      const isCodeTarget = targetPrefix === 'code' || targetPrefix === 'loop';
      
      if (sourcePrefix === 'data' && targetPrefix !== 'data') return;
      if (isCodeSource && !isCodeTarget) return;

      const sourceNode = getNode(params.source!); 
      
      if (isCodeSource) {
        if (params.targetHandle === 'code_in' || params.targetHandle === 'code_loop_return') {
             if (edges.some(e => e.target === params.target && e.targetHandle === params.targetHandle)) return;
        }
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
      
      if (sourceNode?.type === 'whileNode' && params.targetHandle === 'loop_return') edgeStyle.stroke = '#ff8c00';
      if (sourceNode?.type === 'ifNode') {
         if (params.sourceHandle === 'code_out_true') edgeStyle.stroke = '#2e7d32';
         if (params.sourceHandle === 'code_out_false') edgeStyle.stroke = '#c62828';
      }

      setEdges((eds) => addEdge({ ...params, type: 'smoothstep', animated, style: edgeStyle, data: { flowType } }, eds));
    }, [setEdges, edges, getNode]);

  const onEdgeClick = useCallback((_: React.MouseEvent, edge: Edge) => setEdges((eds) => eds.filter((e) => e.id !== edge.id)), [setEdges]);
  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => { lastActiveNodeIdRef.current = node.id; }, []); 
  const onNodeContextMenu = useCallback((event: React.MouseEvent, node: Node) => {
      event.preventDefault(); setErrorNodeId(null); lastActiveNodeIdRef.current = node.id; 
      if (node.type === 'input' || node.type === 'functionDefineNode') return; 
      setEditingNode(node); return node;
    }, [context, setEditingNode]);

  const addNode = useCallback((type: string, data: object) => {
      let nodeData = data; if (type === 'input') nodeData = {}; 
      let position: XYPosition; const panAmount = { x: 50, y: 100 }; 
      const lastNode = lastActiveNodeIdRef.current ? getNode(lastActiveNodeIdRef.current) : null; 
      if (lastNode) { position = { x: lastNode.position.x + panAmount.x, y: lastNode.position.y + panAmount.y }; } 
      else { position = screenToFlowPosition({ x: window.innerWidth / 2 - 100, y: window.innerHeight / 2 - 50 }); panAmount.x = 0; panAmount.y = 0; }
      const newNode: Node = { id: `${context}_node_${+new Date()}`, type, position, data: nodeData };
      setNodes((nds) => nds.concat(newNode)); lastActiveNodeIdRef.current = newNode.id;
      
      // [Fix] 정의된 safePanBy 호출
      if (context === 'main' && (panAmount.y > 0 || panAmount.x > 0)) safePanBy({ x: -panAmount.x, y: -panAmount.y });
    }, [context, screenToFlowPosition, setNodes, safePanBy, getNode]);

  const handleSaveEditModal = (newData: object) => { if (!editingNode) return; setNodes((nds) => nds.map((node) => (node.id === editingNode.id ? { ...node, data: newData } : node))); setEditingNode(null); };
  const handleDeleteNode = (nodeId: string) => { setNodes((nds) => nds.filter((n) => n.id !== nodeId)); setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId)); }; 
  
  // --- Visual Override Logic ---
  const visualNodes = useMemo(() => {
    const dataOutputs = new Map<string, string>();
    for (const node of nodes) { 
      if (['variableNode', 'arrayCreateNode', 'assignNode', 'promptNode', 'parseIntNode'].includes(node.type || '')) {
        dataOutputs.set(node.id, node.data.varName || 'var');
      } else if (['operationNode', 'arrayGetNode', 'functionCallNode'].includes(node.type || '')) {
        dataOutputs.set(node.id, node.data.outputVar || 'result');
      } else if (node.type === 'functionStart') {
         const params = (node.data.params || '').split(',').map((p:string) => p.trim());
         params.forEach((p:string) => dataOutputs.set(`${node.id}_${p}`, p));
      }
    }

    const inputEdges = new Map<string, Edge>();
    for (const edge of edges) {
      if (edge.data?.flowType === 'dataFlow' && edge.target && edge.targetHandle) {
        inputEdges.set(`${edge.target}/${edge.targetHandle}`, edge);
      }
    }

    const resolveVisualValue = (nodeId: string, handleIndex: number, manualValue: string) => {
      const edge = inputEdges.get(`${nodeId}/data_in_${handleIndex}`);
      if (edge) {
        const src = nodes.find(n => n.id === edge.source);
        if (src?.type === 'functionStart' && edge.sourceHandle?.startsWith('data_out_')) return { text: edge.sourceHandle.replace('data_out_', ''), overridden: true };
        const val = dataOutputs.get(edge.source);
        if (val) return { text: val, overridden: true };
      }
      return { text: manualValue || '', overridden: false };
    };

    return nodes.map(node => {
      let visualOverride: string | null = null;
      const nodeType = node.type;
      
      // A. Array Create
      if (nodeType === 'arrayCreateNode') {
        const count = node.data.inputCount || 0;
        if (count > 0) {
          const elements: string[] = [];
          for (let i = 0; i < count; i++) {
            const { text } = resolveVisualValue(node.id, i, 'null');
            elements.push(text);
          }
          visualOverride = `[${elements.join(', ')}]`;
        }
      }
      // B. Array Modify
      else if (nodeType === 'arrayModifyNode') {
        const action = node.data.action || 'push';
        if (action === 'push') {
          const { text: arr, overridden: o1 } = resolveVisualValue(node.id, 1, node.data.arrayVar);
          const { text: val, overridden: o2 } = resolveVisualValue(node.id, 2, node.data.valueExpr);
          if (o1 || o2) visualOverride = `${arr}.push(${val})`;
        } else {
          const { text: arr, overridden: o1 } = resolveVisualValue(node.id, 1, node.data.arrayVar);
          const { text: idx, overridden: o2 } = resolveVisualValue(node.id, 2, node.data.indexExpr);
          const { text: val, overridden: o3 } = resolveVisualValue(node.id, 3, node.data.valueExpr);
          if (o1 || o2 || o3) visualOverride = `${arr}[${idx}] = ${val}`;
        }
      }
      // C. Array Get
      else if (nodeType === 'arrayGetNode') {
        const { text: arr, overridden: o1 } = resolveVisualValue(node.id, 1, node.data.arrayVar);
        const { text: idx, overridden: o2 } = resolveVisualValue(node.id, 2, node.data.indexExpr);
        if (o1 || o2) visualOverride = `${arr}[${idx}]`;
      }
      
      // D. General Nodes (Prompt, ParseInt 포함)
      else if (['variableNode', 'printNode', 'assignNode', 'operationNode', 'functionCallNode', 'functionReturnNode', 'promptNode', 'parseIntNode'].includes(nodeType || '')) {
        const template = node.data.expression || node.data.value || node.data.args || node.data.message || node.data.inputStr || '';
        const { text, overridden } = resolveVisualValue(node.id, 1, template);
        if (overridden) visualOverride = text;
        
        // OperationNode 추가 처리
        if (nodeType === 'operationNode') {
           const { text: L } = resolveVisualValue(node.id, 1, node.data.opLeft);
           const { text: R } = resolveVisualValue(node.id, 2, node.data.opRight);
           if (L || R) visualOverride = `${L || 'A'} ${node.data.op || '+'} ${R || 'B'}`;
        }
      }
      
      // E. Control Nodes
      else if (['ifNode', 'whileNode'].includes(nodeType || '')) {
         const { text: L } = resolveVisualValue(node.id, 1, node.data.conditionLeft);
         const { text: R } = resolveVisualValue(node.id, 2, node.data.conditionRight);
         if (L || R) visualOverride = `${L || ''} ${node.data.conditionOp || '>'} ${R || ''}`;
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
    // [Fix] safePanBy 반환
    reactFlowUtils: { getNode, toObject, panBy: safePanBy, screenToFlowPosition },
    handlers: { onNodesChange, onEdgesChange, onConnect, onEdgeClick, onNodeClick, onNodeContextMenu, addNode, handleSaveEditModal, handleDeleteNode }
  };
};