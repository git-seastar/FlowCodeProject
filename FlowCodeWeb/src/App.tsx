import React, { useCallback, useEffect } from 'react';
import ReactFlow, {
  Controls,
  Background,
  addEdge,
  useNodesState, // v11의 핵심 훅
  useEdgesState, // v11의 핵심 훅
} from 'reactflow';
import type {
  Node,
  Edge,
  Connection,
} from 'reactflow';
import 'reactflow/dist/style.css';

//npm run dev -- --host

const initialNodes: Node[] = [
  { id: '1', type: 'input', data: { label: '시작' }, position: { x: 250, y: 5 } },
  { id: '2', data: { label: '변수 선언: msg = "Hello FlowCode!"' }, position: { x: 250, y: 100 } },
  { id: '3', type: 'output', data: { label: '출력: msg' }, position: { x: 250, y: 200 } },
];
const initialEdges: Edge[] = [
  { id: 'e1-2', source: '1', target: '2' },
  { id: 'e2-3', source: '2', target: '3' },
];

const isReactNativeWebView = window.ReactNativeWebView !== undefined;

export default function App() {
  // v11 방식: useNodesState와 useEdgesState 훅으로 상태 관리
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // v11 방식: Connection 타입을 포함한 onConnect 핸들러
  const onConnect = useCallback(
    (params: Edge | Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  // "결과 보기" 및 Native 통신 관련 로직은 이전과 동일합니다.
  const handleRunCode = () => {
    if (isReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'RUN_CODE',
        payload: { nodes, edges },
      }));
    } else {
      alert('React Native WebView 환경이 아닙니다.');
    }
  };
  
  useEffect(() => {
    const handleNativeMessage = (event: MessageEvent) => {
      const data = JSON.parse(event.data);

      if (data.type === 'HIGHLIGHT_NODE') {
        const nodeId = data.payload.nodeId;
        setNodes((nds) =>
          nds.map((node) => ({
            ...node,
            style: node.id === nodeId
              ? { border: '2px solid #ff0072', boxShadow: '0 0 10px #ff0072' }
              : undefined,
          }))
        );
      } else if (data.type === 'SHOW_RESULT') {
        alert(`최종 결과: ${data.payload.output}`);
        setNodes((nds) => nds.map(node => ({ ...node, style: undefined })));
      }
    };

    window.addEventListener('message', handleNativeMessage);
    return () => window.removeEventListener('message', handleNativeMessage);
  }, [setNodes]);

  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
      >
        <Controls />
        <Background />
      </ReactFlow>
      <div style={{ position: 'absolute', top: 10, right: 10, zIndex: 10 }}>
        <button onClick={handleRunCode} style={{ padding: '10px', fontSize: '16px' }}>
          결과 보기
        </button>
      </div>
    </div>
  );
}