/**
 * @file App.tsx
 * @description (V15.0 - 로컬 컴파일)
 *
 * 변경 요약:
 * 1. [NEW] 'src/compiler.ts'에서 'generateJavaScriptCode'를 import합니다.
 * 2. [REMOVED] V12.0의 'Pull' 방식 통신 로직을 모두 제거합니다.
 * 3. [MOD] 'handleRunCode' (실행 버튼)가 'generateJavaScriptCode'와 'executeJavaScriptCode'를
 * 웹에서 직접(로컬로) 호출하여 실행합니다.
 * 4. [MOD] 'requestCodePreview' (미리보기)가 'generateJavaScriptCode'를
 * 로컬로 호출하여 콘솔에 즉시 반영합니다.
 * 5. [MOD] 'handleNativeMessage' 리스너에서 'NATIVE_IS_READY'를 제외한
 * 모든 실행/컴파일 관련 case를 제거합니다.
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
import { RepeatNode } from './components/RepeatNode';

// [추가] 로컬 컴파일러 import
import { generateJavaScriptCode } from './compiler';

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
  repeatNode: RepeatNode,
};

// --- JS 실행기 (V11.9.4와 동일) ---
const executeJavaScriptCode = (code: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    try {
      const __output: any[] = [];
      // [수정] 로그 메시지 버전 업데이트
      console.log("[LOG] 🕸️ Web (V15.0): JS 실행 시도...", code);

      const func = new Function('__output', code);
      func(__output); // 실제 실행
      
      console.log("[LOG] 🕸️ Web (V15.0): JS 실행 성공. 결과:", __output); 
      const resultString = __output.map(String).join('\n');
      resolve(resultString.trim() || '(출력 없음)');

    } catch (err: any) { // [수정] err 타입을 any로 변경
      console.error("[LOG] 🕸️ Web (V15.0): JS 실행(Runtime) 오류!", err);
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

  // --- 통신 로직 (V15.0 수정) ---

  // 'window.ReactNativeWebView'가 없는 환경(예: 웹 브라우저) 방어 코드 (유지)
  const getWebView = () => {
    const webView = (window as any).ReactNativeWebView;
    if (!webView) {
      console.warn("[LOG] 🕸️ Web (V15.0): ReactNativeWebView가 없습니다.");
    }
    return webView;
  };

  // [MODIFIED V15.0] '미리보기' 요청 (로컬 컴파일)
  const requestCodePreview = useCallback(() => {
    // [제거] V12.0의 네이티브 통신 로직
    // const webView = getWebView();
    // ... postMessage ...

    if (nodes.length === 0) {
      setConsoleContent('// 노드를 추가해주세요.');
      return;
    }

    try {
      console.log("[LOG] 🕸️ Web (V15.0): 'REQUEST_CODE_PREVIEW' (로컬) 실행.");
      // [추가] 로컬 컴파일러를 직접 호출
      const jsCode = generateJavaScriptCode(nodes, edges);
      setConsoleContent(jsCode); // [추가] 결과를 즉시 콘솔에 반영

    } catch (err: any) {
      console.warn('[LOG] 🕸️ Web (V15.0): 코드 미리보기 (로컬) 실패', err);
      setConsoleContent(`// 미리보기 생성 중 오류:\n// ${err.message}`);
    }
  }, [nodes, edges]); // [수정] 의존성 배열에서 'getWebView' 제거

  // [MODIFIED V15.0] '실행' 버튼 핸들러 (로컬 컴파일 및 실행)
  const handleRunCode = async () => { // [수정] async 추가
    setConsoleContent('컴파일 중...');
    
    // [제거] V12.0의 네이티브 통신 로직
    // const webView = getWebView(); ... postMessage ...

    try {
      // [추가] 1. 로컬에서 직접 컴파일
      const jsCode = generateJavaScriptCode(nodes, edges);
      console.log("[LOG] 🕸️ Web (V15.0): 로컬 컴파일 완료.");

      // [추가] 2. 컴파일 오류 감지 (네이티브 로직을 그대로 가져옴)
      if (jsCode.trim().startsWith('//')) {
        setConsoleContent(`🚨 컴파일 오류:\n${jsCode}`);
        return;
      }

      // [추가] 3. 로컬에서 직접 실행
      setConsoleContent('실행 중...');
      const result = await executeJavaScriptCode(jsCode);
      setConsoleContent(`✅ 실행 결과:\n${result}`);
      console.log("[LOG] 🕸️ Web (V15.0): 로컬 실행 성공.");

    } catch (error: any) { // [수정] 'error' 타입 'any'로
      // [추가] 4. 컴파일 또는 실행(Runtime) 오류 처리
      const errorMessage = String(error.message || error);
      setConsoleContent(`🚨 실행 오류:\n${errorMessage}`);
      console.error("[LOG] 🕸️ Web (V15.0): 로컬 실행 중 오류!", error);
    }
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

  // [MODIFIED V15.0] 네이티브 메시지 리스너 (단순화)
  useEffect(() => {
    // [수정] 로그 메시지 버전 업데이트
    console.log("[LOG] 🕸️ Web (V15.0): 네이티브 메시지 리스너 등록.");

    const handleNativeMessage = async (event: MessageEvent) => {
      // [수정] 로그 메시지 버전 업데이트
      console.log("[LOG] 🕸️ Web (V15.0): 네이티브로부터 메시지 수신! (Raw):", event.data);
      if (typeof event.data !== 'string' || !event.data) return;
      let data;
      try { data = JSON.parse(event.data); } catch { return; }

      switch (data.type) {
        // [유지] 핸드셰이크 로직
        case 'NATIVE_IS_READY':
          console.log("[LOG] 🕸️ Web (V15.0): 'NATIVE_IS_READY' 수신. 첫 (로컬) 미리보기 요청.");
          // 'requestCodePreview'가 이제 로컬 함수이므로,
          // 네이티브가 준비되면 바로 로컬 컴파일을 실행하여 미리보기를 채웁니다.
          requestCodePreview();
          break;

        // [제거] V12.0의 모든 실행/컴파일/미리보기 결과 case 삭제
        /*
        case 'CODE_PREVIEW_RESULT':
          // ... (제거됨)
          break;
        case 'COMPILATION_READY':
          // ... (제거됨)
          break;
        case 'EXECUTE_CODE':
          // ... (제거됨)
          break;
        case 'RUN_ERROR':
          // ... (제거됨)
          break;
        */
      }
    };

    window.addEventListener('message', handleNativeMessage as EventListener);
    return () => window.removeEventListener('message', handleNativeMessage as EventListener);
  }, [setNodes, requestCodePreview]); // [수정] 의존성 배열 유지 (requestCodePreview가 useCallback임)

  // 노드/엣지 변경 시 코드 미리보기 자동 업데이트 (V11.9.4와 동일)
  // [참고] 이 로직은 이제 'requestCodePreview'가 로컬 함수가 되었으므로
  // 네이티브 통신 없이 즉각적인 로컬 컴파일 미리보기를 수행합니다.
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
        onRunCode={handleRunCode} // [참고] 이 함수는 이제 로컬 실행/컴파일을 수행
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