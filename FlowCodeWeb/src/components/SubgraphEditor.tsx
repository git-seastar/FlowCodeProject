/**
 * @file src/components/SubgraphEditor.tsx
 * @version V27.6-Compatibility-Fix
 * @description [복구] 예전 UI 스타일을 유지하면서 최신 시스템과 호환되도록 수정.
 * - App.tsx에서 넘겨주는 nodeTypes를 받아서 처리.
 * - import type 문법 오류 수정.
 */
import React, { useState } from 'react'; 
import ReactFlow, { Controls, Background, ReactFlowProvider } from 'reactflow';
// [중요] 타입 import 분리 (오류 방지)
import type { Node, Edge } from 'reactflow'; 

import { NodeList } from './NodeList';
import { EditModal } from './EditModal'; 
import { useFlowLogic } from '../hooks/useFlowLogic';
import { FunctionDefineForm } from './forms/ControlForms';

export interface SubgraphEditorProps {
  nodeToEdit: Node; 
  nodeTypes: any; // App.tsx에서 받아오는 필수 prop
  onSave: (subNodes: Node[], subEdges: Edge[], updatedData?: object) => void; 
  onClose: () => void;  
  onDelete: () => void;
}

function SubgraphCanvas({ nodeToEdit, nodeTypes, onSave, onClose, onDelete }: SubgraphEditorProps) {
  // 함수 내부 캔버스 로직
  const { nodes, edges, visualNodes, editingNode, setEditingNode, setNodes, handlers, reactFlowUtils } = useFlowLogic(
    nodeToEdit.data.subgraph?.nodes || [], 
    nodeToEdit.data.subgraph?.edges || [], 
    'functionDefineNode'
  );

  const [nodeData, setNodeData] = useState<any>(nodeToEdit.data || {});

  // 파라미터 변경 시 내부 FunctionStart 노드와 동기화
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
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      {/* [UI] 상단: 함수 정의 폼 (예전 스타일 유지) */}
      <div style={{ padding: '15px 20px', background: '#d1c4e9', borderBottom: '1px solid #ccc' }}>
        <FunctionDefineForm data={nodeData} onChange={handleParamChange} />
      </div>
      
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* [UI] 좌측: 노드 목록 */}
        <div style={{ width: '200px', borderRight: '1px solid #ccc', background: '#f9f9f9', overflowY: 'auto' }}>
          <NodeList onAddNode={customAddNode} context="functionDefineNode" />
        </div>
        
        {/* [UI] 우측: 캔버스 */}
        <div style={{ flex: 1, height: '100%' }}>
          <ReactFlow
            nodes={visualNodes} edges={edges}
            onNodesChange={handlers.onNodesChange} onEdgesChange={handlers.onEdgesChange}
            onConnect={handlers.onConnect} onNodeClick={handlers.onNodeClick}
            onEdgeClick={handlers.onEdgeClick} onNodeContextMenu={handlers.onNodeContextMenu}
            nodeTypes={nodeTypes} // [핵심] 부모에게 받은 nodeTypes 사용
            fitView
          >
            <Controls /><Background />
          </ReactFlow>
        </div>
      </div>
      
      {/* [UI] 하단: 버튼 */}
      <div style={{ padding: '10px 20px', background: 'white', borderTop: '1px solid #ccc', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
        <button onClick={() => { if(window.confirm('삭제하시겠습니까?')) onDelete(); }} style={{ padding: '8px 16px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', marginRight: 'auto', cursor: 'pointer' }}>함수 삭제</button>
        <button onClick={onClose} style={{ padding: '8px 16px', cursor: 'pointer' }}>취소</button>
        <button onClick={handleSaveAndClose} style={{ padding: '8px 16px', background: '#007AFF', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>저장 및 닫기</button>
      </div>
      
      {/* 내부 모달 (안전장치 포함) */}
      <EditModal 
        node={editingNode} 
        edges={edges} 
        variableOptions={[]} // 내부라 변수 추천 없음
        onSave={handlers.handleSaveEditModal} 
        onClose={() => setEditingNode(null)} 
        onDelete={handlers.handleDeleteNode} 
      />
    </div>
  );
}

export function SubgraphEditor(props: SubgraphEditorProps) {
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 2000 }}>
      {/* 우측 상단 닫기 버튼 */}
      <button onClick={props.onClose} style={{ position: 'absolute', top: '20px', right: '20px', background: 'white', border: 'none', borderRadius: '50%', width: '40px', height: '40px', fontSize: '20px', cursor: 'pointer', zIndex: 2001 }}>✕</button>
      
      <div style={{ background: 'white', width: '95%', height: '90%', borderRadius: '8px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '10px 20px', borderBottom: '1px solid #eee' }}>
          <h3 style={{ margin: 0, color: 'black' }}>함수 내부 로직 편집</h3>
        </div>
        <ReactFlowProvider>
          <SubgraphCanvas {...props} />
        </ReactFlowProvider>
      </div>
    </div>
  );
}