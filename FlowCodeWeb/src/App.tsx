/**
 * @file src/App.tsx
 * @description [원복] 문자열 출력 시 따옴표 표시 제거. (기존 V30.4 상태)
 */
// ... (상단 import 및 NodeTypes 동일) ...
import React, { useState, useCallback, useMemo, useRef } from 'react'; 
import ReactFlow, { Controls, Background, ReactFlowProvider } from 'reactflow'; 

import type { Node } from 'reactflow';
import 'reactflow/dist/style.css'; 
import { BottomPanel } from './components/BottomPanel';
import { EditModal } from './components/EditModal';
import { SubgraphEditor } from './components/SubgraphEditor';
import { generateJavaScriptCode } from './compiler'; 
import { useFlowLogic } from './hooks/useFlowLogic';
// 노드 imports...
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

const initialFlow = JSON.parse(localStorage.getItem('flowcode_save') || 'null');
const initialNodes = initialFlow?.nodes || [];
const initialEdges = initialFlow?.edges || [];

const nodeTypes = {
  input: InputNode, variableNode: VariableNode, assignNode: AssignNode, printNode: PrintNode, operationNode: OperationNode,
  ifNode: IfNode, whileNode: WhileNode, joinNode: JoinNode, breakNode: BreakNode,
  arrayCreateNode: ArrayCreateNode, arrayGetNode: ArrayGetNode, arrayModifyNode: ArrayModifyNode,
  functionDefineNode: FunctionDefineNode, functionCallNode: FunctionCallNode, 
  functionStart: FunctionStartNode, functionReturnNode: FunctionReturnNode,
  promptNode: PromptNode, parseIntNode: ParseIntNode,
};

const executeAsyncCode = async (
  code: string, 
  inputResolver: React.MutableRefObject<((value: string) => void) | null>, 
  setInputMessage: React.Dispatch<React.SetStateAction<string>>, 
  setIsWaitingInput: React.Dispatch<React.SetStateAction<boolean>>, 
  setConsoleContent: React.Dispatch<React.SetStateAction<string>>
) => {
  const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
  const __output: any[] = [];
  
  const __input = (msg: any) => {
    return new Promise<string>((resolve) => {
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
    
    // [원복] 문자열 따옴표 제거 (원래대로)
    return __output.map(item => {
      if (typeof item === 'object' && item !== null) return JSON.stringify(item);
      return String(item); // 그냥 문자열로 출력
    }).join('\n');
  } catch (err: any) { throw err; }
};

function FlowEditor() {
  const [editingSubgraphNodeId, setEditingSubgraphNodeId] = useState<string | null>(null);
  const [consoleContent, setConsoleContent] = useState<string>('// 실행 버튼을 누르세요');
  const [activeTab, setActiveTab] = useState('nodes');
  const [isWaitingInput, setIsWaitingInput] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const inputResolverRef = useRef<((value: string) => void) | null>(null);
  const { nodes, edges, visualNodes, editingNode, setErrorNodeId, setEditingNode, setNodes, handlers, reactFlowUtils } = useFlowLogic(initialNodes, initialEdges, 'main');

  const variableNames = useMemo(() => nodes.filter(n => n.type === 'variableNode').map(n => n.data.varName || 'myVar'), [nodes]);
  const functionNames = useMemo(() => nodes.filter(n => n.type === 'functionDefineNode').map(n => n.data.funcName || 'myFunc'), [nodes]);

  const handleRunCode = async () => { 
    setActiveTab('output');
    setConsoleContent('컴파일 및 실행 중...');
    setIsWaitingInput(false);
    try {
      setErrorNodeId(null); 
      const jsCode = generateJavaScriptCode(nodes, edges);
      if (jsCode.trim().startsWith('//')) { setConsoleContent(`🚨 컴파일 오류:\n${jsCode}`); return; }
      setConsoleContent('실행 시작...\n');
      const result = await executeAsyncCode(jsCode, inputResolverRef, setInputMessage, setIsWaitingInput, setConsoleContent);
      setConsoleContent((prev) => prev + `\n✅ 실행 완료:\n${result}`);
    } catch (error: any) { setErrorNodeId(null); setConsoleContent((prev) => prev + `\n🚨 실행 오류:\n${error.message}`); }
  };

  const handleSaveCode = () => { try { localStorage.setItem('flowcode_save', JSON.stringify(reactFlowUtils.toObject())); alert('저장 완료.'); } catch (e: any) { alert(`저장 오류: ${e.message}`); } };
  const handleNodeContextMenu = useCallback((e: React.MouseEvent, node: Node) => { if (node.type === 'functionDefineNode') { e.preventDefault(); setEditingSubgraphNodeId(node.id); } else { handlers.onNodeContextMenu(e, node); } }, [handlers]);
  const handleSaveSubgraph = (subNodes: any, subEdges: any) => { if (!editingSubgraphNodeId) return; setNodes(nds => nds.map(n => n.id === editingSubgraphNodeId ? { ...n, data: { ...n.data, subgraph: { nodes: subNodes, edges: subEdges } } } : n)); };
  const handleUserInput = (value: string) => { if (inputResolverRef.current) { inputResolverRef.current(value); inputResolverRef.current = null; } };
  const isModalOpen = !!editingSubgraphNodeId || !!editingNode;

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1, pointerEvents: isModalOpen ? 'none' : 'all', opacity: isModalOpen ? 0.5 : 1 }}>
        <ReactFlow nodes={visualNodes} edges={edges} nodeTypes={nodeTypes} onNodesChange={handlers.onNodesChange} onEdgesChange={handlers.onEdgesChange} onConnect={handlers.onConnect} onNodeClick={handlers.onNodeClick} onEdgeClick={handlers.onEdgeClick} onNodeContextMenu={handleNodeContextMenu} defaultViewport={{ x: 0, y: 0, zoom: 1 }} fitView nodesDraggable={!isModalOpen} panOnScroll={!isModalOpen} zoomOnScroll={!isModalOpen}><Controls /><Background /></ReactFlow>
      </div>
      <BottomPanel onAddNode={handlers.addNode} onRunCode={handleRunCode} onSaveCode={handleSaveCode} consoleOutput={consoleContent} activeTab={activeTab} setActiveTab={setActiveTab} isWaitingInput={isWaitingInput} inputMessage={inputMessage} onUserInput={handleUserInput} />
      <EditModal node={editingNode} edges={edges} variableOptions={variableNames} functionOptions={functionNames} onSave={handlers.handleSaveEditModal} onClose={() => setEditingNode(null)} onDelete={handlers.handleDeleteNode} />
      {editingSubgraphNodeId && <SubgraphEditor nodeToEdit={reactFlowUtils.getNode(editingSubgraphNodeId)!} nodeTypes={nodeTypes} functionOptions={functionNames} onClose={() => setEditingSubgraphNodeId(null)} onSave={handleSaveSubgraph} onDelete={() => { handlers.handleDeleteNode(editingSubgraphNodeId); setEditingSubgraphNodeId(null); }} />}
    </div>
  );
}
export default function AppWrapper() { return <ReactFlowProvider><FlowEditor /></ReactFlowProvider>; }