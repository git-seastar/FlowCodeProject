/**
 * @file App.tsx
 * @description (V22.0 - 함수 반환 지원)
 * [추가] 'FunctionReturnNode'를 import하고 'nodeTypes'에 등록합니다.
 */

import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import ReactFlow, { Controls, Background, ReactFlowProvider } from 'reactflow';
import type { Node, Edge } from 'reactflow';
import 'reactflow/dist/style.css'; 

import { BottomPanel } from './components/BottomPanel';
import { VariableNode } from './components/VariableNode';
import { PrintNode } from './components/PrintNode';
import { OperationNode } from './components/OperationNode';
import { InputNode } from './components/InputNode';
import { EditModal } from './components/EditModal';
import { IfNode } from './components/IfNode'; 
import { RepeatNode } from './components/RepeatNode';
import { AssignNode } from './components/AssignNode';
import { ArrayPushNode } from './components/ArrayPushNode';
import { ArraySetNode } from './components/ArraySetNode';
import { ArrayCreateNode } from './components/ArrayCreateNode';
import { SubgraphEditor } from './components/SubgraphEditor';
import { BodyInputNode } from './components/BodyInputNode';
import { TrueInputNode } from './components/TrueInputNode';
import { FalseInputNode } from './components/FalseInputNode';
import { FunctionDefineNode } from './components/FunctionDefineNode';
import { FunctionCallNode } from './components/FunctionCallNode';
import { FunctionStartNode } from './components/FunctionStartNode';
// [추가 V22.0] 함수 반환 노드 import
import { FunctionReturnNode } from './components/FunctionReturnNode';

import { generateJavaScriptCode } from './compiler'; 
import { useFlowLogic } from './hooks/useFlowLogic';

const initialFlow = JSON.parse(localStorage.getItem('flowcode_save') || 'null');
const initialNodes = initialFlow?.nodes || [];
const initialEdges = initialFlow?.edges || [];
const initialViewport: Viewport = initialFlow?.viewport || { x: 0, y: 0, zoom: 1 };

const nodeTypes = {
  input: InputNode,
  variableNode: VariableNode,
  assignNode: AssignNode,
  printNode: PrintNode,
  operationNode: OperationNode, 
  ifNode: IfNode,
  repeatNode: RepeatNode,
  arrayPushNode: ArrayPushNode,
  arraySetNode: ArraySetNode,
  arrayCreateNode: ArrayCreateNode,
  bodyInput: BodyInputNode,
  trueInput: TrueInputNode,
  falseInput: FalseInputNode,
  functionDefineNode: FunctionDefineNode,
  functionCallNode: FunctionCallNode,
  functionStart: FunctionStartNode,
  // [추가 V22.0] 함수 반환 노드 등록
  functionReturnNode: FunctionReturnNode,
};

// (이하 코드는 V21.0과 동일 - 생략)
const parseErrorMessage = (message: string) => { 
  let clean = message;
  const nM = message.match(/\[NODE_ID:(.*?)\]/);
  if (nM) clean = clean.replace(nM[0], '');
  const cM = message.match(/\[(E\d+)\]/);
  if (cM) clean = clean.replace(cM[0], '');
  return { nodeId: nM ? nM[1] : null, cleanMessage: clean.trim() };
};
const getFriendlyErrorMessage = (code: string | null, cleanMessage: string) => cleanMessage;
const executeJavaScriptCode = (code: string) => Promise.resolve(''); 

function FlowEditor() {
  const [editingSubgraphNodeId, setEditingSubgraphNodeId] = useState<string | null>(null);
  const [consoleContent, setConsoleContent] = useState<string>('// "실행" 버튼을 눌러주세요.');
  const debounceTimerRef = useRef<number | null>(null);

  const { nodes, edges, visualNodes, editingNode, setErrorNodeId, setEditingNode, setNodes, handlers, reactFlowUtils } = useFlowLogic(initialNodes, initialEdges, 'main');

  const handleRunCode = async () => { 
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
      <BottomPanel onAddNode={handlers.addNode} onRunCode={handleRunCode} onSaveCode={handleSaveCode} consoleOutput={consoleContent} />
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