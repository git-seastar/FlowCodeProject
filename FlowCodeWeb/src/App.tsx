/**
 * @file src/App.tsx
 * @version V31.6-Final-Fix
 * @description [수정] initialNodes 참조 에러 해결 및 전체 로직 통합.
 */
import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react'; 
import ReactFlow, { Controls, Background, ReactFlowProvider } from 'reactflow'; 
import type { Node } from 'reactflow';
import 'reactflow/dist/style.css'; 

import { BottomPanel } from './components/BottomPanel';
import { EditModal } from './components/EditModal';
import { SubgraphEditor } from './components/SubgraphEditor';
import { generateJavaScriptCode } from './compiler'; 
import { useFlowLogic } from './hooks/useFlowLogic';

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
import { ParseIntNode } from './components/ParseIntNode';

// 👇 [중요] 이 부분이 누락되면 에러가 발생합니다!
const initialFlow = JSON.parse(localStorage.getItem('flowcode_save') || 'null');
const initialNodes = initialFlow?.nodes || [];
const initialEdges = initialFlow?.edges || [];
// 👆 여기까지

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
 * [수정됨] 코드 실행기
 * autoInputValue가 있으면 사용자 입력 대기 없이 즉시 값을 반환합니다.
 */
const executeAsyncCode = async (
  code: string, 
  inputResolver: React.MutableRefObject<((value: string) => void) | null>, 
  setInputMessage: React.Dispatch<React.SetStateAction<string>>, 
  setIsWaitingInput: React.Dispatch<React.SetStateAction<boolean>>, 
  setConsoleContent: React.Dispatch<React.SetStateAction<string>>,
  autoInputValue?: string | null // [New] 자동 입력값
) => {
  const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
  const __output: any[] = [];
  
  const __input = (msg: any) => {
    return new Promise<string>((resolve) => {
      // 1. 자동 입력 모드 (제출 시)
      if (autoInputValue !== undefined && autoInputValue !== null) {
        // -1인 경우 빈 문자열 혹은 특정 처리 (여기선 그대로 문자열 반환)
        resolve(String(autoInputValue)); 
        return;
      }

      // 2. UI 입력 모드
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
  
  // [New] 테스트 케이스 저장소
  const hiddenTestCases = useRef<string[]>([]);

  // 👇 여기서 initialNodes를 사용합니다. 위에서 정의되어 있어야 합니다.
  const { nodes, edges, visualNodes, editingNode, setErrorNodeId, setEditingNode, setNodes, handlers, reactFlowUtils } = useFlowLogic(initialNodes, initialEdges, 'main');

  const variableNames = useMemo(() => nodes.filter(n => n.type === 'variableNode').map(n => n.data.varName || 'myVar'), [nodes]);
  const functionNames = useMemo(() => nodes.filter(n => n.type === 'functionDefineNode').map(n => n.data.funcName || 'myFunc'), [nodes]);

  // [Handshake Logic]
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        
        console.log("📨 [Web] Received from App:", data);

        // 앱이 테스트 케이스를 보내주면 저장
        if (data.type === 'INIT_TEST_CASES') {
          hiddenTestCases.current = data.payload;
          console.log("✅ [Web] Test Cases Loaded:", hiddenTestCases.current);
        }

        // 앱이 브릿지 테스트를 요청하면 응답
        if (data.type === 'BRIDGE_TEST') {
          if ((window as any).ReactNativeWebView) {
            (window as any).ReactNativeWebView.postMessage(JSON.stringify({ type: 'BRIDGE_OK' }));
          }
        }
      } catch (err) { /* 무시 */ }
    };

    window.addEventListener("message", handleMessage);
    document.addEventListener("message", handleMessage as any);

    // [중요] 웹 로딩 완료 신호 전송 -> 앱이 이걸 받으면 INIT_TEST_CASES를 보냄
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
      // 일반 실행: autoInput 없음 (undefined)
      const result = await executeAsyncCode(jsCode, inputResolverRef, setInputMessage, setIsWaitingInput, setConsoleContent, undefined);
      setConsoleContent((prev) => prev + `\n✅ 실행 완료:\n${result}`);
    } catch (error: any) { 
      setErrorNodeId(null); 
      setConsoleContent((prev) => prev + `\n🚨 실행 오류:\n${error.message}`); 
    }
  };

  // [New] 제출 버튼 핸들러
  const handleSubmit = async () => {
    if (nodes.length === 0) return alert("노드가 없습니다.");

    // 코드 생성
    let jsCode = generateJavaScriptCode(nodes, edges, 'startNode');
    if (jsCode.startsWith('// 시작')) jsCode = generateJavaScriptCode(nodes, edges, 'input');
    
    if (jsCode.startsWith('// 오류') || jsCode.startsWith('// 시작')) {
      alert("코드 컴파일 오류가 있습니다.");
      return;
    }

    const testInputs = hiddenTestCases.current;
    // 앱 연결 안된 상태면 기본값으로 테스트 (개발 편의성)
    const inputsToUse = (testInputs && testInputs.length > 0) ? testInputs : ["-1", "-1", "-1", "-1", "-1"];

    setConsoleContent("🚀 채점 중입니다... (5회 실행)");
    setActiveTab('output');

    const results: string[] = [];
    
    try {
      for (let i = 0; i < inputsToUse.length; i++) {
        const inputVal = inputsToUse[i];
        // 자동 입력값 주입 실행
        const result = await executeAsyncCode(
          jsCode, 
          inputResolverRef, 
          setInputMessage, 
          setIsWaitingInput, 
          setConsoleContent, 
          inputVal // 이 값이 promptNode에서 사용됨
        );
        results.push(result); 
      }

      // 결과 전송
      if ((window as any).ReactNativeWebView) {
        (window as any).ReactNativeWebView.postMessage(JSON.stringify({
          type: "SUBMIT_RESULTS",
          payload: results
        }));
      } else {
        alert(`제출 완료 (Test):\n${JSON.stringify(results)}`);
      }

    } catch (e: any) {
      setConsoleContent(`🚨 채점 중 오류 발생: ${e.message}`);
    }
  };

  const handleSaveCode = () => {
    try { localStorage.setItem('flowcode_save', JSON.stringify(reactFlowUtils.toObject())); alert('저장 완료.'); } 
    catch (e: any) { alert(`저장 오류: ${e.message}`); }
  };

  const handleNodeContextMenu = useCallback((e: React.MouseEvent, node: Node) => {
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
  
  const handleUserInput = (value: string) => {
    if (inputResolverRef.current) {
      inputResolverRef.current(value);
      inputResolverRef.current = null;
    }
  };

  const isModalOpen = !!editingSubgraphNodeId || !!editingNode;

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1, pointerEvents: isModalOpen ? 'none' : 'all', opacity: isModalOpen ? 0.5 : 1 ,
        // [추가] 터치 액션 강제 (CSS가 안 먹힐 경우 대비)
        touchAction: 'none'
      }}>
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
        onSubmit={handleSubmit} // [New] Prop 전달
        consoleOutput={consoleContent} activeTab={activeTab} setActiveTab={setActiveTab}
        isWaitingInput={isWaitingInput} inputMessage={inputMessage} onUserInput={handleUserInput}
      />
      <EditModal node={editingNode} edges={edges} variableOptions={variableNames} functionOptions={functionNames} onSave={handlers.handleSaveEditModal} onClose={() => setEditingNode(null)} onDelete={handlers.handleDeleteNode} />
      {editingSubgraphNodeId && <SubgraphEditor nodeToEdit={reactFlowUtils.getNode(editingSubgraphNodeId)!} nodeTypes={nodeTypes} functionOptions={functionNames} onClose={() => setEditingSubgraphNodeId(null)} onSave={handleSaveSubgraph} onDelete={() => { handlers.handleDeleteNode(editingSubgraphNodeId); setEditingSubgraphNodeId(null); }} />}
    </div>
  );
}
export default function AppWrapper() { return <ReactFlowProvider><FlowEditor /></ReactFlowProvider>; }