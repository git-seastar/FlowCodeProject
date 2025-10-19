import React, { useState, useCallback, useEffect } from 'react';
import ReactFlow, {
  Controls,
  Background,
  BackgroundVariant,
  addEdge,
  useNodesState, // v11의 핵심 훅
  useEdgesState, // v11의 핵심 훅
  ReactFlowProvider, // React Flow의 내부 상태에 접근하기 위해 필요
  useReactFlow,       // React Flow 인스턴스에 접근하기 위한 훅
} from 'reactflow';
import type {
  Node,
  Edge,
  Connection,
} from 'reactflow';
import 'reactflow/dist/style.css';
import DefaultNode from './dftNd.tsx';
import './App.css';
import {
  PrintNode,
  VariableNode,
  BottomPanel,
} from '../components';



const GRID_SIZE: [number, number] = [120,50];
const nodeTypes = {
  start:DefaultNode,
  default: DefaultNode, // 'custom'이라는 타입 이름으로 등록
  finish:DefaultNode,
  variableNode: VariableNode,
  printNode: PrintNode,
};
//npm run dev -- --host
const initialNodes: Node[] = [
  { id: '1', type: 'start', data: { label: '시작' }, position: { x: 360, y: 180 } },
  { id: '2', type: 'default', data: { label: '변' }, position: { x: 480, y: 240 } },
  { id: '3', type: 'finish', data: { label: '끝' }, position: { x: 480, y: 300 } },
  { id: '4', type: 'custsom', data: { label: '변수 선언: msg = "Hello FlowCode!"' }, position: { x: 600, y: 240 } },
];
const initialEdges: Edge[] = [
  { id: 'e1-2', source: '1', target: '2' },
];

const isReactNativeWebView = typeof window !== 'undefined' && window.ReactNativeWebView;






function FlowEditor() {
  // v11 방식: useNodesState와 useEdgesState 훅으로 상태 관리
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [previewOutput, setPreviewOutput] = useState<string>('');
  
  // useReactFlow 훅을 사용하여 React Flow의 내부 함수(project 등)에 접근합니다.
  const { project } = useReactFlow();

  // v11 방식: Connection 타입을 포함한 onConnect 핸들러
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
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column'  }}>
      <div style={{ flex: 1 }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        snapToGrid={true}
        snapGrid={GRID_SIZE}
        fitView
      >
        <Controls />
        <Background variant={BackgroundVariant.Dots} gap={GRID_SIZE} size={3}/>
      </ReactFlow>
      </div>

      <BottomPanel 
        onAddNode={addNode}
        onRunCode={handleRunCode}
        previewOutput={previewOutput}
      />
    </div>
  );
}

export default function App() { return ( <ReactFlowProvider> <FlowEditor /> </ReactFlowProvider> ); }