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
  ReactFlowProvider,
  useReactFlow,
} from 'reactflow';
import type { Node, Edge, Connection } from 'reactflow';
import 'reactflow/dist/style.css';

// 커스텀 컴포넌트들을 import 합니다.
import { BottomPanel } from '../components/BottomPanel';
import { VariableNode } from '../components/VariableNode';
import { PrintNode } from '../components/PrintNode';
import { OperationNode } from '../components/OperationNode'; // 'OperationNode' import

// --- 초기 데이터 및 설정 ---
const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];
// nodeTypes에 operationNode를 등록합니다.
const nodeTypes = {
  variableNode: VariableNode,
  printNode: PrintNode,
  operationNode: OperationNode, 
};
const isReactNativeWebView = typeof window !== 'undefined' && window.ReactNativeWebView;

// ReactFlowProvider 내부에서 렌더링되어야 하는 실제 에디터 컴포넌트
function FlowEditor() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [previewOutput, setPreviewOutput] = useState<string>('');
  const { project } = useReactFlow();

  const onConnect = useCallback(
    (params: Edge | Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );
  
  const addNode = useCallback((type: string, label: string) => {
    const position = project({
      x: window.innerWidth / 2,
      y: (window.innerHeight - 250) / 2 - 50, // 250 = 하단 패널 높이
    });
    const newNode: Node = {
      id: `node_${+new Date()}`,
      type,
      position,
      data: { label },
    };
    setNodes((nds) => nds.concat(newNode));
  }, [project, setNodes]);
  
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
    if (isReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'REQUEST_PREVIEW',
        payload: { nodes, edges },
      }));
    }
  }, [nodes, edges]);

  useEffect(() => {
    const handleNativeMessage = (event: MessageEvent) => {
      if (typeof event.data !== 'string' || !event.data) return;
      let data;
      try { data = JSON.parse(event.data); } catch (e) { return; }

      if (data.type === 'UPDATE_PREVIEW') {
        setPreviewOutput(data.payload.output);
      } else if (data.type === 'HIGHLIGHT_NODE') {
        const nodeId = data.payload.nodeId;
        setNodes((nds) => nds.map((node) => ({ ...node, style: node.id === nodeId ? { border: '2px solid #ff0072', boxShadow: '0 0 10px #ff0072' } : undefined })));
      } else if (data.type === 'SHOW_RESULT') {
        alert(`최종 결과: ${data.payload.output}`);
        setNodes((nds) => nds.map(node => ({ ...node, style: undefined })));
      }
    };
    
    window.addEventListener('message', handleNativeMessage as EventListener);
    return () => window.removeEventListener('message', handleNativeMessage as EventListener);
  }, [setNodes]);

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column' }}>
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
      
      <BottomPanel 
        onAddNode={addNode}
        onRunCode={handleRunCode}
        previewOutput={previewOutput}
      />
    </div>
  );
}

// 최상위 App 컴포넌트
export default function App() {
  return (
    <ReactFlowProvider>
      <FlowEditor />
    </ReactFlowProvider>
  );
}

