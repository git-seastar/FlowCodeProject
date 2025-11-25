/**
 * @file src/components/SubgraphEditor.tsx
 * @version V29.0-Fix-Dropdown
 * @description [Fix] 함수 내부 드롭다운 활성화.
 * - 지역 변수 및 파라미터를 추출하여 EditModal에 전달.
 * - 전역 함수 목록(functionOptions)도 전달받아 호출 가능하게 함.
 */
import React, { useState, useMemo, useEffect } from 'react'; 
import ReactFlow, { Controls, Background, ReactFlowProvider } from 'reactflow';
import type { Node, Edge } from 'reactflow'; 
import { NodeList } from './NodeList';
import { EditModal } from './EditModal'; 
import { useFlowLogic } from '../hooks/useFlowLogic';
import { FunctionDefineForm } from './forms/ControlForms';

export interface SubgraphEditorProps {
  nodeToEdit: Node; 
  nodeTypes: any;     
  functionOptions: string[]; // [신규] 전역 함수 목록 받기
  onSave: (subNodes: Node[], subEdges: Edge[], updatedData?: object) => void; 
  onClose: () => void;  
  onDelete: () => void;
}

function SubgraphCanvas({ nodeToEdit, nodeTypes, functionOptions, onSave, onClose, onDelete }: SubgraphEditorProps) {
  const { nodes, edges, visualNodes, editingNode, setEditingNode, setNodes, handlers, reactFlowUtils } = useFlowLogic(
    nodeToEdit.data.subgraph?.nodes || [], 
    nodeToEdit.data.subgraph?.edges || [], 
    'functionDefineNode'
  );

  const [nodeData, setNodeData] = useState<any>(nodeToEdit.data || {});

  // [핵심] 드롭다운 목록 생성 (파라미터 + 지역 변수)
  const localOptions = useMemo(() => {
    const vars = nodes
      .filter(n => n.type === 'variableNode')
      .map(n => n.data.varName || 'localVal');
    
    // 함수 시작 노드에서 파라미터 추출
    const startNode = nodes.find(n => n.type === 'functionStart');
    if (startNode && startNode.data.params) {
      const params = (startNode.data.params as string).split(',').map(p => p.trim()).filter(p => p);
      vars.push(...params);
    }
    return Array.from(new Set(vars)); // 중복 제거
  }, [nodes]);

  const handleParamChange = (key: string, value: string) => {
    setNodeData((prev: any) => ({ ...prev, [key]: value }));
    setNodes((nds) => nds.map((n) => 
      n.type === 'functionStart' ? { ...n, data: { ...n.data, params: value } } : n
    ));
  };

  const handleSaveAndClose = () => { onSave(nodes, edges, nodeData); onClose(); };
  
  const customAddNode = (type: string, data: object) => {
    let newData = { ...data };
    if (type === 'functionStart') newData = { ...newData, params: nodeData.params || '' };
    handlers.addNode(type, newData);
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      <div style={{ padding: '15px 20px', background: '#d1c4e9', borderBottom: '1px solid #ccc', flexShrink: 0 }}>
        <FunctionDefineForm data={nodeData} onChange={handleParamChange} />
      </div>
      
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', minHeight: 0 }}>
        <div style={{ width: '200px', borderRight: '1px solid #ccc', background: '#f9f9f9', overflowY: 'auto', height: '100%' }}>
          <NodeList onAddNode={customAddNode} context="functionDefineNode" />
        </div>
        <div style={{ flex: 1, height: '100%', position: 'relative' }}>
          <ReactFlow
            nodes={visualNodes} edges={edges}
            onNodesChange={handlers.onNodesChange} onEdgesChange={handlers.onEdgesChange}
            onConnect={handlers.onConnect} onNodeClick={handlers.onNodeClick}
            onEdgeClick={handlers.onEdgeClick} onNodeContextMenu={handlers.onNodeContextMenu}
            nodeTypes={nodeTypes} fitView panOnScroll={true} 
          >
            <Controls /><Background />
          </ReactFlow>
        </div>
      </div>
      
      <div style={{ padding: '10px 20px', background: 'white', borderTop: '1px solid #ccc', display: 'flex', justifyContent: 'flex-end', gap: '10px', flexShrink: 0 }}>
        <button onClick={() => { if(window.confirm('삭제?')) onDelete(); }} style={{ marginRight: 'auto' }}>삭제</button>
        <button onClick={onClose}>취소</button>
        <button onClick={handleSaveAndClose}>저장</button>
      </div>
      
      {/* [핵심] variableOptions와 functionOptions 전달 */}
      <EditModal 
        node={editingNode} 
        edges={edges} 
        variableOptions={localOptions} 
        functionOptions={functionOptions}
        onSave={handlers.handleSaveEditModal} 
        onClose={() => setEditingNode(null)} 
        onDelete={handlers.handleDeleteNode} 
      />
    </div>
  );
}

export function SubgraphEditor(props: SubgraphEditorProps) {
  useEffect(() => {
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = original; };
  }, []);

  return (
    <div 
      style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 2000, overscrollBehavior: 'contain' }}
      onWheel={(e) => e.stopPropagation()}
    >
      <button onClick={props.onClose} style={{ position: 'absolute', top: 20, right: 20, zIndex: 2001 }}>✕</button>
      <div style={{ background: 'white', width: '95%', height: '90%', borderRadius: '8px', display: 'flex', flexDirection: 'column', overflow: 'hidden', overscrollBehavior: 'contain' }}>
        <div style={{ padding: '10px 20px', borderBottom: '1px solid #eee', flexShrink: 0 }}><h3 style={{ margin: 0 }}>함수 내부</h3></div>
        <ReactFlowProvider><SubgraphCanvas {...props} /></ReactFlowProvider>
      </div>
    </div>
  );
}