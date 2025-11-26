// src/App.tsx

import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react'; 
import ReactFlow, { Controls, Background, ReactFlowProvider } from 'reactflow'; 
import type { Node, Edge } from 'reactflow';
import 'reactflow/dist/style.css'; 

import { BottomPanel } from './components/BottomPanel';
import { EditModal } from './components/EditModal';
import { SubgraphEditor } from './components/SubgraphEditor';
import { generateJavaScriptCode } from './compiler'; 
import { useFlowLogic } from './hooks/useFlowLogic';

// --- 노드 컴포넌트 Import ---
import { InputNode } from './components/InputNode';
import { VariableNode } from './components/VariableNode';
import { AssignNode } from './components/AssignNode';
import { PrintNode } from './components/PrintNode';
import { OperationNode } from './components/OperationNode';
import { IfNode } from './components/IfNode'; 
import { WhileNode } from './components/WhileNode';
import { JoinNode } from './components/JoinNode';
import { BreakNode } from './components/BreakNode';
import { ArrayCreateNode } from './components/ArrayCreateNode';
import { ArrayGetNode } from './components/ArrayGetNode';
import { ArrayModifyNode } from './components/ArrayModifyNode';
import { FunctionDefineNode } from './components/FunctionDefineNode';
import { FunctionCallNode } from './components/FunctionCallNode';
import { FunctionStartNode } from './components/FunctionStartNode';
import { FunctionReturnNode } from './components/FunctionReturnNode';
import { PromptNode } from './components/PromptNode';

declare global {
  interface Window {
    ReactNativeWebView?: {
      postMessage: (message: string) => void;
    };
  }
}

// [LOG] 콘솔 로그 앱으로 전송
const originalLog = console.log;
const originalWarn = console.warn;
const originalError = console.error;

function sendToNative(type: string, payload: any) {
  if (window.ReactNativeWebView) {
    window.ReactNativeWebView.postMessage(JSON.stringify({ type, payload }));
  }
}

console.log = (...args) => {
  originalLog(...args);
  sendToNative('CONSOLE', args.join(' '));
};
console.warn = (...args) => {
  originalWarn(...args);
  sendToNative('CONSOLE', '[WARN] ' + args.join(' '));
};
console.error = (...args) => {
  originalError(...args);
  sendToNative('CONSOLE', '[ERR] ' + args.join(' '));
};

const initialFlow = JSON.parse(localStorage.getItem('flowcode_save') || 'null');
const initialNodes = initialFlow?.nodes || [];
const initialEdges = initialFlow?.edges || [];

const nodeTypes = {
  input: InputNode, variableNode: VariableNode, assignNode: AssignNode, printNode: PrintNode, operationNode: OperationNode,
  ifNode: IfNode, whileNode: WhileNode, joinNode: JoinNode, breakNode: BreakNode,
  arrayCreateNode: ArrayCreateNode, arrayGetNode: ArrayGetNode, arrayModifyNode: ArrayModifyNode,
  functionDefineNode: FunctionDefineNode, functionCallNode: FunctionCallNode, 
  functionStart: FunctionStartNode, functionReturnNode: FunctionReturnNode,
  promptNode: PromptNode,
};

// 비동기 코드 실행기
const executeAsyncCode = async (
  code: string, 
  inputResolver: React.MutableRefObject<((value: string) => void) | null>, 
  setInputMessage: React.Dispatch<React.SetStateAction<string>>, 
  setIsWaitingInput: React.Dispatch<React.SetStateAction<boolean>>, 
  setConsoleContent: React.Dispatch<React.SetStateAction<string>>,
  systemInputs: string[] = [] 
) => {
  const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
  const __output: any[] = [];
  const inputQueue = [...systemInputs];

  const __input = (msg: any) => {
    return new Promise<string>((resolve) => {
      if (inputQueue.length > 0) {
        const val = inputQueue.shift();
        if (val !== undefined && val !== null) {
            resolve(String(val));
            return;
        }
      }
      const messageStr = typeof msg === 'object' ? JSON.stringify(msg) : String(msg);
      setConsoleContent((prev) => prev + `\n[입력 요청] ${messageStr}\n`);
      setInputMessage(messageStr);
      setIsWaitingInput(true);
      inputResolver.current = (userInput: string) => {
        setConsoleContent((prev) => prev + `> ${userInput}\n`);
        setIsWaitingInput(false);
        resolve(userInput);
      };
    });
  };

  try {
    const func = new AsyncFunction('__output', '__input', code);
    await func(__output, __input);
    return __output.map(item => (typeof item === 'object' && item !== null ? JSON.stringify(item) : String(item))).join('\n');
  } catch (err: any) {
    throw err;
  }
};

function FlowEditor() {
  const [editingSubgraphNodeId, setEditingSubgraphNodeId] = useState<string | null>(null);
  const [consoleContent, setConsoleContent] = useState<string>('// 실행 버튼을 눌러주세요.');
  const [activeTab, setActiveTab] = useState('nodes');
  const [isWaitingInput, setIsWaitingInput] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const inputResolverRef = useRef<((value: string) => void) | null>(null);
  
  const testCasesRef = useRef<string[][]>([]);
  
  // [상태] 브릿지 연결 상태
  const [bridgeStatus, setBridgeStatus] = useState<'Checking...' | '✅ Connected' | '❌ Missing'>('Checking...');

  const { nodes, edges, visualNodes, editingNode, setErrorNodeId, setEditingNode, setNodes, handlers, reactFlowUtils } = useFlowLogic(initialNodes, initialEdges, 'main');

  const nodesRef = useRef(nodes);
  const edgesRef = useRef(edges);

  useEffect(() => {
    nodesRef.current = nodes;
    edgesRef.current = edges;
  }, [nodes, edges]);

  const variableNames = useMemo(() => {
    return nodes.filter(n => n.type === 'variableNode').map(n => n.data.varName || 'myVar');
  }, [nodes]);

  const functionNames = useMemo(() => {
    return nodes.filter(n => n.type === 'functionDefineNode').map(n => n.data.funcName || 'myFunc');
  }, [nodes]);

  // =========================================================
  // [핵심] 🚀 가장 강력한 브릿지 감지 로직
  // =========================================================
  useEffect(() => {
    let checkTimer: NodeJS.Timeout;

    const connectBridge = () => {
      if (window.ReactNativeWebView) {
        setBridgeStatus('✅ Connected');
        console.log("[Bridge] Successfully Connected via Detection/Event");
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'CONSOLE', payload: 'Web Bridge Ready!' }));
        return true;
      }
      return false;
    };

    // 1. 즉시 확인
    if (!connectBridge()) {
      // 2. 0.1초 간격으로 5초간 맹렬히 확인 (Polling)
      let attempts = 0;
      checkTimer = setInterval(() => {
        attempts++;
        if (connectBridge() || attempts > 50) {
          clearInterval(checkTimer);
          if (attempts > 50 && bridgeStatus !== '✅ Connected') {
            setBridgeStatus('❌ Missing (Try Restart)');
          }
        }
      }, 100);
    }

    // 3. Android WebView 전용 이벤트 리스너 (이게 핵심)
    const handleBridgeReady = () => {
      console.log("[Bridge] Event 'react-native-webview-ready' fired!");
      connectBridge();
    };

    // 4. 일반 메시지 수신 핸들러
    const handleNativeMessage = (event: any) => {
      let data;
      try {
        if (typeof event.data === 'string') data = JSON.parse(event.data);
        else data = event.data;
      } catch { return; }

      console.log("[Web] Received:", data.type);

      if (data.type === 'SET_TEST_CASES') {
        testCasesRef.current = data.payload; 
        alert('Test Cases Updated!');
      }
      if (data.type === 'RUN_JUDGE') {
        runJudgeSystem();
      }
    };

    // 리스너 등록
    window.addEventListener('react-native-webview-ready', handleBridgeReady); // Android Bridge Signal
    window.addEventListener('message', handleNativeMessage);
    document.addEventListener('message', handleNativeMessage);

    return () => {
      clearInterval(checkTimer);
      window.removeEventListener('react-native-webview-ready', handleBridgeReady);
      window.removeEventListener('message', handleNativeMessage);
      document.removeEventListener('message', handleNativeMessage);
    };
  }, []);

  // --- 실행 및 채점 로직 ---
  const runJudgeSystem = async () => {
    setActiveTab('output');
    setConsoleContent('🚀 채점 시작...\n');
    setIsWaitingInput(false);
    setErrorNodeId(null);

    const jsCode = generateJavaScriptCode(nodesRef.current, edgesRef.current);
    if (jsCode.trim().startsWith('// 오류') || jsCode.trim().startsWith('// 시작')) {
      setConsoleContent(`🚨 오류:\n${jsCode}`);
      return;
    }

    const testCases = testCasesRef.current;
    const casesToRun = (testCases && testCases.length > 0) ? testCases : [[]];
    const results: string[] = [];

    for (let i = 0; i < casesToRun.length; i++) {
      const inputs = casesToRun[i];
      setConsoleContent(prev => prev + `\n--- Case ${i + 1} ---\n`);
      try {
        const output = await executeAsyncCode(jsCode, inputResolverRef, setInputMessage, setIsWaitingInput, setConsoleContent, inputs);
        results.push(output.trim());
        setConsoleContent(prev => prev + `▶ Result: ${output}\n`);
      } catch (e: any) {
        results.push(`Error: ${e.message}`);
        setConsoleContent(prev => prev + `🚨 Error: ${e.message}\n`);
      }
    }

    const responseMsg = JSON.stringify({ type: 'JUDGE_RESULT', payload: results });
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(responseMsg);
    } else {
      console.log("[Web] Cannot send: Bridge Missing");
    }
  };

  const handleRunCode = async () => { 
    setActiveTab('output');
    setConsoleContent('실행 중...');
    setIsWaitingInput(false);
    try {
      const jsCode = generateJavaScriptCode(nodes, edges); 
      if (jsCode.trim().startsWith('//')) { setConsoleContent(`🚨 오류:\n${jsCode}`); return; }
      const result = await executeAsyncCode(jsCode, inputResolverRef, setInputMessage, setIsWaitingInput, setConsoleContent, []);
      setConsoleContent((prev) => prev + `\n✅ 완료:\n${result}`);
    } catch (error: any) { 
      setConsoleContent((prev) => prev + `\n🚨 오류:\n${error.message}`); 
    }
  };

  const handleSaveCode = () => {
    try {
      localStorage.setItem('flowcode_save', JSON.stringify(reactFlowUtils.toObject()));
      alert('저장 완료.');
    } catch (e: any) { alert(`오류: ${e.message}`); }
  };

  const handleNodeContextMenu = useCallback((e: React.MouseEvent, node: Node) => {
    if (node.type === 'functionDefineNode') {
      e.preventDefault(); 
      setEditingSubgraphNodeId(node.id);
    } else {
      handlers.onNodeContextMenu(e, node);
    }
  }, [handlers]);

  const handleSaveSubgraph = (subNodes: any, subEdges: any) => {
    if (!editingSubgraphNodeId) return;
    setNodes(nds => nds.map(n => n.id === editingSubgraphNodeId ? { ...n, data: { ...n.data, subgraph: { nodes: subNodes, edges: subEdges } } } : n));
  };
  
  const handleUserInput = (value: string) => {
    if (inputResolverRef.current) {
      inputResolverRef.current(value);
      inputResolverRef.current = null;
    }
  };

  const isModalOpen = !!editingSubgraphNodeId || !!editingNode;

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* 상태 표시줄 (디버깅용) */}
      <div style={{
        position: 'absolute', top: 10, left: 10, zIndex: 9999,
        background: 'rgba(0,0,0,0.8)', color: 'white', padding: '8px',
        borderRadius: '5px', fontSize: '12px', pointerEvents: 'none'
      }}>
        <div>Bridge: <span style={{ color: bridgeStatus.includes('✅') ? '#4ade80' : '#f87171', fontWeight:'bold' }}>{bridgeStatus}</span></div>
      </div>

      <div style={{ flex: 1, pointerEvents: isModalOpen ? 'none' : 'all', opacity: isModalOpen ? 0.5 : 1 }}>
        <ReactFlow 
          nodes={visualNodes} edges={edges} nodeTypes={nodeTypes} 
          onNodesChange={handlers.onNodesChange} onEdgesChange={handlers.onEdgesChange} 
          onConnect={handlers.onConnect} onNodeClick={handlers.onNodeClick} 
          onEdgeClick={handlers.onEdgeClick} onNodeContextMenu={handleNodeContextMenu} 
          defaultViewport={{ x: 0, y: 0, zoom: 1 }} fitView
          nodesDraggable={!isModalOpen} panOnScroll={!isModalOpen} zoomOnScroll={!isModalOpen}
        >
          <Controls /><Background />
        </ReactFlow>
      </div>
      <BottomPanel 
        onAddNode={handlers.addNode} onRunCode={handleRunCode} onSaveCode={handleSaveCode} 
        consoleOutput={consoleContent} activeTab={activeTab} setActiveTab={setActiveTab}
        isWaitingInput={isWaitingInput} inputMessage={inputMessage} onUserInput={handleUserInput}
      />
      <EditModal 
        node={editingNode} edges={edges} 
        variableOptions={variableNames} functionOptions={functionNames}
        onSave={handlers.handleSaveEditModal} onClose={() => setEditingNode(null)} onDelete={handlers.handleDeleteNode} 
      />
      {editingSubgraphNodeId && (
        <SubgraphEditor 
          nodeToEdit={reactFlowUtils.getNode(editingSubgraphNodeId)!} 
          nodeTypes={nodeTypes} 
          functionOptions={functionNames}
          onClose={() => setEditingSubgraphNodeId(null)} 
          onSave={handleSaveSubgraph} 
          onDelete={() => { handlers.handleDeleteNode(editingSubgraphNodeId); setEditingSubgraphNodeId(null); }} 
        />
      )}
    </div>
  );
}
export default function AppWrapper() { return <ReactFlowProvider><FlowEditor /></ReactFlowProvider>; }