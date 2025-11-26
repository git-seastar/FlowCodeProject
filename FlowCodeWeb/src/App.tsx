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

// --- 노드 타입 Import ---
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

// [수정] executeAsyncCode: 시스템 입력(systemInputs) 큐 지원
// systemInputs: ["10", "20"] 처럼 미리 정의된 입력값 배열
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
  
  // 입력 큐 복사 (실행 중 shift()로 하나씩 소모)
  const inputQueue = [...systemInputs];

  const __input = (msg: any) => {
    return new Promise<string>((resolve) => {
      // 1. 시스템 큐에 값이 있다면 UI 없이 즉시 반환
      if (inputQueue.length > 0) {
        const val = inputQueue.shift();
        // -1 입력 시 무효 처리 등의 로직이 필요하다면 여기서 검사
        if (val !== undefined && val !== null) {
            // 채점 중에는 로그가 너무 길어지지 않게 System Input 표시는 생략하거나 간단히 할 수 있습니다.
            // setConsoleContent((prev) => prev + `[System Input] ${val}\n`);
            resolve(String(val));
            return;
        }
      }

      // 2. 시스템 입력이 없으면 사용자 입력 UI 활성화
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
    
    // 결과는 문자열로 변환하여 Join (여러 줄 출력인 경우 합침)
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
  
  // [New] 앱으로부터 전달받은 테스트 케이스 저장소 (렌더링에 영향 없도록 ref 사용)
  const testCasesRef = useRef<string[][]>([]);

  const { nodes, edges, visualNodes, editingNode, setErrorNodeId, setEditingNode, setNodes, handlers, reactFlowUtils } = useFlowLogic(initialNodes, initialEdges, 'main');

  const variableNames = useMemo(() => {
    return nodes.filter(n => n.type === 'variableNode').map(n => n.data.varName || 'myVar');
  }, [nodes]);

  const functionNames = useMemo(() => {
    return nodes.filter(n => n.type === 'functionDefineNode').map(n => n.data.funcName || 'myFunc');
  }, [nodes]);

  // [New] Native 통신 핸들러
  useEffect(() => {
    const handleNativeMessage = (event: any) => {
      let data;
      try {
        if (typeof event.data === 'string') data = JSON.parse(event.data);
        else data = event.data;
      } catch { return; }

      // 1. 테스트 케이스 설정 (앱 로드 시)
      if (data.type === 'SET_TEST_CASES') {
        testCasesRef.current = data.payload; 
        console.log("[Web] Test cases set:", testCasesRef.current);
      }

      // 2. 채점 시작 요청 (앱 제출 버튼 클릭 시)
      if (data.type === 'RUN_JUDGE') {
        runJudgeSystem();
      }
    };

    document.addEventListener("message", handleNativeMessage); // Android
    window.addEventListener("message", handleNativeMessage);   // iOS

    return () => {
      document.removeEventListener("message", handleNativeMessage);
      window.removeEventListener("message", handleNativeMessage);
    };
  }, [nodes, edges]); // 노드/엣지가 바뀌면 최신 코드로 채점해야 하므로 의존성 추가

  // [New] 채점 시스템 실행 함수
  const runJudgeSystem = async () => {
    setActiveTab('output');
    setConsoleContent('🚀 채점(제출)을 시작합니다...\n');
    setIsWaitingInput(false);
    setErrorNodeId(null);

    const jsCode = generateJavaScriptCode(nodes, edges);
    if (jsCode.trim().startsWith('// 오류') || jsCode.trim().startsWith('// 시작')) {
      setConsoleContent(`🚨 컴파일 오류 또는 시작 노드 없음:\n${jsCode}`);
      return;
    }

    const testCases = testCasesRef.current;
    
    // 테스트 케이스가 없으면 (Stage 1처럼) 빈 배열로 1회 실행
    const casesToRun = (testCases && testCases.length > 0) ? testCases : [[]];
    const results: string[] = [];

    // 케이스별 실행 루프
    for (let i = 0; i < casesToRun.length; i++) {
      const inputs = casesToRun[i];
      setConsoleContent(prev => prev + `\n--- [Test Case ${i + 1}/${casesToRun.length}] 실행 ---\n`);
      
      try {
        // executeAsyncCode 호출 시 inputs(시스템 큐) 전달
        const output = await executeAsyncCode(
          jsCode, 
          inputResolverRef, 
          setInputMessage, 
          setIsWaitingInput, 
          setConsoleContent,
          inputs // <--- 핵심: 사용자 입력 대신 이 값이 사용됨
        );
        
        results.push(output.trim());
        setConsoleContent(prev => prev + `▶ Result: ${output}\n`);

      } catch (e: any) {
        results.push(`Error: ${e.message}`);
        setConsoleContent(prev => prev + `🚨 Runtime Error: ${e.message}\n`);
      }
    }

    setConsoleContent(prev => prev + `\n✅ 채점 완료. 결과를 앱으로 전송합니다.`);

    // 결과 앱으로 전송
    const responseMsg = JSON.stringify({ type: 'JUDGE_RESULT', payload: results });
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(responseMsg);
    } else {
      console.log("[Web-Simul] Sending to Native:", responseMsg);
    }
  };

  // 일반 실행 (시스템 입력 없이 실행)
  const handleRunCode = async () => { 
    setActiveTab('output');
    setConsoleContent('컴파일 및 실행 중...');
    setIsWaitingInput(false);
    try {
      setErrorNodeId(null); 
      const jsCode = generateJavaScriptCode(nodes, edges);
      if (jsCode.trim().startsWith('//')) { setConsoleContent(`🚨 컴파일 오류:\n${jsCode}`); return; }
      
      setConsoleContent('실행 시작...\n');
      
      // 일반 실행 시에는 systemInputs에 빈 배열 전달 (사용자 입력 활성화)
      const result = await executeAsyncCode(jsCode, inputResolverRef, setInputMessage, setIsWaitingInput, setConsoleContent, []);
      
      setConsoleContent((prev) => prev + `\n✅ 실행 완료:\n${result}`);
    } catch (error: any) { 
      setErrorNodeId(null); 
      setConsoleContent((prev) => prev + `\n🚨 실행 오류:\n${error.message}`); 
    }
  };

  const handleSaveCode = () => {
    try {
      localStorage.setItem('flowcode_save', JSON.stringify(reactFlowUtils.toObject()));
      alert('저장 완료.');
    } catch (e: any) { 
      alert(`저장 오류: ${e.message}`); 
    }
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