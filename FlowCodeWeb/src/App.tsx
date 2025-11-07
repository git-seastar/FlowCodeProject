/**
 * @file App.tsx
 * @description (V12.0 - 'Pull' 실행 로직)
 *
 * 변경 요약:
 * 1. [NEW] 'Pull' (요청/응답) 기반의 새 실행 로직을 도입합니다.
 * 2. [MOD] 'handleRunCode' (실행 버튼)는 더 이상 'RUN_CODE'를 보내지 않고,
 * 'REQUEST_COMPILATION' (컴파일 요청) 메시지를 네이티브로 보냅니다.
 * 3. [NEW] 'handleNativeMessage'에 'COMPILATION_READY' (준비 완료) 핸들러 추가:
 * - 네이티브가 이 신호를 보내면, 'FETCH_EXECUTE_CODE' (코드 인출) 메시지를
 * 다시 네이티브로 보냅니다.
 * 4. [RETAIN] 'EXECUTE_CODE' 핸들러는 V11.9.4와 동일하게 유지되며,
 * 최종적으로 코드를 받아 실행합니다.
 * 5. (V11.9.4)의 나머지 로직(미리보기, 핸드셰이크 등)은 동일하게 유지됩니다.
 */

import React, { useState, useCallback, useEffect, useRef } from 'react';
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

// --- 커스텀 컴포넌트 import (변경 없음) ---
import { BottomPanel } from './components/BottomPanel';
import { VariableNode } from './components/VariableNode';
import { PrintNode } from './components/PrintNode';
import { OperationNode } from './components/OperationNode';
import { InputNode } from './components/InputNode';
import { EditModal } from './components/EditModal';
import { IfNode } from './components/IfNode'; 

// --- 초기 데이터 및 설정 (변경 없음) ---
const initialFlow = JSON.parse(localStorage.getItem('flowcode_save') || 'null');
const initialNodes: Node[] = initialFlow?.nodes || [];
const initialEdges: Edge[] = initialFlow?.edges || [];
const initialViewport: Viewport = initialFlow?.viewport || { x: 0, y: 0, zoom: 1 };

const nodeTypes = {
  input: InputNode,
  variableNode: VariableNode,
  printNode: PrintNode,
  operationNode: OperationNode, 
  ifNode: IfNode,
};

// --- JS 실행기 (V11.9.4와 동일) ---
const executeJavaScriptCode = (code: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    try {
      const __output: any[] = [];
      console.log("[LOG] 🕸️ Web (V12.0): JS 실행 시도...", code);

      const func = new Function('__output', code);
      func(__output); // 실제 실행
      
      console.log("[LOG] 🕸️ Web (V12.0): JS 실행 성공. 결과:", __output); 
      const resultString = __output.map(String).join('\n');
      resolve(resultString.trim() || '(출력 없음)');

    } catch (err) { 
      console.error("[LOG] 🕸️ Web (V12.0): JS 실행(Runtime) 오류!", err);
      reject(err.toString());
    }
  });
};

function FlowEditor() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [consoleContent, setConsoleContent] = useState<string>('// "실행" 버튼을 눌러주세요.');
  const [editingNode, setEditingNode] = useState<Node | null>(null);

  const debounceTimerRef = useRef<number | null>(null);

  const { screenToFlowPosition, getNode, toObject } = useReactFlow();

  // (V11.9.4와 동일 - 생략)
  const onConnect = useCallback(
    (params: Edge | Connection) => {
      const sourcePrefix = params.sourceHandle?.split('_')[0];
      const targetPrefix = params.targetHandle?.split('_')[0];

      if (!sourcePrefix || !targetPrefix || sourcePrefix !== targetPrefix) {
        setConsoleContent('⚠️ 호환되지 않는 연결입니다.');
        return;
      }

      if (sourcePrefix === 'code') {
        const sourceNode = getNode(params.source!);
        if (sourceNode?.type !== 'ifNode') {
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
      if (sourcePrefix === 'data') {
        flowType = 'dataFlow';
        animated = true;
      }
      const newEdge = {
        ...params,
        type: 'smoothstep',
        animated: animated,
        data: { flowType: flowType },
      };
      setEdges((eds) => addEdge(newEdge, eds));
    },
    [setEdges, edges, getNode]
  );

  // (V11.9.4와 동일 - 생략)
  const onEdgeClick = useCallback(
    (_, edge: Edge) => setEdges((eds) => eds.filter((e) => e.id !== edge.id)),
    [setEdges]
  );

  // (V11.9.4와 동일 - 생략)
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

  // --- 통신 로직 (V12.0 수정) ---

  // 'window.ReactNativeWebView'가 없는 환경(예: 웹 브라우저) 방어 코드
  const getWebView = () => {
    const webView = (window as any).ReactNativeWebView;
    if (!webView) {
      console.warn("[LOG] 🕸️ Web: ReactNativeWebView가 없습니다.");
    }
    return webView;
  };

  // '미리보기' 요청 (V11.9.4와 동일)
  const requestCodePreview = useCallback(() => {
    const webView = getWebView();
    if (!webView) {
      if (nodes.length === 0) setConsoleContent('// 노드를 추가해주세요.');
      return;
    }
    
    if (nodes.length === 0) {
      setConsoleContent('// 노드를 추가해주세요.');
    }
    try {
      console.log("[LOG] 🕸️ Web (V12.0): 4. 'REQUEST_CODE_PREVIEW' 전송 시도.");
      webView.postMessage(
        JSON.stringify({ type: 'REQUEST_CODE_PREVIEW', payload: { nodes, edges } })
      );
    } catch (err) {
      console.warn('[LOG] 🕸️ Web: 코드 미리보기 요청 실패', err);
    }
  }, [nodes, edges]); 

  // [MODIFIED V12.0] '실행' 버튼 핸들러
  const handleRunCode = () => {
    setConsoleContent('컴파일 요청 중...');
    const webView = getWebView();
    if (!webView) {
      setConsoleContent("🚨 '실행' 오류: 네이티브 앱 환경이 아닙니다.");
      return;
    }

    // 1. V11.9.4의 'RUN_CODE' 대신 'REQUEST_COMPILATION' (컴파일 요청)을 보냅니다.
    console.log("[LOG] 🕸️ Web (V12.0): 1. 'REQUEST_COMPILATION' 전송 시도.");
    webView.postMessage(
      JSON.stringify({ type: 'REQUEST_COMPILATION', payload: { nodes, edges } })
    );
  };

  // (V11.9.4와 동일 - 생략)
  const handleSaveCode = () => {
    try {
      const flowData = toObject();
      localStorage.setItem('flowcode_save', JSON.stringify(flowData));
      setConsoleContent('💾 플로우가 성공적으로 저장되었습니다.');
    } catch (err: any) {
      setConsoleContent(`🚨 저장 중 오류가 발생했습니다: ${err.message}`);
    }
  };

  // (V11.9.4와 동일 - 생략)
  const onNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: Node) => {
      event.preventDefault();
      if (node.type === 'input') {
        setConsoleContent('⚠️ "시작" 노드는 수정할 수 없습니다.');
        return;
      }
      setEditingNode(node);
    },
    [setEditingNode]
  );

  // (V11.9.4와 동일 - 생략)
  const handleSave = (newData: object) => {
    if (!editingNode) return;
    setNodes((nds) =>
      nds.map((node) => (node.id === editingNode.id ? { ...node, data: newData } : node))
    );
    setEditingNode(null);
  };

  // (V11.9.4와 동일 - 생략)
  const handleDeleteNode = (nodeId: string) => {
    setNodes((nds) => nds.filter((n) => n.id !== nodeId));
    setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
  }; 

  // [MODIFIED V12.0] 네이티브 메시지 리스너
  useEffect(() => {
    console.log("[LOG] 🕸️ Web (V12.0): 네이티브 메시지 리스너 등록.");

    const handleNativeMessage = async (event: MessageEvent) => {
      console.log("[LOG] 🕸️ Web (V12.0): 2. 네이티브로부터 메시지 수신! (Raw):", event.data);
      if (typeof event.data !== 'string' || !event.data) return;
      let data;
      try { data = JSON.parse(event.data); } catch { return; }

      switch (data.type) {
        // --- 핸드셰이크 및 미리보기 (V11.9.4와 동일) ---
        case 'NATIVE_IS_READY':
          console.log("[LOG] 🕸️ Web (V12.0): 3. 'NATIVE_IS_READY' 수신. 첫 미리보기 요청.");
          requestCodePreview();
          break;
        case 'CODE_PREVIEW_RESULT':
          console.log("[LOG] 🕸️ Web (V12.0): 6. 'CODE_PREVIEW_RESULT' 수신. 콘솔 업데이트.");
          setConsoleContent(data.payload.code);
          break;
        
        // --- 새 'Pull' 실행 로직 (V12.0) ---

        // [NEW V12.0] 3. 네이티브가 컴파일을 완료했다고 알림
        case 'COMPILATION_READY':
          console.log("[LOG] 🕸️ Web (V12.0): 3. 'COMPILATION_READY' 수신. 코드 인출 요청.");
          setConsoleContent('컴파일 완료. 코드 인출 중...');
          // 4. 웹이 실제 코드를 네이티브에게 요청 (Pull)
          getWebView()?.postMessage(JSON.stringify({ type: 'FETCH_EXECUTE_CODE' }));
          break;
          
        // [RETAINED V12.0] 6. 네이티브가 최종 코드를 보내줌
        case 'EXECUTE_CODE':
          console.log("[LOG] 🕸️ Web (V12.0): 6. 'EXECUTE_CODE' 수신. JS 실행.");
          try {
            const result = await executeJavaScriptCode(data.payload.code);
            setConsoleContent(`✅ 실행 결과:\n${result}`);
            console.log("[LOG] 🕸️ Web (V12.0): JS 실행 성공. 콘솔 업데이트.");
          } catch (error) {
            setConsoleContent(`🚨 실행 오류: ${String(error)}`);
            console.error("[LOG] 🕸️ Web (V12.0): JS 실행(Runtime) 오류!", error);
          }
          break;

        // [RETAINED V12.0] (컴파일) 오류 수신
        case 'RUN_ERROR':
          console.log("[LOG] 🕸️ Web (V12.0): 'RUN_ERROR' 수신. (컴파일 오류 등)");
          try {
            const message = data.message ?? data.payload?.message ?? '알 수 없는 오류';
            setConsoleContent(`🚨 실행 오류:\n${String(message)}`);
          } catch (err) {
            console.warn('[LOG] Web: RUN_ERROR 처리 중 오류:', err);
          }
          break;
      }
    };

    window.addEventListener('message', handleNativeMessage as EventListener);
    return () => window.removeEventListener('message', handleNativeMessage as EventListener);
  }, [setNodes, requestCodePreview]); // 의존성 유지

  // 노드/엣지 변경 시 코드 미리보기 자동 업데이트 (V11.9.4와 동일)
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
          nodes={nodes}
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