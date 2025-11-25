/**
 * @file src/hooks/useFlowLogic.ts
 * @version V27.7-PanBy-Fix
 * @description [Fix] ReactFlowInstance 타입 오류 해결.
 * 'panBy' 메서드 대신 'getViewport'와 'setViewport'를 사용하여 이동 로직을 직접 구현.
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

  // [수정] panBy 제거, getViewport/setViewport 사용
  const { screenToFlowPosition, getNode, toObject, getViewport, setViewport } = useReactFlow();
  
  // [신규] panBy 직접 구현 (타입 오류 회피)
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

        if (sourceNode?.type !== 'ifNode' && sourceNode?.type !== 'whileNode' && sourceNode?.type !== 'functionDefineNode') {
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
      
      // WhileNode의 Return 핸들은 노란색으로 강조
      if (sourceNode?.type === 'whileNode' && params.targetHandle === 'loop_return') edgeStyle.stroke = '#ff8c00';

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
      if (node.type === 'input') return;
      // 서브그래프 진입용 노드는 컨텍스트 메뉴 대신 더블클릭 사용
      if (node.type === 'functionDefineNode') return node;
      setEditingNode(node); return node;
    }, [context, setEditingNode]);

  const addNode = useCallback((type: string, data: object) => {
      let nodeData = data; if (type === 'input') nodeData = {}; 
      let position: XYPosition; const panAmount = { x: 50, y: 100 }; 
      const lastNode = lastActiveNodeIdRef.current ? getNode(lastActiveNodeIdRef.current) : null; 
      if (lastNode) { position = { x: lastNode.position.x + panAmount.x, y: lastNode.position.y + panAmount.y }; } 
      else { 
        position = screenToFlowPosition({ x: window.innerWidth / 2 - 100, y: window.innerHeight / 2 - 50 });
        panAmount.x = 0; panAmount.y = 0;
      }
      const newNode: Node = { id: `${context}_node_${+new Date()}`, type, position, data: nodeData };
      setNodes((nds) => nds.concat(newNode)); lastActiveNodeIdRef.current = newNode.id;
      
      // [수정] 구현한 panBy 사용
      if (context === 'main' && (panAmount.y > 0 || panAmount.x > 0)) panBy({ x: -panAmount.x, y: -panAmount.y });
    }, [context, screenToFlowPosition, setNodes, panBy, getNode]);

  const handleSaveEditModal = (newData: object) => { if (!editingNode) return; setNodes((nds) => nds.map((node) => (node.id === editingNode.id ? { ...node, data: newData } : node))); setEditingNode(null); };
  const handleDeleteNode = (nodeId: string) => { setNodes((nds) => nds.filter((n) => n.id !== nodeId)); setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId)); }; 
  
  // --- 시각적 오버라이드 계산 ---
  const visualNodes = useMemo(() => {
    const dataOutputs = new Map<string, string>();
    for (const node of nodes) { 
      if (['variableNode', 'arrayCreateNode', 'assignNode'].includes(node.type || '')) {
        dataOutputs.set(node.id, node.data.varName || 'var');
      } else if (['operationNode', 'arrayGetNode'].includes(node.type || '')) {
        dataOutputs.set(node.id, node.data.outputVar || 'result');
      } else if (['functionStart'].includes(node.type || '')) {
         // 함수 파라미터 처리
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

    const resolveVisualInputs = (node: Node, template: string): { text: string, overridden: boolean } => {
      let resolvedTemplate = template;
      let hasOverride = false;
      const placeholders = template.match(/input_\d+/g) || [];
      for (const placeholder of placeholders) {
        const handleId = `data_in_${placeholder.split('_')[1]}`;
        const edge = inputEdges.get(`${node.id}/${handleId}`);
        if (edge) {
          let varName: string | undefined;
          
          // 1. FunctionStart의 파라미터 핸들인지 확인
          const sourceNode = nodes.find(n => n.id === edge.source);
          if (sourceNode?.type === 'functionStart' && edge.sourceHandle?.startsWith('data_out_')) {
             varName = edge.sourceHandle.replace('data_out_', '');
          } else {
             // 2. 일반 데이터 출력 확인
             varName = dataOutputs.get(edge.source);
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
               const sourceNode = nodes.find(n => n.id === edge.source);
               if (sourceNode?.type === 'functionStart' && edge.sourceHandle?.startsWith('data_out_')) {
                  val = edge.sourceHandle.replace('data_out_', '');
               } else {
                  val = dataOutputs.get(edge.source) || 'undefined';
               }
            }
            elements.push(val);
          }
          visualOverride = `[${elements.join(', ')}]`;
        }
      }
      // B. ArrayModifyNode
      else if (nodeType === 'arrayModifyNode') {
        const action = node.data.action || 'push';
        if (action === 'push') {
          const arr = resolveVisualInputs(node, node.data.arrayVar || 'input_1');
          const val = resolveVisualInputs(node, node.data.valueExpr || 'input_2');
          if (arr.overridden || val.overridden) visualOverride = `${arr.text}.push(${val.text})`;
        } else {
          const arr = resolveVisualInputs(node, node.data.arrayVar || 'input_1');
          const idx = resolveVisualInputs(node, node.data.indexExpr || 'input_2');
          const val = resolveVisualInputs(node, node.data.valueExpr || 'input_3');
          if (arr.overridden || idx.overridden || val.overridden) visualOverride = `${arr.text}[${idx.text}] = ${val.text}`;
        }
      }
      // C. 단일 값 노드 (Variable, Print 등)
      else if (['variableNode', 'printNode', 'assignNode', 'operationNode', 'functionCallNode', 'functionReturnNode'].includes(nodeType || '')) {
        const template = node.data.expression || node.data.value || node.data.args || '';
        const { text, overridden } = resolveVisualInputs(node, template);
        if (overridden) visualOverride = text;
      }
      // D. 제어문 (If, While)
      else if (['ifNode', 'whileNode'].includes(nodeType || '')) {
         // 3단 빌더 조건식 조립
         const leftMan = node.data.conditionLeft || '';
         const op = node.data.conditionOp || '>';
         const rightMan = node.data.conditionRight || '';
         
         // Wire Wins 적용
         // Left (input_1)
         let leftVal = leftMan;
         const leftEdge = inputEdges.get(`${node.id}/data_in_1`);
         if(leftEdge) {
            const src = nodes.find(n=>n.id===leftEdge.source);
            if(src?.type==='functionStart' && leftEdge.sourceHandle) leftVal = leftEdge.sourceHandle.replace('data_out_', '');
            else leftVal = dataOutputs.get(leftEdge.source) || leftVal;
         }
         
         // Right (input_2)
         let rightVal = rightMan;
         const rightEdge = inputEdges.get(`${node.id}/data_in_2`);
         if(rightEdge) {
            const src = nodes.find(n=>n.id===rightEdge.source);
            if(src?.type==='functionStart' && rightEdge.sourceHandle) rightVal = rightEdge.sourceHandle.replace('data_out_', '');
            else rightVal = dataOutputs.get(rightEdge.source) || rightVal;
         }
         
         visualOverride = `${leftVal} ${op} ${rightVal}`;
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
    reactFlowUtils: { getNode, toObject, panBy, screenToFlowPosition },
    handlers: { onNodesChange, onEdgesChange, onConnect, onEdgeClick, onNodeClick, onNodeContextMenu, addNode, handleSaveEditModal, handleDeleteNode, nodeTypes: {} } // nodeTypes는 App에서 주입
  };
};