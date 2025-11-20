/**
 * @file src/App.tsx
 * @description (V25.4 - 탭 자동 전환 및 출력 개선)
 * [수정] 'handleRunCode' 호출 시 '출력' 탭으로 자동 전환되도록 수정합니다.
 * [수정] 'executeJavaScriptCode'에서 결과를 'JSON.stringify'로 변환하여
 * 배열이나 객체의 구조가 잘 보이도록 개선합니다.
 */
// ... (imports 동일) ...
import React, { useState, useCallback, useEffect, useRef } from 'react';
import ReactFlow, { Controls, Background, ReactFlowProvider } from 'reactflow';
import type { Node, Edge } from 'reactflow';
import 'reactflow/dist/style.css'; 

import { BottomPanel } from './components/BottomPanel';
import { EditModal } from './components/EditModal';
import { SubgraphEditor } from './components/SubgraphEditor';
import { generateJavaScriptCode } from './compiler'; 
import { useFlowLogic } from './hooks/useFlowLogic';

// --- 노드 타입 Import (V24.3과 동일) ---
import { VariableNode } from './components/VariableNode';
import { PrintNode } from './components/PrintNode';
import { OperationNode } from './components/OperationNode';
import { InputNode } from './components/InputNode';
import { IfNode } from './components/IfNode'; 
import { RepeatNode } from './components/RepeatNode';
import { AssignNode } from './components/AssignNode';
import { ArrayCreateNode } from './components/ArrayCreateNode';
import { ArrayGetNode } from './components/ArrayGetNode';
import { ArrayModifyNode } from './components/ArrayModifyNode';
import { BodyInputNode } from './components/BodyInputNode';
import { TrueInputNode } from './components/TrueInputNode';
import { FalseInputNode } from './components/FalseInputNode';
import { FunctionDefineNode } from './components/FunctionDefineNode';
import { FunctionCallNode } from './components/FunctionCallNode';
import { FunctionStartNode } from './components/FunctionStartNode';
import { FunctionReturnNode } from './components/FunctionReturnNode';

const initialFlow = JSON.parse(localStorage.getItem('flowcode_save') || 'null');
const initialNodes = initialFlow?.nodes || [];
const initialEdges = initialFlow?.edges || [];
const initialViewport: Viewport = initialFlow?.viewport || { x: 0, y: 0, zoom: 1 };

const nodeTypes = {
  input: InputNode, variableNode: VariableNode, assignNode: AssignNode, printNode: PrintNode,
  operationNode: OperationNode, ifNode: IfNode, repeatNode: RepeatNode,
  arrayCreateNode: ArrayCreateNode, arrayGetNode: ArrayGetNode, arrayModifyNode: ArrayModifyNode,
  bodyInput: BodyInputNode, trueInput: TrueInputNode, falseInput: FalseInputNode,
  functionDefineNode: FunctionDefineNode, functionCallNode: FunctionCallNode,
  functionStart: FunctionStartNode, functionReturnNode: FunctionReturnNode,
};

const parseErrorMessage = (message: string) => { 
  let clean = message;
  const nM = message.match(/\[NODE_ID:(.*?)\]/);
  if (nM) clean = clean.replace(nM[0], '');
  const cM = message.match(/\[(E\d+)\]/);
  if (cM) clean = clean.replace(cM[0], '');
  return { nodeId: nM ? nM[1] : null, cleanMessage: clean.trim() };
};

// [수정 V25.4] JSON.stringify로 출력 개선
const executeJavaScriptCode = (code: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    try {
      const __output: any[] = [];
      const func = new Function('__output', code);
      func(__output); 
      
      // 객체나 배열은 보기 좋게 문자열로 변환
      const outputString = __output.map(item => {
        if (typeof item === 'object' && item !== null) {
          return JSON.stringify(item);
        }
        return String(item);
      }).join('\n');
      
      resolve(outputString);
    } catch (err: any) { reject(err); }
  });
};

function FlowEditor() {
  const [editingSubgraphNodeId, setEditingSubgraphNodeId] = useState<string | null>(null);
  const [consoleContent, setConsoleContent] = useState<string>('// "실행" 버튼을 눌러주세요.');
  // [추가 V25.4] 탭 상태를 App.tsx로 올림
  const [activeTab, setActiveTab] = useState('nodes');

  const debounceTimerRef = useRef<number | null>(null);

  const { nodes, edges, visualNodes, editingNode, setErrorNodeId, setEditingNode, setNodes, handlers, reactFlowUtils } = useFlowLogic(initialNodes, initialEdges, 'main');

  const handleRunCode = async () => { 
    setActiveTab('output'); // [추가 V25.4] 실행 시 탭 강제 전환
    setConsoleContent('컴파일 중...');
    try {
      setErrorNodeId(null); 
      const jsCode = generateJavaScriptCode(nodes, edges); 
      if (jsCode.trim().startsWith('//')) { setConsoleContent(`🚨 컴파일 오류:\n${jsCode}`); return; }
      setConsoleContent('실행 중...');
      const result = await executeJavaScriptCode(jsCode);
      setConsoleContent(`✅ 실행 결과:\n${result}`);
    } catch (error: any) { 
      const { nodeId, cleanMessage } = parseErrorMessage(String(error.message || error));
      setErrorNodeId(nodeId); 
      setConsoleContent(`🚨 실행 오류:\n${cleanMessage}`);
    }
  };

  const requestCodePreview = useCallback(() => {
    if (nodes.length === 0) { setConsoleContent('// 노드를 추가해주세요.'); return; }
    try {
      setErrorNodeId(null); 
      const jsCode = generateJavaScriptCode(nodes, edges); 
      setConsoleContent(jsCode); 
    } catch (err: any) {
      const { nodeId, cleanMessage } = parseErrorMessage(String(err.message));
      setErrorNodeId(nodeId); 
      setConsoleContent(`🚨 컴파일 오류:\n${cleanMessage}`);
    }
  }, [nodes, edges, setErrorNodeId]);

  useEffect(() => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = window.setTimeout(requestCodePreview, 500);
    return () => { if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current); };
  }, [nodes, edges, requestCodePreview]);

  const handleSaveCode = () => {
    try {
      localStorage.setItem('flowcode_save', JSON.stringify(reactFlowUtils.toObject()));
      setConsoleContent('💾 저장 완료.');
    } catch (e: any) { setConsoleContent(`🚨 저장 오류: ${e.message}`); }
  };

  const onNodeContextMenuWrapper = useCallback((e: React.MouseEvent, n: Node) => {
    const clicked = handlers.onNodeContextMenu(e, n);
    if (clicked && ['ifNode', 'repeatNode', 'functionDefineNode'].includes(clicked.type || '')) {
      setEditingSubgraphNodeId(clicked.id);
    }
  }, [handlers.onNodeContextMenu]);

  const handleSaveSubgraph = (subNodes: Node[], subEdges: Edge[], updatedData?: object) => {
    if (!editingSubgraphNodeId) return;
    setNodes((nds) => nds.map((n) => n.id === editingSubgraphNodeId ? {
      ...n, data: { ...n.data, ...(updatedData || {}), subgraph: { nodes: subNodes, edges: subEdges } }
    } : n));
    requestCodePreview();
  };

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1 }}>
        <ReactFlow
          nodes={visualNodes} edges={edges} nodeTypes={nodeTypes}
          onNodesChange={handlers.onNodesChange} onEdgesChange={handlers.onEdgesChange}
          onConnect={handlers.onConnect} onNodeClick={handlers.onNodeClick}
          onEdgeClick={handlers.onEdgeClick} onNodeContextMenu={onNodeContextMenuWrapper}
          defaultViewport={initialViewport} fitView
        >
          <Controls /><Background />
        </ReactFlow>
      </div>
      <BottomPanel 
        onAddNode={handlers.addNode} 
        onRunCode={handleRunCode} 
        onSaveCode={handleSaveCode} 
        consoleOutput={consoleContent} 
        // [추가 V25.4] 탭 상태 전달
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />
      <EditModal node={editingNode} onSave={handlers.handleSaveEditModal} onClose={() => setEditingNode(null)} onDelete={handlers.handleDeleteNode} />
      {editingSubgraphNodeId && (
        <SubgraphEditor
          nodeToEdit={reactFlowUtils.getNode(editingSubgraphNodeId)!}
          nodeTypes={nodeTypes}
          context={reactFlowUtils.getNode(editingSubgraphNodeId)!.type!} 
          onClose={() => setEditingSubgraphNodeId(null)}
          onSave={handleSaveSubgraph}
          onDelete={() => { handlers.handleDeleteNode(editingSubgraphNodeId); setEditingSubgraphNodeId(null); }}
        />
      )}
    </div>
  );
}

export default function AppWrapper() {
  return <ReactFlowProvider><FlowEditor /></ReactFlowProvider>;
}