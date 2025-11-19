/**
 * @file src/hooks/useFlowLogic.ts
 * @description (V19.0-Step3 - 훅 리팩토링 완성)
 * [버그 수정] V19.0-Step2에서 'App.tsx'와 'SubgraphEditor.tsx'가
 * 'useReactFlow'를 중복 호출하던 버그를 수정합니다.
 * [수정] 'useFlowLogic' 훅이 'useReactFlow'를 *유일하게* 호출하고,
 * 'getNode', 'toObject' 등을 반환 객체에 포함시켜 부모에게 전달합니다.
 * [수정] 'onConnect' 핸들러가 'getNode'를 다시 사용하도록 복원합니다.
 */
import { useState, useCallback, useMemo, useRef } from 'react';
import {
  useNodesState,
  useEdgesState,
  addEdge,
  useReactFlow,
} from 'reactflow';
import type { Node, Edge, Connection, XYPosition } from 'reactflow';

type FlowContext = string;

/**
 * React Flow의 모든 핵심 로직을 관리하는 커스텀 훅
 */
export const useFlowLogic = (
  initialNodes: Node[],
  initialEdges: Edge[],
  context: FlowContext
) => {
  // 1. 핵심 상태 관리 (Nodes, Edges)
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // 2. UI 상태 관리 (오류, 모달)
  const [errorNodeId, setErrorNodeId] = useState<string | null>(null);
  const [editingNode, setEditingNode] = useState<Node | null>(null); 

  // 3. 지능형 자동 배치를 위한 Ref (V17.8)
  const lastActiveNodeIdRef = useRef<string | null>(null);

  // 4. [수정 V19.0] React Flow 유틸리티 (훅 내부에서 *유일하게* 호출)
  const { screenToFlowPosition, getNode, panBy, toObject } = useReactFlow();

  // --- 5. 핵심 핸들러 ---

  // [수정 V19.0] 'onConnect' 핸들러 (getNode 복원)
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

      // [복원 V19.0] V17.4 로직 (If/Repeat 예외 처리)
      const sourceNode = getNode(params.source!); 
      
      if (sourcePrefix === 'code') {
        // [복원 V18.0] 서브-그래프가 적용된 노드들은 여러 출력 불가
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
      
      // [복원 V17.4] 엣지 스타일링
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
    [setEdges, edges, getNode] // [수정 V19.0] 'getNode' 의존성 복원
  );

  // 'onEdgeClick' (V19.0-Step1과 동일)
  const onEdgeClick = useCallback(
    (_: React.MouseEvent, edge: Edge) => setEdges((eds) => eds.filter((e) => e.id !== edge.id)),
    [setEdges]
  );

  // 'onNodeClick' (V19.0-Step1과 동일)
  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    lastActiveNodeIdRef.current = node.id;
  }, []); 

  // 'onNodeContextMenu' (V19.0-Step1과 동일)
  const onNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: Node) => {
      event.preventDefault();
      setErrorNodeId(null); 
      lastActiveNodeIdRef.current = node.id; 
      
      if (node.type === 'input' || 
          (context !== 'main' && (node.type === 'bodyInput'))) {
        console.warn('⚠️ "시작" 노드는 수정할 수 없습니다.');
        return;
      }

      if (node.type === 'ifNode' || node.type === 'repeatNode') {
        return node; 
      }
      
      setEditingNode(node);
      return node;
    },
    [context, setEditingNode]
  );

  // 'addNode' (V19.0-Step1과 동일)
  const addNode = useCallback(
    (type: string, data: object) => {
      // ... (V19.0-Step1과 동일) ...
      let nodeData = data;
      if (type === 'input' || type === 'bodyInput') nodeData = {}; 
      let position: XYPosition;
      const panAmount = { x: 50, y: 100 }; 
      const lastNodeId = lastActiveNodeIdRef.current;
      const lastNode = lastNodeId ? getNode(lastNodeId) : null; 
      if (lastNode) {
        position = { 
          x: lastNode.position.x + panAmount.x, 
          y: lastNode.position.y + panAmount.y 
        };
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

  // 'handleSaveEditModal' (V19.0-Step1과 동일)
  const handleSaveEditModal = (newData: object) => {
    if (!editingNode) return;
    setNodes((nds) =>
      nds.map((node) => (node.id === editingNode.id ? { ...node, data: newData } : node))
    );
    setEditingNode(null);
  };

  // 'handleDeleteNode' (V19.0-Step1과 동일)
  const handleDeleteNode = (nodeId: string) => {
    setNodes((nds) => nds.filter((n) => n.id !== nodeId));
    setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
  }; 
  
  // 'visualNodes' (V19.0-Step1과 동일 - 생략)
  const visualNodes = useMemo(() => {
    // ... (V19.0-Step1의 'visualNodes' 로직 전체) ...
    // [주석] V19.0: 'getNode'는 이 훅 스코프 내부에 있으므로
    // 이 'useMemo'는 'App.tsx' 또는 'SubgraphEditor.tsx'에서
    // 'getNode'를 전달받을 필요 없이 정상 작동합니다.
    console.log(`[LOG] 🕸️ Web (V19.0) [${context}]: 'visualNodes' 재계산 중...`);
    const dataOutputs = new Map<string, string>();
    for (const node of nodes) { 
      if (node.type === 'variableNode' || node.type === 'arrayCreateNode') {
        dataOutputs.set(node.id, node.data.varName || 'var');
      } else if (node.type === 'operationNode') {
        dataOutputs.set(node.id, node.data.outputVar || 'result');
      } else if (node.type === 'assignNode') {
        dataOutputs.set(node.id, node.data.varName || 'var');
      }
      else if (node.type === 'bodyInput') {
        dataOutputs.set(node.id, 'loopIndex');
      }
    }
    const dataConnections = new Map<string, string>();
    const dataEdges = edges.filter(edge => edge.data?.flowType === 'dataFlow');
    for (const edge of dataEdges) {
      if (edge.target && edge.targetHandle) {
        dataConnections.set(`${edge.target}/${edge.targetHandle}`, edge.source);
      }
    }
    const resolveVisualInputs = (node: Node, template: string): { 
      text: string, 
      overridden: boolean 
    } => {
      let resolvedTemplate = template;
      let hasOverride = false;
      const placeholders = template.match(/input_\d+/g) || [];
      for (const placeholder of placeholders) {
        const handleId = `data_in_${placeholder.split('_')[1]}`;
        const sourceNodeId = dataConnections.get(`${node.id}/${handleId}`);
        if (sourceNodeId) {
          const varName = dataOutputs.get(sourceNodeId);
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
      if (nodeType === 'variableNode' || 
          nodeType === 'arrayCreateNode' || 
          nodeType === 'printNode' || 
          nodeType === 'repeatNode') {
        const sourceNodeId = dataConnections.get(`${node.id}/data_in_1`);
        if (sourceNodeId) {
          const varName = dataOutputs.get(sourceNodeId);
          if (varName) {
            visualOverride = varName;
          }
        }
      } else if (nodeType === 'assignNode' ||
                 nodeType === 'operationNode' || 
                 nodeType === 'ifNode') {
        const template = (
          node.data.expression || 
          node.data.condition ||  
          node.data.value ||      
          ''
        );
        const { text, overridden } = resolveVisualInputs(node, template);
        if (overridden) {
          visualOverride = text;
        }
      }
      else if (nodeType === 'arrayPushNode') {
        const arrTpl = node.data.arrayVar || 'input_1';
        const valTpl = node.data.valueExpr || 'input_2';
        const arr = resolveVisualInputs(node, arrTpl);
        const val = resolveVisualInputs(node, valTpl);
        if (arr.overridden || val.overridden) {
          visualOverride = `${arr.text}.push(${val.text})`;
        }
      }
      else if (nodeType === 'arraySetNode') {
        const arrTpl = node.data.arrayVar || 'input_1';
        const idxTpl = node.data.indexExpr || 'input_2';
        const valTpl = node.data.valueExpr || 'input_3';
        const arr = resolveVisualInputs(node, arrTpl);
        const idx = resolveVisualInputs(node, idxTpl);
        const val = resolveVisualInputs(node, valTpl);
        if (arr.overridden || idx.overridden || val.overridden) {
          visualOverride = `${arr.text}[${idx.text}] = ${val.text}`;
        }
      }
      const errorStyle = node.id === errorNodeId 
        ? { 
            border: '2px solid #D32F2F', 
            boxShadow: '0 0 10px rgba(211, 47, 47, 0.5)' 
          } 
        : undefined;

      return {
        ...node,
        style: errorStyle,
        data: {
          ...node.data,
          _visualOverride: visualOverride,
        },
      };
    });
  }, [nodes, edges, errorNodeId, getNode]); // [수정 V19.0] 'getNode' 의존성 추가

  // --- 7. 훅 반환 ---
  return {
    nodes,
    edges,
    visualNodes, 
    editingNode, 
    errorNodeId, 
    setErrorNodeId, 
    setEditingNode,
    setNodes,
    setEdges,
    
    // [추가 V19.0-Step3] React Flow 유틸리티 반환
    reactFlowUtils: {
      getNode,
      toObject,
      panBy,
      screenToFlowPosition,
    },
    
    handlers: {
      onNodesChange,
      onEdgesChange,
      onConnect,
      onEdgeClick,
      onNodeClick,
      onNodeContextMenu,
      addNode,
      handleSaveEditModal,
      handleDeleteNode,
    }
  };
};