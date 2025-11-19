/**
 * @file src/hooks/useFlowLogic.ts
 * @description (V21.5 - 함수 오버라이드 버그 수정)
 * [버그 수정] V21.0에서 누락되었던 'FunctionStartNode'의 매개변수
 * 시각적 오버라이드 로직을 'visualNodes' 훅에 추가합니다.
 * 이제 함수 내부에서 매개변수를 연결하면 즉시 변수명(예: 'n', 'a')으로 표시됩니다.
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

  const { screenToFlowPosition, getNode, panBy, toObject } = useReactFlow();

  const onConnect = useCallback(
    (params: Edge | Connection) => {
      if (params.source === params.target) {
        console.warn('⚠️ 자기 자신에게 노드를 연결할 수 없습니다.');
        return;
      }
      const sourcePrefix = params.sourceHandle?.split('_')[0];
      const targetPrefix = params.targetHandle?.split('_')[0];
      if (!sourcePrefix || !targetPrefix || sourcePrefix !== targetPrefix) {
        console.warn('⚠️ 호환되지 않는 연결입니다.');
        return;
      }

      const sourceNode = getNode(params.source!); 
      const targetNode = getNode(params.target!);

      const isSourceFuncDef = sourceNode?.type === 'functionDefineNode';
      const isTargetFuncDef = targetNode?.type === 'functionDefineNode';

      if (sourcePrefix === 'code') {
        if (isSourceFuncDef && !isTargetFuncDef) {
          console.warn('⚠️ 함수 정의는 다른 함수 정의와만 연결할 수 있습니다.');
          return;
        }
        if (!isSourceFuncDef && isTargetFuncDef) {
          console.warn('⚠️ 함수 정의는 다른 함수 정의와만 연결할 수 있습니다.');
          return;
        }

        if (sourceNode?.type !== 'ifNode' && sourceNode?.type !== 'repeatNode') {
          const sourceHasConnection = edges.some(
            (e) => e.source === params.source && e.sourceHandle === params.sourceHandle
          );
          if (sourceHasConnection) {
            console.warn('⚠️ 하나의 코드 흐름 출력부에서는 하나의 연결만 시작할 수 있습니다.');
            return;
          }
        }
        const targetHasConnection = edges.some(
          (e) => e.target === params.target && e.targetHandle === params.targetHandle
        );
        if (targetHasConnection) {
          console.warn('⚠️ 하나의 코드 흐름 입력부에는 하나의 연결만 받을 수 있습니다.');
          return;
        }
      }
      
      let flowType = 'codeFlow';
      let animated = false;
      let edgeStyle: React.CSSProperties = {}; 
      if (sourcePrefix === 'data') {
        flowType = 'dataFlow';
        animated = true;
      }
      
      if (sourceNode?.type === 'repeatNode' && params.sourceHandle === 'code_out_body') {
        edgeStyle = { stroke: '#ff8c00', strokeWidth: 2.5 };
      }
      if (sourceNode?.type === 'ifNode' && (params.sourceHandle === 'code_out_true' || params.sourceHandle === 'code_out_false')) {
         edgeStyle = { stroke: '#f0ad4e', strokeWidth: 2.5 }; 
      }

      const newEdge = {
        ...params,
        type: 'smoothstep',
        animated: animated,
        data: { flowType: flowType },
        style: edgeStyle, 
      };
      setEdges((eds) => addEdge(newEdge, eds));
    },
    [setEdges, edges, getNode]
  );

  const onEdgeClick = useCallback(
    (_: React.MouseEvent, edge: Edge) => setEdges((eds) => eds.filter((e) => e.id !== edge.id)),
    [setEdges]
  );

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    lastActiveNodeIdRef.current = node.id;
  }, []); 

  const onNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: Node) => {
      event.preventDefault();
      setErrorNodeId(null); 
      lastActiveNodeIdRef.current = node.id; 
      
      if (node.type === 'input' || (context !== 'main' && node.type === 'bodyInput')) {
        console.warn('⚠️ "시작" 노드는 수정할 수 없습니다.');
        return;
      }

      if (node.type === 'ifNode' || node.type === 'repeatNode' || node.type === 'functionDefineNode') {
        return node; 
      }
      
      setEditingNode(node);
      return node;
    },
    [context, setEditingNode]
  );

  const addNode = useCallback(
    (type: string, data: object) => {
      let nodeData = data;
      if (type === 'input' || type === 'bodyInput') nodeData = {}; 
      
      let position: XYPosition;
      const panAmount = { x: 50, y: 100 }; 
      const lastNodeId = lastActiveNodeIdRef.current;
      const lastNode = lastNodeId ? getNode(lastNodeId) : null; 

      if (lastNode) {
        position = { x: lastNode.position.x + panAmount.x, y: lastNode.position.y + panAmount.y };
      } else {
        if (context === 'main') {
          position = screenToFlowPosition({
            x: window.innerWidth / 2,
            y: (window.innerHeight - 250) / 2 - 100,
          });
        } else {
          position = screenToFlowPosition({
            x: (window.innerWidth * 0.9) / 2 - 200, 
            y: (window.innerHeight * 0.85) / 2 - 100,
          });
        }
        panAmount.x = 0; 
        panAmount.y = 0;
      }
      const newNode: Node = {
        id: `${context}_node_${+new Date()}`,
        type,
        position,
        data: nodeData,
      };
      setNodes((nds) => nds.concat(newNode));
      lastActiveNodeIdRef.current = newNode.id;
      if (context === 'main' && (panAmount.y > 0 || panAmount.x > 0)) {
        panBy({ x: -panAmount.x, y: -panAmount.y, duration: 300 });
      }
    },
    [context, screenToFlowPosition, setNodes, panBy, getNode]
  );

  const handleSaveEditModal = (newData: object) => {
    if (!editingNode) return;
    setNodes((nds) => nds.map((node) => (node.id === editingNode.id ? { ...node, data: newData } : node)));
    setEditingNode(null);
  };

  const handleDeleteNode = (nodeId: string) => {
    setNodes((nds) => nds.filter((n) => n.id !== nodeId));
    setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
  }; 
  
  // --- 시각적 오버라이드 계산 (V21.5 수정) ---
  const visualNodes = useMemo(() => {
    console.log(`[LOG] 🕸️ Web (V21.5) [${context}]: 'visualNodes' 재계산 중...`);
    
    // 1. Data Outputs Map (일반 노드)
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
      }
      // [참고] functionStart는 핸들 이름에서 동적으로 파싱
    }

    // 2. Input Edges Map
    const inputEdges = new Map<string, Edge>();
    for (const edge of edges) {
      if (edge.data?.flowType === 'dataFlow' && edge.target && edge.targetHandle) {
        inputEdges.set(`${edge.target}/${edge.targetHandle}`, edge);
      }
    }

    // 3. Resolve Helper (V21.5: FunctionStartNode 핸들 파싱 추가)
    const resolveVisualInputs = (node: Node, template: string): { text: string, overridden: boolean } => {
      let resolvedTemplate = template;
      let hasOverride = false;
      const placeholders = template.match(/input_\d+/g) || [];
      
      for (const placeholder of placeholders) {
        const handleId = `data_in_${placeholder.split('_')[1]}`;
        const edge = inputEdges.get(`${node.id}/${handleId}`);
        
        if (edge) {
          let varName: string | undefined;
          // [V21.5] 소스 노드가 FunctionStartNode인 경우 핸들에서 이름 추출
          // (getNode를 사용할 수 없으므로 핸들 ID 패턴으로 추론)
          // FunctionStartNode 핸들 ID 패턴: "data_out_paramName"
          if (edge.sourceHandle?.startsWith('data_out_')) {
             // "data_out_" (9글자) 제거
             varName = edge.sourceHandle.substring(9); 
          } else {
             // 일반 노드는 맵에서 조회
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

    // 4. Apply Overrides
    return nodes.map(node => {
      let visualOverride: string | null = null;
      const nodeType = node.type;
      
      // A. 단일 값 노드
      if (['variableNode', 'arrayCreateNode', 'printNode', 'repeatNode'].includes(nodeType || '')) {
        const edge = inputEdges.get(`${node.id}/data_in_1`);
        if (edge) {
           if (edge.sourceHandle?.startsWith('data_out_')) {
              visualOverride = edge.sourceHandle.substring(9);
           } else {
              visualOverride = dataOutputs.get(edge.source) || null;
           }
        }
      } 
      // B. 표현식 노드 (FunctionCallNode 포함)
      else if (['assignNode', 'operationNode', 'ifNode', 'functionCallNode'].includes(nodeType || '')) {
        const template = node.data.expression || node.data.condition || node.data.value || node.data.args || '';
        const { text, overridden } = resolveVisualInputs(node, template);
        if (overridden) visualOverride = text;
      }
      // C. 배열 노드
      else if (nodeType === 'arrayPushNode') {
        const arr = resolveVisualInputs(node, node.data.arrayVar || 'input_1');
        const val = resolveVisualInputs(node, node.data.valueExpr || 'input_2');
        if (arr.overridden || val.overridden) visualOverride = `${arr.text}.push(${val.text})`;
      }
      else if (nodeType === 'arraySetNode') {
        const arr = resolveVisualInputs(node, node.data.arrayVar || 'input_1');
        const idx = resolveVisualInputs(node, node.data.indexExpr || 'input_2');
        const val = resolveVisualInputs(node, node.data.valueExpr || 'input_3');
        if (arr.overridden || idx.overridden || val.overridden) visualOverride = `${arr.text}[${idx.text}] = ${val.text}`;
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
    handlers: { onNodesChange, onEdgesChange, onConnect, onEdgeClick, onNodeClick, onNodeContextMenu, addNode, handleSaveEditModal, handleDeleteNode }
  };
};