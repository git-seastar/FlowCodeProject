import React, { useState, useCallback, useEffect } from 'react';
import ReactFlow, {
  Controls,
  Background,
  addEdge,
  useNodesState,
  useEdgesState,
} from 'reactflow';
import type { Node, Edge, Connection } from 'reactflow'; // 타입을 명시적으로 import
import 'reactflow/dist/style.css';

// 실행 시, npm run dev -- --host

// 에디터가 처음 로드될 때 보여줄 기본 노드와 엣지
const initialNodes: Node[] = [
  { id: '1', type: 'input', data: { label: '시작' }, position: { x: 250, y: 5 } },
  { id: '2', data: { label: 'msg = "Hello FlowCode!"' }, position: { x: 250, y: 100 } },
  { id: '3', type: 'output', data: { label: 'print(msg)' }, position: { x: 250, y: 200 } },
];
const initialEdges: Edge[] = [
  { id: 'e1-2', source: '1', target: '2' },
  { id: 'e2-3', source: '2', target: '3' },
];

// 현재 환경이 Expo의 WebView 내부인지 확인하는 변수
const isReactNativeWebView = typeof window !== 'undefined' && window.ReactNativeWebView;

export default function App() {
  // React Flow v11 방식: 전용 훅을 사용하여 노드와 엣지의 상태를 관리합니다.
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  
  // 실시간 예상 출력을 화면에 표시하기 위한 React 상태 변수
  const [previewOutput, setPreviewOutput] = useState<string>('');

  // 사용자가 노드를 서로 연결했을 때 호출되는 함수
  const onConnect = useCallback(
    (params: Edge | Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  // 실시간 컴파일을 위해 노드나 엣지가 변경될 때마다 실행되는 useEffect 훅
  useEffect(() => {
    if (isReactNativeWebView) {
      // 네이티브 앱으로 'REQUEST_PREVIEW' 타입의 메시지와 함께 현재 플로우 정보를 보냅니다.
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'REQUEST_PREVIEW',
        payload: { nodes, edges },
      }));
    }
  }, [nodes, edges]); // nodes나 edges 배열이 변경될 때마다 이 효과가 다시 실행됩니다.

  // '결과 확인' 버튼을 눌렀을 때 네이티브로 시뮬레이션 실행을 요청하는 함수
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
  
  // 네이티브 앱으로부터 오는 메시지를 항상 수신 대기하는 useEffect 훅
  useEffect(() => {
    const handleNativeMessage = (event: MessageEvent) => {
      if (typeof event.data !== 'string') return;
      const data = JSON.parse(event.data);

      // 네이티브가 보낸 메시지 타입에 따라 다른 UI 업데이트를 수행합니다.
      if (data.type === 'UPDATE_PREVIEW') {
        setPreviewOutput(data.payload.output);
      } else if (data.type === 'HIGHLIGHT_NODE') {
        const nodeId = data.payload.nodeId;
        // 모든 노드의 스타일을 초기화한 후, 특정 노드만 하이라이트합니다.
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
        // 시뮬레이션이 끝나면 모든 노드의 하이라이트를 제거합니다.
        setNodes((nds) => nds.map(node => ({ ...node, style: undefined })));
      }
    };
    
    window.addEventListener('message', handleNativeMessage as EventListener);
    // 컴포넌트가 사라질 때 이벤트 리스너를 정리하여 메모리 누수를 방지합니다.
    return () => window.removeEventListener('message', handleNativeMessage as EventListener);
  }, [setNodes]);

  return (
    // 화면 레이아웃: 왼쪽은 에디터, 오른쪽은 미리보기 및 버튼 영역
    <div style={{ width: '100vw', height: '100vh', display: 'flex' }}>
      <div style={{ flex: 1 }}>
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
      </div>
      <div style={{ width: '300px', borderLeft: '1px solid #ccc', padding: '10px', backgroundColor: '#f8f8f8', boxSizing: 'border-box' }}>
        <h3>실시간 예상 출력</h3>
        <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all', backgroundColor: '#fff', padding: '10px', borderRadius: '4px', minHeight: '100px' }}>
          {previewOutput || '...'}
        </pre>
        <button onClick={handleRunCode} style={{ padding: '10px', fontSize: '16px', width: '100%', marginTop: '20px' }}>
          결과 확인 (시뮬레이션)
        </button>
      </div>
    </div>
  );
}