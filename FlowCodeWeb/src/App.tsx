/**
 * @file App.tsx
 * @description (V6 - 'IDE 모델' 리팩토링)
 * 1. '실시간 미리보기' (`REQUEST_PREVIEW`) 로직을 완전히 제거합니다.
 * 2. '실행(Run)' (`RUN_CODE`)은 Skulpt로 즉시 실행하고, 결과를 '출력' 탭에 표시합니다.
 * 3. '디버그(Debug)' (`START_DEBUG`) 기능을 새로 추가하여, 1초마다 노드를 하이라이트합니다.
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

// --- 커스텀 컴포넌트 import ---
import { BottomPanel } from './components/BottomPanel';
import { VariableNode } from './components/VariableNode';
import { PrintNode } from './components/PrintNode';
import { OperationNode } from './components/OperationNode';
import { InputNode } from './components/InputNode';
import { EditModal } from './components/EditModal';
import { IfNode } from './components/IfNode'; 
import { useSkulpt } from './context/SkulptContext'; // V6 Skulpt 로딩 훅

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
        reject("Skulpt 라이브러리(Sk)가 정의되지 않았습니다!");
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
  // (V6 수정) 'previewOutput' -> 'consoleOutput'로 이름 변경
  const [consoleOutput, setConsoleOutput] = useState<string>('');
  const [editingNode, setEditingNode] = useState<Node | null>(null);
  // (V6 추가) 디버그(시뮬레이션) 실행 중인지 여부를 저장하는 상태
  const [isDebugging, setIsDebugging] = useState<boolean>(false);

  const { isSkulptReady, error: skulptError } = useSkulpt();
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
   * (V6 수정) "▶️ 실행 (Run)" 버튼 핸들러
   */
  const handleRunCode = () => {
    if (isDebugging) return; // 디버그 중에는 실행 방지
    if (window.ReactNativeWebView) {
      setConsoleOutput('컴파일 및 실행 중...'); // 즉시 피드백
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'RUN_CODE', payload: { nodes, edges } }));
    }
  };

  /**
   * (V6 추가) "🐞 디버그 (Debug)" 버튼 핸들러
   */
  const handleDebugCode = () => {
    if (isDebugging) return; // 중복 실행 방지
    if (window.ReactNativeWebView) {
      setIsDebugging(true);
      setConsoleOutput('디버그 모드 시작...\n'); // 콘솔 초기화
      // 모든 노드 하이라이트 초기화
      setNodes((nds) => nds.map(node => ({ ...node, style: undefined })));
      // 네이티브로 디버그 시작 요청
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'START_DEBUG', payload: { nodes, edges } }));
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

  // --- useEffect (V6 수정) ---

  /**
   * (V6 제거)
   * 실시간 미리보기 (`REQUEST_PREVIEW`)를 위한 useEffect가 완전히 제거되었습니다.
   */

  /**
   * (V6 수정) Native로부터 메시지 수신 useEffect
   * - 'EXECUTE_PREVIEW_CODE'를 제거합니다.
   * - 'EXECUTE_CODE'는 'alert' 대신 'setConsoleOutput'을 사용합니다.
   * - 'HIGHLIGHT_NODE', 'APPEND_OUTPUT', 'DEBUG_COMPLETE'를 새로 처리합니다.
   */
  useEffect(() => {
    if (!isSkulptReady) return;
    
    console.log("[LOG] 🕸️ Web: Skulpt 준비 완료, 네이티브 메시지 리스너 등록.");

    const handleNativeMessage = async (event: MessageEvent) => {
      if (typeof event.data !== 'string' || !event.data) return;
      let data;
      try { data = JSON.parse(event.data); } catch (e) { return; }

      switch (data.type) {
        // "▶️ 실행"의 최종 결과 수신
        case 'EXECUTE_CODE':
          try {
            const result = await executePythonCode(data.payload.code);
            setConsoleOutput(result); // (수정) alert 대신 콘솔 패널에 출력
          } catch (error) {
            setConsoleOutput(`오류: ${String(error)}`); // 오류도 콘솔 패널에 출력
          }
          break;
        
        // "🐞 디버그"의 하이라이트 명령 수신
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
        
        // "🐞 디버그"의 'print'문 결과 수신
        case 'APPEND_OUTPUT':
          setConsoleOutput(prev => prev + data.payload.line + '\n');
          break;
        
        // "🐞 디버그" 종료 신호 수신
        case 'DEBUG_COMPLETE':
          setIsDebugging(false); // 버튼 활성화
          // 모든 하이라이트 제거
          setNodes((nds) => nds.map(node => ({ ...node, style: undefined })));
          break;
      }
    };
    
    window.addEventListener('message', handleNativeMessage as EventListener);
    return () => window.removeEventListener('message', handleNativeMessage as EventListener);
  }, [isSkulptReady, setNodes]); // 의존성 단순화

  // --- 렌더링 (V6) ---
  if (skulptError) {
    return <div style={{ padding: 20, color: 'red' }}><h1>치명적 오류</h1><p>{skulptError}</p></div>;
  }
  if (!isSkulptReady) {
    return <div style={{ padding: 20 }}><h1>Skulpt 라이브러리 로딩 중...</h1></div>;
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
          // (V6) 디버그 중에는 캔버스 조작을 막습니다.
          nodesDraggable={!isDebugging}
          nodesConnectable={!isDebugging}
          elementsSelectable={!isDebugging}
        >
          <Controls />
          <Background />
        </ReactFlow>
      </div>
      
      {/* (V6) 새 BottomPanel에 새 prop들 전달 */}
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