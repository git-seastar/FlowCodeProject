/**
 * @file App.tsx
 * @description (V16.2 - 표현식 오버라이드)
 * [수정] 'visualNodes' 'useMemo' 훅을 V16.2로 업그레이드합니다.
 * 'OperationNode'와 'IfNode'의 'data_in' 연결을 감지하여,
 * 'input_1 + 10' 같은 표현식을 'myVar + 10'으로 실시간 치환(Override)하여
 * '_visualOverride' prop으로 주입합니다.
 */

import React, { 
  useState, 
  useCallback, 
  useEffect, 
  useRef,
  useMemo, 
} from 'react';
import ReactFlow, {
  Controls,
  Background,
  addEdge,
  useNodesState,
  useEdgesState,
  ReactFlowProvider,
  useReactFlow,
} from 'reactflow';
import type { Node, Edge, Connection, Viewport } from 'reactflow';
import 'reactflow/dist/style.css'; 

// --- 커스텀 컴포넌트 import (V15.6과 동일) ---
import { BottomPanel } from './components/BottomPanel';
import { VariableNode } from './components/VariableNode';
import { PrintNode } from './components/PrintNode';
import { OperationNode } from './components/OperationNode';
import { InputNode } from './components/InputNode';
import { EditModal } from './components/EditModal';
import { IfNode } from './components/IfNode'; 
import { RepeatNode } from './components/RepeatNode';
import { AssignNode } from './components/AssignNode';

// 로컬 컴파일러 import
import { generateJavaScriptCode } from './compiler'; 

// --- (V15.9.1과 동일 - 생략) ---
// --- 초기 데이터 및 설정 ---
const initialFlow = JSON.parse(localStorage.getItem('flowcode_save') || 'null');
const initialNodes: Node[] = initialFlow?.nodes || [];
const initialEdges: Edge[] = initialFlow?.edges || [];
const initialViewport: Viewport = initialFlow?.viewport || { x: 0, y: 0, zoom: 1 };

const nodeTypes = {
  input: InputNode,
  variableNode: VariableNode,
  assignNode: AssignNode,
  printNode: PrintNode,
  operationNode: OperationNode, 
  ifNode: IfNode,
  repeatNode: RepeatNode,
};

// --- (V15.9.1과 동일 - 생략) ---
// --- 오류 메시지 파서 ---
const parseErrorMessage = (message: string): { 
  nodeId: string | null, 
  code: string | null, 
  cleanMessage: string 
} => {
  // ... (V15.9.1과 동일) ...
  let cleanMessage = message;
  const nodeMatch = message.match(/\[NODE_ID:(.*?)\]/);
  const nodeId = nodeMatch ? nodeMatch[1] : null;
  if (nodeMatch) {
    cleanMessage = cleanMessage.replace(nodeMatch[0], '');
  }
  const codeMatch = message.match(/\[(E\d+)\]/);
  const code = codeMatch ? codeMatch[1] : null;
  if (codeMatch) {
    cleanMessage = cleanMessage.replace(codeMatch[0], '');
  }
  return { nodeId, code, cleanMessage: cleanMessage.trim() };
};

const getFriendlyErrorMessage = (code: string | null, cleanMessage: string): string => {
  // ... (V15.9.1과 동일) ...
  switch (code) {
    case 'E101': 
      return "입력 오류 💡\n이 노드는 'data_in' (상단 핸들)에 데이터가 연결되어야 합니다. 'input_1'을 사용하려면 변수 노드 등을 연결해주세요.";
    case 'E102':
      return "연결 오류 💡\n데이터를 제공하지 않는 노드(예: '출력' 노드)에서 데이터(상/하)를 연결했습니다. '변수 선언', '값 할당', '연산' 노드에서만 데이터를 연결할 수 있습니다.";
    default:
      return `예측하지 못한 오류가 발생했습니다 🐞\nLOG: ${cleanMessage}`;
  }
};

// --- JS 실행기 (V15.0과 동일) ---
const executeJavaScriptCode = (code: string): Promise<string> => {
  // ... (V15.0과 동일 - 생략) ...
  return new Promise((resolve, reject) => {
    try {
      const __output: any[] = [];
      console.log("[LOG] 🕸️ Web (V15.0): JS 실행 시도...", code);
      const func = new Function('__output', code);
      func(__output); 
      console.log("[LOG] 🕸️ Web (V15.0): JS 실행 성공. 결과:", __output); 
      const resultString = __output.map(String).join('\n');
      resolve(resultString.trim() || '(출력 없음)');
    } catch (err: any) { 
      console.error("[LOG] 🕸️ Web (V15.8): JS 실행(Runtime) 오류!", err);
      reject(err);
    }
  });
};

function FlowEditor() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [consoleContent, setConsoleContent] = useState<string>('// "실행" 버튼을 눌러주세요.');
  const [editingNode, setEditingNode] = useState<Node | null>(null);
  const [errorNodeId, setErrorNodeId] = useState<string | null>(null);

  const debounceTimerRef = useRef<number | null>(null);
  const { screenToFlowPosition, getNode, toObject } = useReactFlow();

  // --- (V15.9.1과 동일 - 생략) ---
  // 'onConnect'
  const onConnect = useCallback(
    // ... (V15.5와 동일) ...
    (params: Edge | Connection) => {
      if (params.source === params.target) {
        setConsoleContent('⚠️ 자기 자신에게 노드를 연결할 수 없습니다.');
        return;
      }
      const sourcePrefix = params.sourceHandle?.split('_')[0];
      const targetPrefix = params.targetHandle?.split('_')[0];
      if (!sourcePrefix || !targetPrefix || sourcePrefix !== targetPrefix) {
        setConsoleContent('⚠️ 호환되지 않는 연결입니다.');
        return;
      }
      const sourceNode = getNode(params.source!);
      if (sourcePrefix === 'code') {
        if (sourceNode?.type !== 'ifNode' && sourceNode?.type !== 'repeatNode') {
          const sourceHasConnection = edges.some(
            (e) => e.source === params.source && e.sourceHandle === params.sourceHandle
          );
          if (sourceHasConnection) {
            setConsoleContent('⚠️ 하나의 코드 흐름 출력부에서는 하나의 연결만 시작할 수 있습니다.');
            return;
          }
        }
        const targetHasConnection = edges.some(
          (e) => e.target === params.target && e.targetHandle === params.targetHandle
        );
        if (targetHasConnection) {
          setConsoleContent('⚠️ 하나의 코드 흐름 입력부에는 하나의 연결만 받을 수 있습니다.');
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
  // 'onEdgeClick'
  const onEdgeClick = useCallback(
    (_, edge: Edge) => setEdges((eds) => eds.filter((e) => e.id !== edge.id)),
    [setEdges]
  );
  // 'addNode'
  const addNode = useCallback(
    (type: string, data: object) => {
      let nodeData = data;
      if (type === 'input') nodeData = {};
      const position = screenToFlowPosition({
        x: window.innerWidth / 2,
        y: (window.innerHeight - 250) / 2 - 50,
      });
      const newNode: Node = {
        id: `node_${+new Date()}`,
        type,
        position,
        data: nodeData,
      };
      setNodes((nds) => nds.concat(newNode));
    },
    [screenToFlowPosition, setNodes]
  );
  // 'getWebView'
  const getWebView = () => {
    const webView = (window as any).ReactNativeWebView;
    if (!webView) {
      console.warn("[LOG] 🕸️ Web (V15.0): ReactNativeWebView가 없습니다.");
    }
    return webView;
  };
  // 'requestCodePreview'
  const requestCodePreview = useCallback(() => {
    if (nodes.length === 0) {
      setConsoleContent('// 노드를 추가해주세요.');
      return;
    }
    try {
      setErrorNodeId(null);
      console.log("[LOG] 🕸️ Web (V15.0): 'REQUEST_CODE_PREVIEW' (로컬) 실행.");
      const jsCode = generateJavaScriptCode(nodes, edges);
      setConsoleContent(jsCode); 
    } catch (err: any) {
      console.warn('[LOG] 🕸️ Web (V15.9): 코드 미리보기 (로컬) 실패', err);
      const { nodeId, code, cleanMessage } = parseErrorMessage(String(err.message));
      const friendlyMessage = getFriendlyErrorMessage(code, cleanMessage);
      setErrorNodeId(nodeId);
      setConsoleContent(`🚨 컴파일 오류:\n${friendlyMessage}`);
    }
  }, [nodes, edges, setNodes]);
  // 'handleRunCode'
  const handleRunCode = async () => { 
    setConsoleContent('컴파일 중...');
    try {
      setErrorNodeId(null);
      const jsCode = generateJavaScriptCode(nodes, edges);
      console.log("[LOG] 🕸️ Web (V15.0): 로컬 컴파일 완료.");
      if (jsCode.trim().startsWith('//')) {
        setConsoleContent(`🚨 컴파일 오류:\n${jsCode}`);
        return; 
      }
      setConsoleContent('실행 중...');
      const result = await executeJavaScriptCode(jsCode);
      setConsoleContent(`✅ 실행 결과:\n${result}`);
      console.log("[LOG] 🕸️ Web (V15.0): 로컬 실행 성공.");
    } catch (error: any) { 
      console.error("[LOG] 🕸️ Web (V15.9): 로컬 실행 중 오류!", error);
      const { nodeId, code, cleanMessage } = parseErrorMessage(String(error.message || error));
      const friendlyMessage = getFriendlyErrorMessage(code, cleanMessage);
      setErrorNodeId(nodeId);
      setConsoleContent(`🚨 실행 오류:\n${friendlyMessage}`);
    }
  };
  // 'handleSaveCode'
  const handleSaveCode = () => {
    try {
      const flowData = toObject();
      localStorage.setItem('flowcode_save', JSON.stringify(flowData));
      setConsoleContent('💾 플로우가 성공적으로 저장되었습니다.');
    } catch (err: any) {
      setConsoleContent(`🚨 저장 중 오류가 발생했습니다: ${err.message}`);
    }
  };
  // 'onNodeContextMenu'
  const onNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: Node) => {
      event.preventDefault();
      setErrorNodeId(null);
      if (node.type === 'input') {
        setConsoleContent('⚠️ "시작" 노드는 수정할 수 없습니다.');
        return;
      }
      setEditingNode(node);
    },
    [setEditingNode] 
  );
  // 'handleSave'
  const handleSave = (newData: object) => {
    if (!editingNode) return;
    setNodes((nds) =>
      nds.map((node) => (node.id === editingNode.id ? { ...node, data: newData } : node))
    );
    setEditingNode(null);
  };
  // 'handleDeleteNode'
  const handleDeleteNode = (nodeId: string) => {
    setNodes((nds) => nds.filter((n) => n.id !== nodeId));
    setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
  }; 
  // 'useEffect[handleNativeMessage]'
  useEffect(() => {
    console.log("[LOG] 🕸️ Web (V15.0): 네이티브 메시지 리스너 등록.");
    const handleNativeMessage = async (event: MessageEvent) => {
      console.log("[LOG] 🕸️ Web (V15.0): 네이티브로부터 메시지 수신! (Raw):", event.data);
      if (typeof event.data !== 'string' || !event.data) return;
      let data;
      try { data = JSON.parse(event.data); } catch { return; }
      switch (data.type) {
        case 'NATIVE_IS_READY':
          console.log("[LOG] 🕸️ Web (V15.0): 'NATIVE_IS_READY' 수신. 첫 (로컬) 미리보기 요청.");
          requestCodePreview();
          break;
      }
    };
    window.addEventListener('message', handleNativeMessage as EventListener);
    return () => window.removeEventListener('message', handleNativeMessage as EventListener);
  }, [setNodes, requestCodePreview]); 
  // 'useEffect[debounceTimerRef]'
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = window.setTimeout(() => {
      requestCodePreview();
    }, 500); // 500ms 디바운스
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [nodes, edges, requestCodePreview]);

  
  // [수정 V16.2] 'visualNodes' 'useMemo' 훅 (표현식 오버라이드 로직 추가)
  const visualNodes = useMemo(() => {
    console.log("[LOG] 🕸️ Web (V16.2): 'visualNodes' (통합) 재계산 중...");
    
    // 1. 'dataOutputs' 맵 생성 (V16.1과 동일)
    const dataOutputs = new Map<string, string>();
    for (const node of nodes) { 
      if (node.type === 'variableNode') {
        dataOutputs.set(node.id, node.data.varName || 'var');
      } else if (node.type === 'operationNode') {
        dataOutputs.set(node.id, node.data.outputVar || 'result');
      } else if (node.type === 'assignNode') {
        dataOutputs.set(node.id, node.data.varName || 'var');
      }
    }

    // 2. 'dataConnections' 맵 생성 (V16.1과 동일)
    const dataConnections = new Map<string, string>();
    const dataEdges = edges.filter(edge => edge.data?.flowType === 'dataFlow');
    for (const edge of dataEdges) {
      if (edge.target && edge.targetHandle) {
        dataConnections.set(`${edge.target}/${edge.targetHandle}`, edge.source);
      }
    }

    // 3. 'nodes' 배열을 순회하며 '오버라이드'와 '오류 스타일'을 *동시에* 적용
    return nodes.map(node => {
      let visualOverride: string | null = null;
      
      // 3A. 시각적 오버라이드 계산
      const nodeType = node.type;
      
      if (nodeType === 'variableNode' || 
          nodeType === 'assignNode' || 
          nodeType === 'printNode' || 
          nodeType === 'repeatNode') {
        // --- (A) 단일 값 노드 (V16.1 로직) ---
        const sourceNodeId = dataConnections.get(`${node.id}/data_in_1`);
        if (sourceNodeId) {
          const varName = dataOutputs.get(sourceNodeId);
          if (varName) {
            visualOverride = varName;
          }
        }
      } else if (nodeType === 'operationNode' || nodeType === 'ifNode') {
        // --- (B) [추가 V16.2] 표현식 노드 ---
        const template = (nodeType === 'operationNode' ? node.data.expression : node.data.condition) || '';
        let overriddenExpression = template;
        
        // 'input_1', 'input_2' ... 모든 플레이스홀더를 찾습니다.
        const placeholders = template.match(/input_\d+/g) || [];
        let hasOverride = false;
        
        for (const placeholder of placeholders) {
          const handleId = `data_in_${placeholder.split('_')[1]}`;
          const sourceNodeId = dataConnections.get(`${node.id}/${handleId}`);
          if (sourceNodeId) {
            const varName = dataOutputs.get(sourceNodeId);
            if (varName) {
              // 'input_1 + 10' -> 'myVar + 10'
              overriddenExpression = overriddenExpression.replace(placeholder, varName);
              hasOverride = true;
            }
          }
        }
        
        // 하나라도 치환이 일어났다면, 'visualOverride'에 설정
        if (hasOverride) {
          visualOverride = overriddenExpression;
        }
      }
      
      // 3B. 오류 하이라이트 계산 (V16.1 로직)
      const errorStyle = node.id === errorNodeId 
        ? { 
            border: '2px solid #D32F2F', 
            boxShadow: '0 0 10px rgba(211, 47, 47, 0.5)' 
          } 
        : undefined;

      // 4. 최종 노드 객체 반환
      return {
        ...node,
        style: errorStyle,
        data: {
          ...node.data,
          _visualOverride: visualOverride,
        },
      };
    });
  }, [nodes, edges, errorNodeId]); // 'nodes', 'edges', 'errorNodeId'를 직접 의존


  // --- 렌더링 (V11.9.4와 동일) ---
  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ flex: 1 }}>
        <ReactFlow
          nodes={visualNodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          onNodeContextMenu={onNodeContextMenu}
          onEdgeClick={onEdgeClick}
          defaultViewport={initialViewport}
          fitView
          nodesDraggable={true}
          nodesConnectable={true}
          elementsSelectable={true}
        >
          <Controls />
          <Background />
        </ReactFlow>
      </div>

      <BottomPanel
        onAddNode={addNode}
        onRunCode={handleRunCode}
        onSaveCode={handleSaveCode}
        consoleOutput={consoleContent}
      />

      <EditModal
        node={editingNode}
        onSave={handleSave}
        onClose={() => setEditingNode(null)}
        onDelete={handleDeleteNode}
      />
    </div>
  );
}

export default function App() {
  return (
    <ReactFlowProvider>
      <FlowEditor />
    </ReactFlowProvider>
  );
}