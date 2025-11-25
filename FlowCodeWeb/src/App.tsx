import React, { useState, useCallback, useMemo } from 'react'; 

import ReactFlow, { Controls, Background, ReactFlowProvider } from 'reactflow'; 
import type { Node, Edge } from 'reactflow'; 
import 'reactflow/dist/style.css'; 

import { BottomPanel } from './components/BottomPanel';
import { EditModal } from './components/EditModal';
import { SubgraphEditor } from './components/SubgraphEditor';
import { generateJavaScriptCode } from './compiler'; 
import { useFlowLogic } from './hooks/useFlowLogic';

// 노드 컴포넌트들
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

const nodeTypes = {
  input: InputNode, variableNode: VariableNode, assignNode: AssignNode, printNode: PrintNode, operationNode: OperationNode,
  ifNode: IfNode, whileNode: WhileNode, joinNode: JoinNode, breakNode: BreakNode,
  arrayCreateNode: ArrayCreateNode, arrayGetNode: ArrayGetNode, arrayModifyNode: ArrayModifyNode,
  functionDefineNode: FunctionDefineNode, functionCallNode: FunctionCallNode, 
  functionStart: FunctionStartNode, functionReturnNode: FunctionReturnNode
};

const executeJavaScriptCode = async (code: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    try {
      const __output: any[] = [];
      const func = new Function('__output', code);
      func(__output); 
      const outputString = __output.map(item => {
        if (typeof item === 'object' && item !== null) return JSON.stringify(item);
        return String(item);
      }).join('\n');
      resolve(outputString);
    } catch (err: any) { reject(err); }
  });
};

function FlowEditor() {
  const [editingSubgraphNodeId, setEditingSubgraphNodeId] = useState<string | null>(null);
  const [consoleContent, setConsoleContent] = useState<string>('// 실행 버튼을 누르세요');
  const [activeTab, setActiveTab] = useState('nodes');
  
  const { nodes, edges, visualNodes, editingNode, setErrorNodeId, setEditingNode, setNodes, handlers, reactFlowUtils } = useFlowLogic(initialNodes, initialEdges, 'main');

  // 변수 목록 추출 (자동완성용)
  const variableNames = useMemo(() => {
    return nodes.filter(n => n.type === 'variableNode').map(n => n.data.varName || 'myVar');
  }, [nodes]);

  const handleRunCode = async () => { 
    setActiveTab('output');
    setConsoleContent('컴파일 중...');
    try {
      setErrorNodeId(null); 
      const jsCode = generateJavaScriptCode(nodes, edges); 
      if (jsCode.trim().startsWith('//')) { setConsoleContent(`🚨 컴파일 오류:\n${jsCode}`); return; }
      setConsoleContent('실행 중...');
      const result = await executeJavaScriptCode(jsCode);
      setConsoleContent(`✅ 실행 결과:\n${result}`);
    } catch (error: any) { setErrorNodeId(null); setConsoleContent(`🚨 실행 오류:\n${error.message}`); }
  };

  const handleSaveCode = () => {
    try {
      localStorage.setItem('flowcode_save', JSON.stringify(reactFlowUtils.toObject()));
      setConsoleContent('💾 저장 완료.');
    } catch (e: any) { setConsoleContent(`🚨 저장 오류: ${e.message}`); }
  };

  // 함수 정의 더블클릭 -> 서브그래프 진입
  const onNodeDoubleClick = useCallback((e: React.MouseEvent, node: Node) => {
    if (node.type === 'functionDefineNode') setEditingSubgraphNodeId(node.id);
  }, []);

  const handleSaveSubgraph = (subNodes: Node[], subEdges: Edge[]) => {
    if (!editingSubgraphNodeId) return;
    setNodes(nds => nds.map(n => n.id === editingSubgraphNodeId ? { ...n, data: { ...n.data, subgraph: { nodes: subNodes, edges: subEdges } } } : n));
  };

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1 }}>
        <ReactFlow 
          nodes={visualNodes} edges={edges} nodeTypes={nodeTypes} 
          onNodesChange={handlers.onNodesChange} onEdgesChange={handlers.onEdgesChange} 
          onConnect={handlers.onConnect} onNodeClick={handlers.onNodeClick} 
          onEdgeClick={handlers.onEdgeClick} onNodeContextMenu={handlers.onNodeContextMenu} 
          onNodeDoubleClick={onNodeDoubleClick} fitView
        >
          <Controls /><Background />
        </ReactFlow>
      </div>
      <BottomPanel onAddNode={handlers.addNode} onRunCode={handleRunCode} onSaveCode={handleSaveCode} consoleOutput={consoleContent} activeTab={activeTab} setActiveTab={setActiveTab} />
      
      {/* edges, variableNames 전달 필수 */}
      <EditModal 
        node={editingNode} edges={edges} variableOptions={variableNames} 
        onSave={handlers.handleSaveEditModal} onClose={() => setEditingNode(null)} onDelete={handlers.handleDeleteNode} 
      />
      
      {editingSubgraphNodeId && (
        <SubgraphEditor 
          nodeToEdit={reactFlowUtils.getNode(editingSubgraphNodeId)!} 
          nodeTypes={nodeTypes} 
          onClose={() => setEditingSubgraphNodeId(null)} 
          onSave={handleSaveSubgraph} 
          onDelete={() => { handlers.handleDeleteNode(editingSubgraphNodeId); setEditingSubgraphNodeId(null); }} 
        />
      )}
    </div>
  );
}
export default function AppWrapper() { return <ReactFlowProvider><FlowEditor /></ReactFlowProvider>; }