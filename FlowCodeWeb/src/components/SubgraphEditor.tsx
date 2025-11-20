/**
 * @file SubgraphEditor.tsx
 * @description (V24.3 - 중복 제거 및 리팩토링)
 * [리팩토링] 'renderNodeProperties' 내의 하드코딩된 폼을 제거하고,
 * 'src/components/forms/ControlForms.tsx'의 폼 컴포넌트를 재사용합니다.
 * 이로써 UI의 일관성을 유지하고 코드 중복을 제거합니다.
 */
import React, { useCallback, useState, useRef } from 'react'; 
import ReactFlow, {
  Controls,
  Background,
  addEdge,
  useNodesState,
  useEdgesState,
  ReactFlowProvider,
  useReactFlow,
} from 'reactflow';
import type { Node, Edge, Connection, XYPosition } from 'reactflow'; 
import { NodeList } from './NodeList';
import { EditModal } from './EditModal'; 
import { useFlowLogic } from '../hooks/useFlowLogic';
// [추가] 폼 컴포넌트 import
import { IfForm, RepeatForm, FunctionDefineForm } from './forms/ControlForms';

interface SubgraphEditorProps {
  nodeToEdit: Node; 
  nodeTypes: any;     
  onSave: (subNodes: Node[], subEdges: Edge[], updatedData?: object) => void; 
  onClose: () => void;  
  onDelete: () => void;
  context: string; 
}

function SubgraphCanvas({ nodeToEdit, nodeTypes, onSave, onClose, onDelete, context }: SubgraphEditorProps) {
  const {
    nodes, edges, visualNodes, editingNode, setEditingNode, setNodes, handlers, reactFlowUtils 
  } = useFlowLogic(
    nodeToEdit.data.subgraph?.nodes || [], 
    nodeToEdit.data.subgraph?.edges || [], 
    context 
  );

  const [nestedSubgraphId, setNestedSubgraphId] = useState<string | null>(null);
  const [nodeData, setNodeData] = useState<any>(nodeToEdit.data || {});

  // [추가] 공통 변경 핸들러 (폼 컴포넌트용)
  const handleChange = (key: string, value: string) => {
    setNodeData((prev: any) => ({ ...prev, [key]: value }));
  };

  // [특수] 함수 매개변수 변경 핸들러 (동기화 포함)
  const handleParamChange = (key: string, value: string) => {
    if (key === 'params') {
      // 1. 로컬 데이터 업데이트
      setNodeData((prev: any) => ({ ...prev, params: value }));
      // 2. 서브-캔버스 내부 동기화
      setNodes((nds) => 
        nds.map((node) => {
          if (node.type === 'functionStart') {
            return { ...node, data: { ...node.data, params: value } };
          }
          return node;
        })
      );
    } else {
      handleChange(key, value);
    }
  };

  // (기존 핸들러들 - 생략 없이 유지)
  const onNodeContextMenuWrapper = useCallback((event: React.MouseEvent, node: Node) => {
    const clickedNode = handlers.onNodeContextMenu(event, node);
    if (!clickedNode) return;
    if (clickedNode.type === 'ifNode' || clickedNode.type === 'repeatNode' || clickedNode.type === 'functionDefineNode') {
      setNestedSubgraphId(clickedNode.id);
    }
  }, [handlers.onNodeContextMenu]);

  const handleSaveNestedSubgraph = (subNodes: Node[], subEdges: Edge[], updatedData?: object) => {
    if (!nestedSubgraphId) return;
    setNodes((nds) => nds.map((node) => node.id === nestedSubgraphId ? { ...node, data: { ...node.data, ...(updatedData || {}), subgraph: { nodes: subNodes, edges: subEdges } } } : node));
  };
  const handleDeleteNestedNode = (nodeId: string) => { handlers.handleDeleteNode(nodeId); setNestedSubgraphId(null); };
  const handleSaveAndClose = () => { onSave(nodes, edges, nodeData); onClose(); };
  const handleDelete = () => { if (window.confirm("이 노드와 노드 내부의 모든 내용을 삭제하시겠습니까?")) { onDelete(); onClose(); } };
  const customAddNode = (type: string, data: object) => {
    let newData = { ...data };
    if (type === 'functionStart') newData = { ...newData, params: nodeData.params || '' };
    handlers.addNode(type, newData);
  };

  // [수정 V24.3] 폼 컴포넌트 재사용
  const renderNodeProperties = () => {
    // 스타일 래퍼
    const wrapperStyle = { padding: '10px 20px', borderBottom: '1px solid #eee' };
    const bgColors: Record<string, string> = { 
      ifNode: '#fff3cd', 
      repeatNode: '#e1bee7', 
      functionDefineNode: '#d1c4e9' 
    };
    const style = { ...wrapperStyle, background: bgColors[nodeToEdit.type || ''] || '#f9f9f9' };

    if (nodeToEdit.type === 'ifNode') {
      return <div style={style}><IfForm data={nodeData} onChange={handleChange} /></div>;
    } else if (nodeToEdit.type === 'repeatNode') {
      return <div style={style}><RepeatForm data={nodeData} onChange={handleChange} /></div>;
    } else if (nodeToEdit.type === 'functionDefineNode') {
      // FunctionDefineForm은 params 변경 시 동기화가 필요하므로 커스텀 핸들러 전달
      return <div style={style}><FunctionDefineForm data={nodeData} onChange={handleParamChange} /></div>;
    }
    return null;
  };

  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      {renderNodeProperties()}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <div style={{ width: '200px', borderRight: '1px solid #ccc', background: '#f9f9f9', overflowY: 'auto' }}>
          <NodeList onAddNode={customAddNode} context={context} />
        </div>
        <div style={{ flex: 1, height: '100%' }}>
          <ReactFlow
            nodes={visualNodes} edges={edges}
            onNodesChange={handlers.onNodesChange} onEdgesChange={handlers.onEdgesChange}
            onConnect={handlers.onConnect} nodeTypes={nodeTypes}
            onNodeClick={handlers.onNodeClick} onEdgeClick={handlers.onEdgeClick} 
            onNodeContextMenu={onNodeContextMenuWrapper} fitView
          >
            <Controls /><Background />
          </ReactFlow>
        </div>
      </div>
      <div style={{ padding: '10px 20px', background: 'white', borderTop: '1px solid #ccc', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
        <button onClick={handleDelete} style={{ padding: '8px 16px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', marginRight: 'auto' }}>노드 삭제</button>
        <button onClick={onClose} style={{ padding: '8px 16px' }}>취소</button>
        <button onClick={handleSaveAndClose} style={{ padding: '8px 16px', background: '#007AFF', color: 'white', border: 'none', borderRadius: '4px' }}>저장 및 닫기</button>
      </div>
      <EditModal node={editingNode} onSave={handlers.handleSaveEditModal} onClose={() => setEditingNode(null)} onDelete={handlers.handleDeleteNode} />
      {nestedSubgraphId && (
        <SubgraphEditor
          nodeToEdit={reactFlowUtils.getNode(nestedSubgraphId)!}
          nodeTypes={nodeTypes}
          context={reactFlowUtils.getNode(nestedSubgraphId)!.type!} 
          onClose={() => setNestedSubgraphId(null)}
          onSave={handleSaveNestedSubgraph}
          onDelete={() => handleDeleteNestedNode(nestedSubgraphId)}
        />
      )}
    </div>
  );
}

export function SubgraphEditor(props: SubgraphEditorProps) {
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 2000 }}>
      <div style={{ background: 'white', padding: '0', borderRadius: '8px', width: '90%', height: '85%', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '15px 20px', borderBottom: '1px solid #eee' }}>
          <h3 style={{ margin: 0, color: 'black' }}>'{props.nodeToEdit.type}' 내부 편집</h3>
        </div>
        <ReactFlowProvider>
          <SubgraphCanvas {...props} />
        </ReactFlowProvider>
      </div>
    </div>
  );
}