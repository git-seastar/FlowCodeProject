/**
 * @file App.tsx
 * @description React Flow를 사용하여 노드 기반 에디터를 렌더링하고,
 * 실시간 미리보기 UI와 네이티브와의 통신 로직을 담당합니다.
 */
import React, { useState, useCallback, useEffect } from 'react';
import ReactFlow, {
  Controls,
  Background,
  addEdge,
  useNodesState,
  useEdgesState,
} from 'reactflow';
// 타입스크립트의 안정성을 위해 Node, Edge, Connection 타입을 명시적으로 import 합니다.
import type { Node, Edge, Connection } from 'reactflow';
import 'reactflow/dist/style.css';

// --- 초기 데이터 ---
// 에디터가 처음 로드될 때 보여줄 기본 노드와 엣지입니다.
const initialNodes: Node[] = [
  { id: '1', type: 'input', data: { label: '시작' }, position: { x: 250, y: 5 } },
  { id: '2', data: { label: 'msg = "Hello FlowCode!"' }, position: { x: 250, y: 100 } },
  { id: '3', type: 'output', data: { label: 'print(msg)' }, position: { x: 250, y: 200 } },
];
const initialEdges: Edge[] = [
  { id: 'e1-2', source: '1', target: '2' },
  { id: 'e2-3', source: '2', target: '3' },
];

// --- 환경 변수 ---
// 현재 코드가 Expo WebView 내부에서 실행되는지 확인합니다.
// 이 변수를 통해 웹 브라우저에서 테스트할 때 오류가 발생하는 것을 방지합니다.
const isReactNativeWebView = typeof window !== 'undefined' && window.ReactNativeWebView;

// --- React 컴포넌트 ---
export default function App() {
  // --- 상태 관리 (State) ---
  // React Flow v11의 전용 훅을 사용하여 노드와 엣지의 상태를 관리합니다.
  // 이 훅들은 노드 이동, 삭제 등의 이벤트를 자동으로 처리해 줍니다.
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  // 실시간 예상 출력을 화면에 표시하기 위한 상태 변수입니다.
  const [previewOutput, setPreviewOutput] = useState<string>('');

  // --- 이벤트 핸들러 ---
  /**
   * 사용자가 노드를 서로 연결했을 때 호출되는 콜백 함수
   */
  const onConnect = useCallback(
    (params: Edge | Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges] // setEdges 함수가 변경되지 않는 한 이 함수를 다시 생성하지 않습니다 (최적화).
  );

  /**
   * '결과 확인 (시뮬레이션)' 버튼을 클릭했을 때 네이티브로 실행을 요청하는 함수
   */
  const handleRunCode = () => {
    if (isReactNativeWebView) {
      // 네이티브로 'RUN_CODE' 타입의 메시지를 보냅니다.
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'RUN_CODE',
        payload: { nodes, edges }, // 현재 노드와 엣지 정보를 함께 보냅니다.
      }));
    } else {
      // 웹 브라우저 환경일 경우, 사용자에게 알림을 줍니다.
      alert('React Native WebView 환경이 아닙니다.');
    }
  };
  
  // --- 효과 (Effects) ---
  /**
   * 실시간 미리보기를 위해 노드나 엣지가 변경될 때마다 네이티브로 데이터를 전송하는 useEffect
   */
  useEffect(() => {
    if (isReactNativeWebView) {
      // 'REQUEST_PREVIEW' 타입으로 메시지를 보내, 네이티브에게 예상 결과 계산을 요청합니다.
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'REQUEST_PREVIEW',
        payload: { nodes, edges },
      }));
    }
  }, [nodes, edges]); // 의존성 배열: nodes나 edges 상태가 변경될 때마다 이 useEffect가 다시 실행됩니다.

  /**
   * 네이티브 앱으로부터 오는 메시지를 항상 수신 대기하는 useEffect
   */
  useEffect(() => {
    /**
     * 네이티브가 보낸 메시지를 처리하는 실제 로직
     * @param {MessageEvent} event - 네이티브로부터 받은 메시지 이벤트
     */
    const handleNativeMessage = (event: MessageEvent) => {
      // 데이터가 문자열이 아니거나 비어있으면 무시 (안정성 강화)
      if (typeof event.data !== 'string' || !event.data) return;
      
      let data;
      // JSON 파싱 중 오류가 발생할 수 있으므로 try-catch로 감쌉니다 (안정성 강화)
      try {
        data = JSON.parse(event.data);
      } catch (error) {
        console.error("Failed to parse message from Native:", event.data);
        return;
      }

      // 네이티브가 보낸 메시지 타입에 따라 다른 UI 업데이트를 수행합니다.
      if (data.type === 'UPDATE_PREVIEW') {
        setPreviewOutput(data.payload.output);
      } else if (data.type === 'HIGHLIGHT_NODE') {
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
    
    // 이벤트 리스너를 등록합니다.
    window.addEventListener('message', handleNativeMessage as EventListener);
    // 컴포넌트가 언마운트(사라질 때)될 때 이벤트 리스너를 정리하여 메모리 누수를 방지합니다.
    return () => window.removeEventListener('message', handleNativeMessage as EventListener);
  }, [setNodes]); // 의존성 배열에 setNodes를 넣어주면 좋습니다.

  // --- 렌더링 (Rendering) ---
  return (
    // 화면 레이아웃: 왼쪽은 에디터, 오른쪽은 미리보기 및 버튼 영역
    <div style={{ width: '100vw', height: '100vh', display: 'flex' }}>
      <div style={{ flex: 1 }}>
        {/* React Flow 에디터 컴포넌트 */}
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
      {/* 오른쪽 사이드바 UI */}
      <div style={{ width: '300px', borderLeft: '1px solid #ccc', padding: '10px', backgroundColor: '#f8f8f8', boxSizing: 'border-box' }}>
        <h3>실시간 예상 출력</h3>
        {/* 예상 출력 결과를 보여주는 pre 태그 */}
        <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all', backgroundColor: '#fff', padding: '10px', borderRadius: '4px', minHeight: '100px' }}>
          {previewOutput || '...'}
        </pre>
        {/* 결과 확인 버튼 */}
        <button onClick={handleRunCode} style={{ padding: '10px', fontSize: '16px', width: '100%', marginTop: '20px' }}>
          결과 확인 (시뮬레이션)
        </button>
      </div>
    </div>
  );
}