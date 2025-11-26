/**
 * @file src/components/SubgraphEditor.tsx
 * @version V31.0-Mobile-Layout
 * @description [UX 개선] 모바일 환경을 고려하여 레이아웃을 상하 분할로 변경.
 * - Canvas: 화면 중앙 전체 너비 사용.
 * - NodeList: 화면 하단에 고정 높이로 배치 (Bottom Sheet 스타일).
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
  functionOptions?: string[]; 
  onSave: (subNodes: Node[], subEdges: Edge[], updatedData?: object) => void; 
  onClose: () => void;  
  onDelete: () => void;
}

function SubgraphCanvas({ nodeToEdit, nodeTypes, functionOptions, onSave, onClose, onDelete }: SubgraphEditorProps) {
  const { 
    nodes, edges, visualNodes, editingNode, setEditingNode, setNodes, handlers, reactFlowUtils 
  } = useFlowLogic(
    nodeToEdit.data.subgraph?.nodes || [], 
    nodeToEdit.data.subgraph?.edges || [], 
    'functionDefineNode'
  );

  const [nodeData, setNodeData] = useState<any>(nodeToEdit.data || {});

  const localVariableNames = useMemo(() => {
    const vars = nodes
      .filter(n => n.type === 'variableNode')
      .map(n => n.data.varName || 'localVal');
    const startNode = nodes.find(n => n.type === 'functionStart');
    if (startNode && startNode.data.params) {
      const params = (startNode.data.params as string).split(',').map(p => p.trim()).filter(p => p);
      vars.push(...params);
    }
    return Array.from(new Set(vars));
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
      
      {/* 1. 상단: 함수 속성 폼 */}
      <div style={{ padding: '15px 20px', background: '#d1c4e9', borderBottom: '1px solid #ccc', flexShrink: 0 }}>
        <FunctionDefineForm data={nodeData} onChange={handleParamChange} />
      </div>
      
      {/* 2. 중단: 캔버스 (가변 높이, 가로 전체 사용) */}
      <div style={{ flex: 1, position: 'relative', minHeight: 0 }}>
        <ReactFlow
          nodes={visualNodes} edges={edges}
          onNodesChange={handlers.onNodesChange} onEdgesChange={handlers.onEdgesChange}
          onConnect={handlers.onConnect} onNodeClick={handlers.onNodeClick}
          onEdgeClick={handlers.onEdgeClick} onNodeContextMenu={handlers.onNodeContextMenu}
          nodeTypes={nodeTypes}
          fitView
          panOnScroll={true} 
          nodesDraggable={true}
          panOnDrag={true} 
        >
          <Controls showInteractive={false} /> 
          <Background />
        </ReactFlow>
      </div>
      
      {/* 3. 하단: 버튼 그룹 */}
      <div style={{ 
        padding: '10px 20px', background: 'white', 
        borderTop: '1px solid #ccc', borderBottom: '1px solid #eee',
        display: 'flex', justifyContent: 'flex-end', gap: '10px', flexShrink: 0 
      }}>
        <button onClick={() => { if(window.confirm('삭제?')) onDelete(); }} style={{ marginRight: 'auto', padding: '8px 16px', background: '#dc3545', color: 'white', border: 'none', borderRadius: 4 }}>삭제</button>
        <button onClick={onClose} style={{ padding: '8px 16px', border: '1px solid #ccc', background: 'white', borderRadius: 4 }}>취소</button>
        <button onClick={handleSaveAndClose} style={{ padding: '8px 16px', background: '#007AFF', color: 'white', border: 'none', borderRadius: 4 }}>저장</button>
      </div>

      {/* 4. 최하단: 노드 추가 메뉴 (고정 높이) */}
      <div style={{ 
        height: '180px', // 모바일에서 적당한 높이
        overflowY: 'auto', 
        background: '#f9f9f9',
        flexShrink: 0,
        paddingBottom: '20px' 
      }}>
        <div style={{ padding: '10px', fontSize: '12px', fontWeight: 'bold', color: '#666', borderBottom: '1px solid #eee' }}>
          노드 추가
        </div>
        <NodeList onAddNode={customAddNode} context="functionDefineNode" />
      </div>
      
      <EditModal 
        node={editingNode} edges={edges} 
        variableOptions={localVariableNames} functionOptions={functionOptions}
        onSave={handlers.handleSaveEditModal} onClose={() => setEditingNode(null)} onDelete={handlers.handleDeleteNode} 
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
      style={{ 
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
        backgroundColor: 'rgba(0, 0, 0, 0.7)', 
        display: 'flex', justifyContent: 'center', alignItems: 'center', 
        zIndex: 2000, overscrollBehavior: 'contain' 
      }}
      onWheel={(e) => e.stopPropagation()} 
    >
      <button onClick={props.onClose} style={{ position: 'absolute', top: '10px', right: '10px', background: 'white', border: 'none', borderRadius: '50%', width: '30px', height: '30px', fontSize: '16px', cursor: 'pointer', zIndex: 2001, boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>✕</button>
      
      <div style={{ 
        background: 'white', width: '95%', height: '95%', borderRadius: '8px', 
        display: 'flex', flexDirection: 'column', overflow: 'hidden', 
        boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
        overscrollBehavior: 'contain'
      }}>
        <div style={{ padding: '10px 15px', borderBottom: '1px solid #eee', flexShrink: 0 }}>
          <h3 style={{ margin: 0, fontSize: '16px', color: '#333' }}>함수 내부 편집</h3>
        </div>
        <ReactFlowProvider>
          <SubgraphCanvas {...props} />
        </ReactFlowProvider>
      </div>
    </div>
  );
}