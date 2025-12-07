/**
 * @file src/hooks/useFlowLogic.ts
 * @version V31.4-Final-Refactored
 * @role 시각적 오버라이드 기능, 연결 간 스타일 / 애니메이션 등 공통 기능 처리 로직
 * @contributors
 *  - 이정교 : 해당 기능 구현 및 코드 분리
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
  
  // [Fix] 안전한 Pan 동작 함수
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

      // 스타일 및 애니메이션 설정
      let flowType = 'codeFlow';
      let animated = false;
      let edgeStyle: React.CSSProperties = { strokeWidth: 2, stroke: '#555' }; 
      
      if (sourcePrefix === 'data') {
        flowType = 'dataFlow';
        animated = true;
        edgeStyle.stroke = '#3498db'; 
      }
      
      const sourceNode = getNode(params.source!); 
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
      setEditingNode(node);
    }, [context, setEditingNode]);

  const addNode = useCallback((type: string, data: object) => {
      let nodeData = data; if (type === 'input') nodeData = {}; 
      let position: XYPosition; const panAmount = { x: 50, y: 100 }; 
      const lastNode = lastActiveNodeIdRef.current ? getNode(lastActiveNodeIdRef.current) : null; 
      
      if (lastNode) { position = { x: lastNode.position.x + panAmount.x, y: lastNode.position.y + panAmount.y }; } 
      else { position = screenToFlowPosition({ x: window.innerWidth / 2 - 100, y: window.innerHeight / 2 - 50 }); panAmount.x = 0; panAmount.y = 0; }
      
      const newNode: Node = { id: `${context}_node_${+new Date()}`, type, position, data: nodeData };
      setNodes((nds) => nds.concat(newNode)); lastActiveNodeIdRef.current = newNode.id;
      
      if (context === 'main' && (panAmount.y > 0 || panAmount.x > 0)) safePanBy({ x: -panAmount.x, y: -panAmount.y });
    }, [context, screenToFlowPosition, setNodes, safePanBy, getNode]);

  const handleSaveEditModal = (newData: object) => { if (!editingNode) return; setNodes((nds) => nds.map((node) => (node.id === editingNode.id ? { ...node, data: newData } : node))); setEditingNode(null); };
  const handleDeleteNode = (nodeId: string) => { setNodes((nds) => nds.filter((n) => n.id !== nodeId)); setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId)); }; 
  
  // ---------------------------------------------------------
  // Visual Override Logic (선 연결 시 값 표시)
  // ---------------------------------------------------------
  const visualNodes = useMemo(() => {
    // 1. 변수명 매핑 생성
    const dataOutputs = new Map<string, string>();
    for (const node of nodes) { 
      const type = node.type || '';
      if (['variableNode', 'arrayCreateNode', 'assignNode', 'promptNode', 'parseIntNode'].includes(type)) {
        dataOutputs.set(node.id, node.data.varName || 'var');
      } else if (['operationNode', 'arrayGetNode', 'functionCallNode'].includes(type)) {
        dataOutputs.set(node.id, node.data.outputVar || 'result');
      } else if (type === 'functionStart') {
         const params = (node.data.params || '').split(',').map((p:string) => p.trim());
         params.forEach((p:string) => dataOutputs.set(`${node.id}_${p}`, p));
      }
    }

    // 2. 연결된 엣지 매핑
    const inputEdges = new Map<string, Edge>();
    for (const edge of edges) {
      if (edge.data?.flowType === 'dataFlow' && edge.target && edge.targetHandle) {
        inputEdges.set(`${edge.target}/${edge.targetHandle}`, edge);
      }
    }

    // 3. 값 해석 함수
    const resolveVisualValue = (nodeId: string, handleIndex: number, manualValue: string) => {
      const edge = inputEdges.get(`${nodeId}/data_in_${handleIndex}`);
      if (edge) {
        const src = nodes.find(n => n.id === edge.source);
        if (src?.type === 'functionStart' && edge.sourceHandle?.startsWith('data_out_')) {
            return { text: edge.sourceHandle.replace('data_out_', ''), overridden: true };
        }
        const val = dataOutputs.get(edge.source);
        if (val) return { text: val, overridden: true };
      }
      return { text: manualValue || '', overridden: false };
    };

    // 4. 각 노드별 오버라이드 적용
    return nodes.map(node => {
      let visualOverride: string | null = null;
      const nodeType = node.type;
      
      switch (nodeType) {
        case 'arrayCreateNode': {
          const count = node.data.inputCount || 0;
          if (count > 0) {
            const elements = Array.from({ length: count }).map((_, i) => resolveVisualValue(node.id, i, 'null').text);
            visualOverride = `[${elements.join(', ')}]`;
          }
          break;
        }
        case 'arrayModifyNode': {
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
          break;
        }
        case 'arrayGetNode': {
          const { text: arr, overridden: o1 } = resolveVisualValue(node.id, 1, node.data.arrayVar);
          const { text: idx, overridden: o2 } = resolveVisualValue(node.id, 2, node.data.indexExpr);
          if (o1 || o2) visualOverride = `${arr}[${idx}]`;
          break;
        }
        case 'operationNode': {
           const { text: L, overridden: o1 } = resolveVisualValue(node.id, 1, node.data.opLeft);
           const { text: R, overridden: o2 } = resolveVisualValue(node.id, 2, node.data.opRight);
           if (o1 || o2) visualOverride = `${L || 'A'} ${node.data.op || '+'} ${R || 'B'}`;
           break;
        }
        case 'ifNode':
        case 'whileNode': {
           const { text: L, overridden: o1 } = resolveVisualValue(node.id, 1, node.data.conditionLeft);
           const { text: R, overridden: o2 } = resolveVisualValue(node.id, 2, node.data.conditionRight);
           if (o1 || o2) visualOverride = `${L || ''} ${node.data.conditionOp || '>'} ${R || ''}`;
           break;
        }
        default: {
          if (['variableNode', 'printNode', 'assignNode', 'functionCallNode', 'functionReturnNode', 'promptNode', 'parseIntNode'].includes(nodeType || '')) {
            const template = node.data.expression || node.data.value || node.data.args || node.data.message || node.data.inputStr || '';
            const { text, overridden } = resolveVisualValue(node.id, 1, template);
            if (overridden) visualOverride = text;
          }
        }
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