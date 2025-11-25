/**
 * @file src/App.tsx
 * @version V29.0-Prop-Pass
 * @description [수정] SubgraphEditor에 functionNames(함수 목록) 전달.
 */
import React, { useState, useCallback, useMemo } from 'react'; 
import ReactFlow, { Controls, Background, ReactFlowProvider } from 'reactflow'; 
import type { Node } from 'reactflow';
import 'reactflow/dist/style.css'; 
// ... (import 생략: 기존과 동일)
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

const initialFlow = JSON.parse(localStorage.getItem('flowcode_save') || 'null');
const initialNodes = initialFlow?.nodes || [];
const initialEdges = initialFlow?.edges || [];
const nodeTypes = { input: InputNode, variableNode: VariableNode, assignNode: AssignNode, printNode: PrintNode, operationNode: OperationNode, ifNode: IfNode, whileNode: WhileNode, joinNode: JoinNode, breakNode: BreakNode, arrayCreateNode: ArrayCreateNode, arrayGetNode: ArrayGetNode, arrayModifyNode: ArrayModifyNode, functionDefineNode: FunctionDefineNode, functionCallNode: FunctionCallNode, functionStart: FunctionStartNode, functionReturnNode: FunctionReturnNode };

// (executeJavaScriptCode 생략)
const executeJavaScriptCode = async (code: string) => { return ''; }; // Placeholder

function FlowEditor() {
  const [editingSubgraphNodeId, setEditingSubgraphNodeId] = useState<string | null>(null);
  const [consoleContent, setConsoleContent] = useState<string>('// 실행 버튼을 누르세요');
  const [activeTab, setActiveTab] = useState('nodes');
  
  const { nodes, edges, visualNodes, editingNode, setErrorNodeId, setEditingNode, setNodes, handlers, reactFlowUtils } = useFlowLogic(initialNodes, initialEdges, 'main');

  const variableNames = useMemo(() => nodes.filter(n => n.type === 'variableNode').map(n => n.data.varName || 'myVar'), [nodes]);
  const functionNames = useMemo(() => nodes.filter(n => n.type === 'functionDefineNode').map(n => n.data.funcName || 'myFunc'), [nodes]);

  const handleRunCode = async () => { /* ... */ };
  const handleSaveCode = () => { /* ... */ };
  const handleNodeContextMenu = useCallback((e: React.MouseEvent, node: Node) => { if (node.type === 'functionDefineNode') { e.preventDefault(); setEditingSubgraphNodeId(node.id); } else { handlers.onNodeContextMenu(e, node); } }, [handlers]);
  const handleSaveSubgraph = (subNodes: any, subEdges: any) => { if(editingSubgraphNodeId) setNodes(nds => nds.map(n => n.id === editingSubgraphNodeId ? { ...n, data: { ...n.data, subgraph: { nodes: subNodes, edges: subEdges } } } : n)); };
  const isModalOpen = !!editingSubgraphNodeId || !!editingNode;

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1, pointerEvents: isModalOpen ? 'none' : 'all', opacity: isModalOpen ? 0.5 : 1 }}>
        <ReactFlow nodes={visualNodes} edges={edges} nodeTypes={nodeTypes} onNodesChange={handlers.onNodesChange} onEdgesChange={handlers.onEdgesChange} onConnect={handlers.onConnect} onNodeClick={handlers.onNodeClick} onEdgeClick={handlers.onEdgeClick} onNodeContextMenu={handleNodeContextMenu} defaultViewport={{ x: 0, y: 0, zoom: 1 }} fitView nodesDraggable={!isModalOpen} panOnScroll={!isModalOpen} zoomOnScroll={!isModalOpen}><Controls /><Background /></ReactFlow>
      </div>
      <BottomPanel onAddNode={handlers.addNode} onRunCode={handleRunCode} onSaveCode={handleSaveCode} consoleOutput={consoleContent} activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <EditModal node={editingNode} edges={edges} variableOptions={variableNames} functionOptions={functionNames} onSave={handlers.handleSaveEditModal} onClose={() => setEditingNode(null)} onDelete={handlers.handleDeleteNode} />
      
      {editingSubgraphNodeId && (
        <SubgraphEditor 
          nodeToEdit={reactFlowUtils.getNode(editingSubgraphNodeId)!} 
          nodeTypes={nodeTypes} 
          functionOptions={functionNames} // [추가] 전달
          onClose={() => setEditingSubgraphNodeId(null)} 
          onSave={handleSaveSubgraph} 
          onDelete={() => { handlers.handleDeleteNode(editingSubgraphNodeId); setEditingSubgraphNodeId(null); }} 
        />
      )}
    </div>
  );
}
export default function AppWrapper() { return <ReactFlowProvider><FlowEditor /></ReactFlowProvider>; }