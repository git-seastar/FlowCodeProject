/**
 * @file App.tsx
 * @description React Flow 에디터와 하단 패널을 조합하고,
 * 네이티브와의 통신 로직을 관리하는 메인 파일입니다.
 */
import React, { useState, useCallback, useEffect } from 'react';
import ReactFlow, {
  Controls,
  Background,
  addEdge,
  useNodesState,
  useEdgesState,
  ReactFlowProvider, // React Flow의 내부 상태에 접근하기 위해 필요
  useReactFlow,       // React Flow 인스턴스에 접근하기 위한 훅
} from 'reactflow';
import type { Node, Edge, Connection } from 'reactflow';
import 'reactflow/dist/style.css';

// 새로 만든 BottomPanel과 커스텀 노드들을 import 합니다.
import { BottomPanel } from '../components/BottomPanel';
import { VariableNode } from '../components/VariableNode';
import { PrintNode } from '../components/PrintNode';

// --- 초기 데이터 및 설정 ---
const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];
const nodeTypes = {
  variableNode: VariableNode,
  printNode: PrintNode,
};
const isReactNativeWebView = typeof window !== 'undefined' && window.ReactNativeWebView;

// ReactFlowProvider 내부에서 렌더링되어야 하는 실제 에디터 컴포넌트
function FlowEditor() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [previewOutput, setPreviewOutput] = useState<string>('');
  
  // useReactFlow 훅을 사용하여 React Flow의 내부 함수(project 등)에 접근합니다.
  const { project } = useReactFlow();

  // 사용자가 노드를 서로 연결했을 때 호출되는 콜백 함수
  const onConnect = useCallback(
    (params: Edge | Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );
  
  /**
   * 하단 패널에서 노드 추가 요청이 오면 실행되는 함수
   * @param {string} type - 추가할 노드의 타입 (e.g., 'variableNode')
   * @param {string} label - 노드의 기본 데이터 라벨
   */
  const addNode = useCallback((type: string, label: string) => {
    // 하단 패널의 높이를 고려하여 캔버스 중앙에 노드를 생성합니다.
    const position = project({
      x: window.innerWidth / 2,
      y: (window.innerHeight - 250) / 2 - 50, // 250 = 하단 패널 높이
    });
    const newNode: Node = {
      id: `node_${+new Date()}`, // 고유 ID 생성
      type,
      position,
      data: { label },
    };
    setNodes((nds) => nds.concat(newNode));
  }, [project, setNodes]);
  
  /**
   * '결과 확인' 버튼을 클릭했을 때 네이티브로 실행을 요청하는 함수
   */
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

  // 실시간 미리보기 요청을 위한 useEffect
  useEffect(() => {
    if (isReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'REQUEST_PREVIEW',
        payload: { nodes, edges },
      }));
    }
  }, [nodes, edges]);

  // Native로부터 메시지 수신 useEffect
  useEffect(() => {
    const handleNativeMessage = (event: MessageEvent) => {
      if (typeof event.data !== 'string' || !event.data) return;
      let data;
      try {
        data = JSON.parse(event.data);
      } catch (e) {
        console.error("Failed to parse message from Native:", e);
        return;
      }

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
    
    window.addEventListener('message', handleNativeMessage as EventListener);
    return () => window.removeEventListener('message', handleNativeMessage as EventListener);
  }, [setNodes]);

  return (
    // 레이아웃을 세로 방향(flexDirection: 'column')으로 변경합니다.
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* React Flow 캔버스 영역 */}
      <div style={{ flex: 1 }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
        >
          <Controls />
          <Background />
        </ReactFlow>
      </div>
      
      {/* 하단 패널 컴포넌트를 추가하고 필요한 함수와 데이터를 props로 전달합니다. */}
      <BottomPanel 
        onAddNode={addNode}
        onRunCode={handleRunCode}
        previewOutput={previewOutput}
      />
    </div>
  );
}

// 최상위 App 컴포넌트는 ReactFlowProvider로 FlowEditor를 감싸는 역할만 합니다.
// 이렇게 해야 FlowEditor 내부에서 useReactFlow 훅을 사용할 수 있습니다.
export default function App() {
  return (
    <ReactFlowProvider>
      <FlowEditor />
    </ReactFlowProvider>
  );
}
