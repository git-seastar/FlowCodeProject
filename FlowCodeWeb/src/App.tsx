/**
 * @file App.tsx
 * @description (V6.2 - '경쟁 상태' 최종 수정)
 * 'handleRunCode'와 'handleDebugCode' 함수 내부의 'if (window.ReactNativeWebView)' 검사를
 * 'if (isSkulptReady && window.ReactNativeWebView)'로 변경하여,
 * Skulpt와 WebView가 모두 준비되었을 때만 메시지를 전송하도록 보장합니다.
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
import type { Node, Edge, Connection, NodeMouseEvent, EdgeMouseEvent } from 'reactflow';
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
const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];
const nodeTypes = {
  input: InputNode,
  variableNode: VariableNode,
  printNode: PrintNode,
  operationNode: OperationNode, 
  ifNode: IfNode,
};

/**
 * (V6) Python 코드를 Skulpt로 실행하는 헬퍼 함수 (변경 없음)
 */
const executePythonCode = (code: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    let output = '';
    
    if (typeof Sk === 'undefined') {
        reject("Skulpt 라이브러리(Sk)가 정의되지 않았습니다! (index.html 확인)");
        return;
    }
    
    try {
      Sk.configure({
        output: (text: string) => { output += text; },
        read: (x: string) => {
          if (Sk.builtinFiles === undefined || Sk.builtinFiles["files"][x] === undefined)
              throw "File not found: '" + x + "'";
          return Sk.builtinFiles["files"][x];
        }
      });
      Sk.misceval.asyncToPromise(() => {
        return Sk.importMainWithBody("<stdin>", false, code, true);
      }).then(() => {
        resolve(output.trim() || '(출력 없음)');
      }).catch((err: any) => {
        reject(err.toString());
      });
    } catch (err) {
      reject(err.toString());
    }
  });
};

// ReactFlowProvider 내부에서 렌더링되어야 하는 실제 에디터 컴포넌트
function FlowEditor() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [consoleOutput, setConsoleOutput] = useState<string>('');
  const [editingNode, setEditingNode] = useState<Node | null>(null);
  const [isDebugging, setIsDebugging] = useState<boolean>(false);
  
  const [isSkulptReady, setIsSkulptReady] = useState<boolean>(false);
  const [skulptError, setSkulptError] = useState<string | null>(null);

  const { screenToFlowPosition, getNode } = useReactFlow();

  // --- 함수 정의 (변경 없음) ---
  const onConnect = useCallback(
    (params: Edge | Connection) => {
      const sourcePrefix = params.sourceHandle?.split('_')[0]; 
      const targetPrefix = params.targetHandle?.split('_')[0]; 
      if (!sourcePrefix || !targetPrefix || sourcePrefix !== targetPrefix) {
        alert("호환되지 않는 연결입니다."); return;
      }
      if (sourcePrefix === 'code') {
        const sourceNode = getNode(params.source!);
        if (sourceNode?.type !== 'ifNode') {
          const sourceHasConnection = edges.some(e => e.source === params.source && e.sourceHandle === params.sourceHandle);
          if (sourceHasConnection) { alert("하나의 코드 흐름 출력부에서는 하나의 연결만 시작할 수 있습니다."); return; }
        }
        const targetHasConnection = edges.some(e => e.target === params.target && e.targetHandle === params.targetHandle);
        if (targetHasConnection) { alert("하나의 코드 흐름 입력부에는 하나의 연결만 받을 수 있습니다."); return; }
      }
      let flowType = 'codeFlow';
      let animated = false; 
      if (sourcePrefix === 'data') { flowType = 'dataFlow'; animated = true; }
      const newEdge = { ...params, type: 'smoothstep', animated: animated, data: { flowType: flowType } };
      setEdges((eds) => addEdge(newEdge, eds));
    },
    [setEdges, edges, getNode]
  );
  
  const onEdgeClick = useCallback((event: React.MouseEvent, edge: Edge) => setEdges((eds) => eds.filter((e) => e.id !== edge.id)), [setEdges]);
  const addNode = useCallback((type: string, data: object) => {
    let nodeData = data;
    if (type === 'input') nodeData = {}; 
    const position = screenToFlowPosition({ x: window.innerWidth / 2, y: (window.innerHeight - 250) / 2 - 50 });
    const newNode: Node = { id: `node_${+new Date()}`, type, position, data: nodeData };
    setNodes((nds) => nds.concat(newNode));
  }, [screenToFlowPosition, setNodes]);
  
  /**
   * (V6.2 수정) "▶️ 실행 (Run)" 버튼 핸들러
   * - 'isSkulptReady'를 확인하여, Skulpt와 WebView가 모두 준비되었는지 보장합니다.
   */
  const handleRunCode = () => {
    if (isDebugging) return; 
    
    // (V6.2 수정) 'isSkulptReady'가 true라면, 'window.ReactNativeWebView'도 존재함이 보장됩니다.
    if (isSkulptReady && window.ReactNativeWebView) {
      setConsoleOutput('컴파일 및 실행 중...'); 
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'RUN_CODE', payload: { nodes, edges } }));
    } else {
      alert("오류: 실행 환경이 아직 준비되지 않았습니다.");
    }
  };

  /**
   * (V6.2 수정) "🐞 디버그 (Debug)" 버튼 핸들러
   * - 'isSkulptReady'를 확인하여, Skulpt와 WebView가 모두 준비되었는지 보장합니다.
   */
  const handleDebugCode = () => {
    if (isDebugging) return; 
    
    // (V6.2 수정) 'isSkulptReady'가 true라면, 'window.ReactNativeWebView'도 존재함이 보장됩니다.
    if (isSkulptReady && window.ReactNativeWebView) {
      setIsDebugging(true);
      setConsoleOutput('디버그 모드 시작...\n'); 
      setNodes((nds) => nds.map(node => ({ ...node, style: undefined })));
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'START_DEBUG', payload: { nodes, edges } }));
    } else {
      alert("오류: 실행 환경이 아직 준비되지 않았습니다.");
    }
  };
  
  const onNodeContextMenu = useCallback((event: React.MouseEvent, node: Node) => {
    event.preventDefault(); 
    if (node.type === 'input') { alert("'시작' 노드는 수정할 수 없습니다."); return; }
    setEditingNode(node);
  }, [setEditingNode]);
  const handleSave = (newData: object) => {
    if (!editingNode) return;
    setNodes((nds) => nds.map((node) => (node.id === editingNode.id) ? { ...node, data: newData } : node));
    setEditingNode(null); 
  };
  const handleDeleteNode = (nodeId: string) => {
    setNodes((nds) => nds.filter((n) => n.id !== nodeId));
    setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
    setEditingNode(null);
  };

  // --- useEffect (V6.1과 동일) ---

  /**
   * (V6.1) Skulpt 로딩 상태를 감지하는 useEffect
   */
  useEffect(() => {
    if (typeof Sk !== 'undefined' && Sk.builtinFiles) {
      setIsSkulptReady(true); return;
    }
    let attempts = 0;
    const intervalId = setInterval(() => {
      attempts++;
      if (typeof Sk !== 'undefined' && Sk.builtinFiles) {
        console.log("[LOG] 🕸️ Web: Skulpt 로드 완료!");
        clearInterval(intervalId);
        setIsSkulptReady(true);
      } else if (attempts > 50) { // 5초 후 타임아웃
        console.error("[LOG] 🕸️ Web: Skulpt 로드 타임아웃!");
        clearInterval(intervalId);
        setSkulptError("오류: Skulpt 라이브러리 로드 실패. (타임아웃)");
      }
    }, 100);
    return () => clearInterval(intervalId);
  }, []); 

  /**
   * (V6.1) Native로부터 메시지 수신 useEffect
   */
  useEffect(() => {
    if (!isSkulptReady) return; 
    
    console.log("[LOG] 🕸️ Web: Skulpt 준비 완료, 네이티브 메시지 리스너 등록.");

    const handleNativeMessage = async (event: MessageEvent) => {
      console.log("[LOG] 🕸️ Web: 네이티브로부터 메시지 수신 시도.");
      if (typeof event.data !== 'string' || !event.data) return;
      let data;
      try { data = JSON.parse(event.data); } catch (e) { return; }
      console.log(`[LOG] 🕸️ Web: 메시지 수신 완료 (타입: ${data.type})`);

      switch (data.type) {
        case 'EXECUTE_CODE':
          try {
            const result = await executePythonCode(data.payload.code);
            setConsoleOutput(result); 
          } catch (error) {
            setConsoleOutput(`오류: ${String(error)}`); 
          }
          break;
        case 'HIGHLIGHT_NODE':
          setNodes((nds) =>
            nds.map((node) => ({
              ...node,
              style: node.id === data.payload.nodeId
                ? { border: '2px solid #ff0072', boxShadow: '0 0 10px #ff0072' }
                : undefined,
            }))
          );
          break;
        case 'APPEND_OUTPUT':
          setConsoleOutput(prev => prev + data.payload.line + '\n');
          break;
        case 'DEBUG_COMPLETE':
          setIsDebugging(false); 
          setNodes((nds) => nds.map(node => ({ ...node, style: undefined })));
          break;
      }
    };
    
    window.addEventListener('message', handleNativeMessage as EventListener);
    return () => window.removeEventListener('message', handleNativeMessage as EventListener);
  }, [isSkulptReady, setNodes]); 

  // --- 렌더링 (V6.1과 동일) ---
  
  if (skulptError) {
    return (
      <div style={{ padding: 20, fontFamily: 'sans-serif', textAlign: 'center', color: 'red' }}>
        <h1>치명적 오류</h1>
        <p>{skulptError}</p>
        <p>인터넷 연결을 확인하고 앱을 다시 시작해주세요.</p>
      </div>
    );
  }
  
  if (!isSkulptReady) {
    return (
      <div style={{ padding: 20, fontFamily: 'sans-serif', textAlign: 'center' }}>
        <h1>FlowCode 로딩 중...</h1>
        <p>Python 실행기를 준비하고 있습니다.</p>
      </div>
    );
  }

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
          onNodeContextMenu={onNodeContextMenu}
          onEdgeClick={onEdgeClick} 
          fitView
          nodesDraggable={!isDebugging}
          nodesConnectable={!isDebugging}
          elementsSelectable={!isDebugging}
        >
          <Controls />
          <Background />
        </ReactFlow>
      </div>
      
      <BottomPanel 
        onAddNode={addNode}
        onRunCode={handleRunCode}
        onDebugCode={handleDebugCode}
        consoleOutput={consoleOutput}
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

// 최상위 App 컴포넌트
export default function App() {
  return (
    <ReactFlowProvider>
      <FlowEditor />
    </ReactFlowProvider>
  );
}