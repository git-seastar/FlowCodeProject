/**
 * @file src/App.tsx
 * @role 구동 파일
 * @contributors
 *  - 이정교 : 기본 구조 구성, 기능 구현, Native 앱과 브릿지 통신 구현
 *  - 서명교 : 구조 강화, 코드 가독성 향상
 */
import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react'; 
import ReactFlow, { Controls, Background, ReactFlowProvider } from 'reactflow'; 
import 'reactflow/dist/style.css'; 

// Components
import { BottomPanel } from './components/BottomPanel';
import { EditModal } from './components/EditModal';
import { SubgraphEditor } from './components/SubgraphEditor';

// Logic & Utils
import { generateJavaScriptCode } from './compiler'; 
import { useFlowLogic } from './hooks/useFlowLogic';

// Node Components
import { InputNode, JoinNode, BreakNode } from './components/flowNodes';
import { VariableNode, AssignNode, OperationNode, ParseIntNode } from './components/varNodes';
import { PrintNode, PromptNode } from './components/ioNodes';
import { IfNode, WhileNode } from './components/controlNodes';
import { ArrayCreateNode, ArrayGetNode, ArrayModifyNode } from './components/arrayNodes';
import { FunctionDefineNode, FunctionCallNode, FunctionStartNode, FunctionReturnNode } from './components/funcNodes';

// [중요] 초기 데이터 로드 (LocalStorage)
const initialFlow = JSON.parse(localStorage.getItem('flowcode_save') || 'null');
const initialNodes = initialFlow?.nodes || [];
const initialEdges = initialFlow?.edges || [];

const nodeTypes = {
  input: InputNode,
  startNode: InputNode,
  
  variableNode: VariableNode, assignNode: AssignNode, printNode: PrintNode, operationNode: OperationNode,
  ifNode: IfNode, whileNode: WhileNode, joinNode: JoinNode, breakNode: BreakNode,
  arrayCreateNode: ArrayCreateNode, arrayGetNode: ArrayGetNode, arrayModifyNode: ArrayModifyNode,
  functionDefineNode: FunctionDefineNode, functionCallNode: FunctionCallNode, 
  functionStart: FunctionStartNode, functionReturnNode: FunctionReturnNode,
  promptNode: PromptNode, parseIntNode: ParseIntNode,
};

/**
 * 코드 실행기 (Async Evaluator)
 */
const executeAsyncCode = async (
  code: string, 
  inputResolver: React.MutableRefObject<((value: string) => void) | null>, 
  setInputMessage: React.Dispatch<React.SetStateAction<string>>, 
  setIsWaitingInput: React.Dispatch<React.SetStateAction<boolean>>, 
  setConsoleContent: React.Dispatch<React.SetStateAction<string>>,
  autoInputValue?: string | null
) => {
  const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
  const __output: any[] = [];
  
  // 가상 입력 함수 (__input)
  const __input = (msg: any) => {
    return new Promise<string>((resolve) => {
      // 1. 자동 입력 모드 (채점/테스트 시)
      if (autoInputValue !== undefined && autoInputValue !== null) {
        resolve(String(autoInputValue)); 
        return;
      }

      // 2. UI 대기 모드 (사용자 직접 실행 시)
      const messageStr = typeof msg === 'object' ? JSON.stringify(msg) : String(msg);
      setConsoleContent((prev) => prev + `\n[입력 요청] ${messageStr}\n`);
      setInputMessage(messageStr);
      setIsWaitingInput(true);
      
      inputResolver.current = (userInput: string) => {
        setConsoleContent((prev) => prev + `> "${userInput}"\n`);
        setIsWaitingInput(false);
        resolve(String(userInput));
      };
    });
  };

  try {
    const func = new AsyncFunction('__output', '__input', code);
    await func(__output, __input);
    return __output.map(item => {
      if (typeof item === 'object' && item !== null) return JSON.stringify(item);
      return String(item);
    }).join('\n');
  } catch (err: any) { throw err; }
};

function FlowEditor() {
  const [editingSubgraphNodeId, setEditingSubgraphNodeId] = useState<string | null>(null);
  const [consoleContent, setConsoleContent] = useState<string>('// 노드를 추가하고 연결해보세요.');
  const [activeTab, setActiveTab] = useState('nodes');
  
  const [isWaitingInput, setIsWaitingInput] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const inputResolverRef = useRef<((value: string) => void) | null>(null);
  const debounceTimerRef = useRef<number | null>(null); 
  
  const hiddenTestCases = useRef<string[]>([]); // 테스트 케이스 저장소

  const { nodes, edges, visualNodes, editingNode, setErrorNodeId, setEditingNode, setNodes, handlers, reactFlowUtils } = useFlowLogic(initialNodes, initialEdges, 'main');

  const variableNames = useMemo(() => nodes.filter(n => n.type === 'variableNode').map(n => n.data.varName || 'myVar'), [nodes]);
  const functionNames = useMemo(() => nodes.filter(n => n.type === 'functionDefineNode').map(n => n.data.funcName || 'myFunc'), [nodes]);

  // 1. [통신] WebView Handshake
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        console.log("📨 [Web] Received from App:", data);

        if (data.type === 'INIT_TEST_CASES') {
          hiddenTestCases.current = data.payload;
          console.log("✅ [Web] Test Cases Loaded:", hiddenTestCases.current);
        }
        if (data.type === 'BRIDGE_TEST') {
          if ((window as any).ReactNativeWebView) {
            (window as any).ReactNativeWebView.postMessage(JSON.stringify({ type: 'BRIDGE_OK' }));
          }
        }
      } catch (err) { /* ignore */ }
    };

    window.addEventListener("message", handleMessage);
    document.addEventListener("message", handleMessage as any);

    if ((window as any).ReactNativeWebView) {
      setTimeout(() => {
        (window as any).ReactNativeWebView.postMessage(JSON.stringify({ type: 'WEB_READY' }));
        console.log("🚀 [Web] Sent WEB_READY");
      }, 100);
    }
    return () => {
      window.removeEventListener("message", handleMessage);
      document.removeEventListener("message", handleMessage as any);
    };
  }, []);

  // 2. [미리보기] 실시간 코드 프리뷰 생성
  const requestCodePreview = useCallback(() => {
    if (nodes.length === 0) return;
    try {
      let jsCode = generateJavaScriptCode(nodes, edges, 'startNode');
      if (!jsCode || jsCode.startsWith('// 시작')) {
         const fallbackCode = generateJavaScriptCode(nodes, edges, 'input');
         if (!fallbackCode.startsWith('// 시작')) jsCode = fallbackCode;
      }
      setConsoleContent(jsCode); 
    } catch (err: any) {
      setConsoleContent(`// 작성 중...\n// ${err.message}`);
    }
  }, [nodes, edges]);

  useEffect(() => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = window.setTimeout(() => {
      requestCodePreview();
    }, 500);
    return () => { if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current); };
  }, [nodes, edges, requestCodePreview]);

  // 3. [실행] 코드 실행 핸들러 (Run)
  const handleRunCode = async () => { 
    setActiveTab('output');
    setConsoleContent('컴파일 및 실행 중...');
    setIsWaitingInput(false);
    try {
      setErrorNodeId(null); 
      let jsCode = generateJavaScriptCode(nodes, edges, 'startNode');
      if (jsCode.startsWith('// 시작')) jsCode = generateJavaScriptCode(nodes, edges, 'input');

      if (jsCode.trim().startsWith('// 시작')) { 
          setConsoleContent(`🚨 컴파일 오류: 시작 노드를 찾을 수 없습니다.`); 
          return; 
      }
      
      setConsoleContent('실행 시작...\n');
      const result = await executeAsyncCode(jsCode, inputResolverRef, setInputMessage, setIsWaitingInput, setConsoleContent, undefined);
      setConsoleContent((prev) => prev + `\n✅ 실행 완료:\n${result}`);
    } catch (error: any) { 
      setErrorNodeId(null); 
      setConsoleContent((prev) => prev + `\n🚨 실행 오류:\n${error.message}`); 
    }
  };

  // 4. [제출] 채점 핸들러 (Submit)
  const handleSubmit = async () => {
    if (nodes.length === 0) return alert("노드가 없습니다.");

    let jsCode = generateJavaScriptCode(nodes, edges, 'startNode');
    if (jsCode.startsWith('// 시작')) jsCode = generateJavaScriptCode(nodes, edges, 'input');
    
    if (jsCode.startsWith('// 오류') || jsCode.startsWith('// 시작')) {
      alert("코드 컴파일 오류가 있습니다.");
      return;
    }

    const testInputs = hiddenTestCases.current;
    const inputsToUse = (testInputs && testInputs.length > 0) ? testInputs : ["-1", "-1", "-1", "-1", "-1"];

    setConsoleContent("🚀 채점 중입니다... (5회 실행)");
    setActiveTab('output');

    const results: string[] = [];
    try {
      for (let i = 0; i < inputsToUse.length; i++) {
        const inputVal = inputsToUse[i];
        const result = await executeAsyncCode(jsCode, inputResolverRef, setInputMessage, setIsWaitingInput, setConsoleContent, inputVal);
        results.push(result); 
      }

      if ((window as any).ReactNativeWebView) {
        (window as any).ReactNativeWebView.postMessage(JSON.stringify({ type: "SUBMIT_RESULTS", payload: results }));
      } else {
        alert(`제출 완료 (Test Result):\n${JSON.stringify(results)}`);
      }
    } catch (e: any) {
      setConsoleContent(`🚨 채점 중 오류 발생: ${e.message}`);
    }
  };

  const handleSaveCode = () => {
    try { 
        localStorage.setItem('flowcode_save', JSON.stringify(reactFlowUtils.toObject())); 
        alert('저장 완료.'); 
    } catch (e: any) { alert(`저장 오류: ${e.message}`); }
  };

  const handleUserInput = (value: string) => {
    if (inputResolverRef.current) {
      inputResolverRef.current(value);
      inputResolverRef.current = null;
    }
  };

  const handleNodeContextMenu = useCallback((e: React.MouseEvent, node: any) => {
    if (node.type === 'functionDefineNode') { e.preventDefault(); setEditingSubgraphNodeId(node.id); } 
    else { handlers.onNodeContextMenu(e, node); }
  }, [handlers]);

  const handleSaveSubgraph = (subNodes: any, subEdges: any, updatedData?: object) => {
    if (!editingSubgraphNodeId) return;
    setNodes(nds => nds.map(n => n.id === editingSubgraphNodeId ? { 
      ...n, 
      data: { ...n.data, ...(updatedData || {}), subgraph: { nodes: subNodes, edges: subEdges } } 
    } : n));
    setTimeout(requestCodePreview, 100);
  };

  const isModalOpen = !!editingSubgraphNodeId || !!editingNode;

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* 캔버스 영역 */}
      <div style={{ flex: 1, pointerEvents: isModalOpen ? 'none' : 'all', opacity: isModalOpen ? 0.5 : 1, touchAction: 'none' }}>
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

      {/* 하단 패널 */}
      <BottomPanel 
        onAddNode={handlers.addNode} onRunCode={handleRunCode} onSaveCode={handleSaveCode} 
        onSubmit={handleSubmit}
        consoleOutput={consoleContent} activeTab={activeTab} setActiveTab={setActiveTab}
        isWaitingInput={isWaitingInput} inputMessage={inputMessage} onUserInput={handleUserInput}
      />

      {/* 모달들 */}
      <EditModal 
        node={editingNode} edges={edges} variableOptions={variableNames} functionOptions={functionNames} 
        onSave={handlers.handleSaveEditModal} onClose={() => setEditingNode(null)} onDelete={handlers.handleDeleteNode} 
      />
      
      {editingSubgraphNodeId && (
        <SubgraphEditor 
            nodeToEdit={reactFlowUtils.getNode(editingSubgraphNodeId)!} nodeTypes={nodeTypes} functionOptions={functionNames} 
            onClose={() => setEditingSubgraphNodeId(null)} 
            onSave={handleSaveSubgraph} 
            onDelete={() => { handlers.handleDeleteNode(editingSubgraphNodeId); setEditingSubgraphNodeId(null); }} 
        />
      )}
    </div>
  );
}

export default function AppWrapper() { return <ReactFlowProvider><FlowEditor /></ReactFlowProvider>; }