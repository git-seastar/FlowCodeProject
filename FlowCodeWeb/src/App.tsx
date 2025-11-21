/**
 * @file src/App.tsx
 * @description (V26.0-Cyclic) 순환형 아키텍처 통합.
 * [변경] SubgraphEditor 제거, 신규 노드(While, Join, Break) 등록.
 */
import React, { useState, useRef } from 'react';
import ReactFlow, { Controls, Background, ReactFlowProvider } from 'reactflow';
import 'reactflow/dist/style.css'; 

import { BottomPanel } from './components/BottomPanel';
import { EditModal } from './components/EditModal';
import { generateJavaScriptCode } from './compiler'; 
import { useFlowLogic } from './hooks/useFlowLogic';

// --- 노드 타입 Import ---
import { InputNode } from './components/InputNode';
import { VariableNode } from './components/VariableNode';
import { AssignNode } from './components/AssignNode';
import { PrintNode } from './components/PrintNode';
import { OperationNode } from './components/OperationNode';
import { IfNode } from './components/IfNode'; 
import { WhileNode } from './components/WhileNode'; // New
import { JoinNode } from './components/JoinNode';   // New
import { BreakNode } from './components/BreakNode'; // New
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
  const [consoleContent, setConsoleContent] = useState<string>('// "실행" 버튼을 눌러주세요.');
  const [activeTab, setActiveTab] = useState('nodes');
  
  // context는 'main'으로 고정 (순환형)
  const { nodes, edges, visualNodes, editingNode, setErrorNodeId, setEditingNode, setNodes, handlers, reactFlowUtils } = useFlowLogic(initialNodes, initialEdges, 'main');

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
    } catch (error: any) { 
      setErrorNodeId(null); 
      setConsoleContent(`🚨 실행 오류:\n${error.message}`);
    }
  };

  const handleSaveCode = () => {
    try {
      localStorage.setItem('flowcode_save', JSON.stringify(reactFlowUtils.toObject()));
      setConsoleContent('💾 저장 완료.');
    } catch (e: any) { setConsoleContent(`🚨 저장 오류: ${e.message}`); }
  };

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1 }}>
        <ReactFlow
          nodes={visualNodes} edges={edges} nodeTypes={nodeTypes}
          onNodesChange={handlers.onNodesChange} onEdgesChange={handlers.onEdgesChange}
          onConnect={handlers.onConnect} onNodeClick={handlers.onNodeClick}
          onEdgeClick={handlers.onEdgeClick} onNodeContextMenu={handlers.onNodeContextMenu}
          defaultViewport={{ x: 0, y: 0, zoom: 1 }} fitView
        >
          <Controls /><Background />
        </ReactFlow>
      </div>
      <BottomPanel 
        onAddNode={handlers.addNode} 
        onRunCode={handleRunCode} 
        onSaveCode={handleSaveCode} 
        consoleOutput={consoleContent} 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />
      <EditModal node={editingNode} onSave={handlers.handleSaveEditModal} onClose={() => setEditingNode(null)} onDelete={handlers.handleDeleteNode} />
    </div>
  );
}

export default function AppWrapper() {
  return <ReactFlowProvider><FlowEditor /></ReactFlowProvider>;
}