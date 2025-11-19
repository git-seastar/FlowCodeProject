/**
 * @file SubgraphEditor.tsx
 * @description (V21.4 - 함수 매개변수 동기화 복구)
 * [버그 수정] V19.6 레이아웃 수정 중 누락된 V21.1의 함수 매개변수 동기화 로직을 복구합니다.
 * - 'handleParamChange': 매개변수 입력 시 내부 'functionStart' 노드 업데이트
 * - 'customAddNode': 노드 추가 시 현재 매개변수 자동 주입
 */
import React, { useCallback, useMemo, useState, useRef } from 'react'; 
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

interface SubgraphEditorProps {
  nodeToEdit: Node; 
  nodeTypes: any;     
  onSave: (subNodes: Node[], subEdges: Edge[], updatedData?: object) => void; 
  onClose: () => void;  
  onDelete: () => void;
  context: string; 
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px',
  boxSizing: 'border-box',
  borderRadius: '4px',
  border: '1px solid #ccc',
  fontSize: '14px',
  fontFamily: 'monospace',
  marginBottom: '10px',
};

function SubgraphCanvas({ nodeToEdit, nodeTypes, onSave, onClose, onDelete, context }: SubgraphEditorProps) {
  const {
    nodes,
    edges,
    visualNodes, 
    editingNode, 
    setEditingNode,
    setNodes, 
    handlers, 
    reactFlowUtils, 
  } = useFlowLogic(
    nodeToEdit.data.subgraph?.nodes || [], 
    nodeToEdit.data.subgraph?.edges || [], 
    context 
  );

  const [nestedSubgraphId, setNestedSubgraphId] = useState<string | null>(null);
  const [nodeData, setNodeData] = useState<any>(nodeToEdit.data || {});

  const onNodeContextMenuWrapper = useCallback(
    (event: React.MouseEvent, node: Node) => {
      const clickedNode = handlers.onNodeContextMenu(event, node);
      if (!clickedNode) return;

      if (clickedNode.type === 'ifNode' || clickedNode.type === 'repeatNode' || clickedNode.type === 'functionDefineNode') {
        setNestedSubgraphId(clickedNode.id);
      }
    },
    [handlers.onNodeContextMenu]
  );

  const handleSaveNestedSubgraph = (subNodes: Node[], subEdges: Edge[], updatedData?: object) => {
    if (!nestedSubgraphId) return;

    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nestedSubgraphId) {
          return {
            ...node,
            data: {
              ...node.data,
              ...(updatedData || {}), 
              subgraph: {
                nodes: subNodes,
                edges: subEdges,
              },
            },
          };
        }
        return node;
      })
    );
  };

  const handleDeleteNestedNode = (nodeId: string) => {
    handlers.handleDeleteNode(nodeId);
    setNestedSubgraphId(null);
  };

  const handleSaveAndClose = () => {
    onSave(nodes, edges, nodeData);
    onClose();
  };
  
  const handleDelete = () => {
    if (window.confirm("이 노드와 노드 내부의 모든 내용을 삭제하시겠습니까?")) {
      onDelete(); 
      onClose();  
    }
  };

  // [복구 V21.4] 매개변수 변경 핸들러
  const handleParamChange = (newParams: string) => {
    // 1. 상단 입력창 상태 업데이트
    setNodeData({ ...nodeData, params: newParams });

    // 2. 캔버스 내부의 'functionStart' 노드 동기화
    setNodes((nds) => 
      nds.map((node) => {
        if (node.type === 'functionStart') {
          return {
            ...node,
            data: {
              ...node.data,
              params: newParams, // 새 매개변수 주입
            }
          };
        }
        return node;
      })
    );
  };

  // [복구 V21.4] 커스텀 addNode (자동 데이터 주입)
  const customAddNode = (type: string, data: object) => {
    let newData = { ...data };
    
    // 함수 시작 노드 추가 시 현재 매개변수 자동 적용
    if (type === 'functionStart') {
      newData = { ...newData, params: nodeData.params || '' };
    }
    
    handlers.addNode(type, newData);
  };

  const renderNodeProperties = () => {
    if (nodeToEdit.type === 'ifNode') {
      return (
        <div style={{ padding: '10px 20px', background: '#fff3cd', borderBottom: '1px solid #ffe69c' }}>
          <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>조건식 (Condition):</label>
          <input value={nodeData.condition || ''} onChange={(e) => setNodeData({ ...nodeData, condition: e.target.value })} style={inputStyle} placeholder="예: input_1 > 10" />
        </div>
      );
    } else if (nodeToEdit.type === 'repeatNode') {
      return (
        <div style={{ padding: '10px 20px', background: '#e1bee7', borderBottom: '1px solid #d1c4e9' }}>
          <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>반복 횟수 (Iterations):</label>
          <input value={nodeData.iterations || ''} onChange={(e) => setNodeData({ ...nodeData, iterations: e.target.value })} style={inputStyle} placeholder="예: 10" />
        </div>
      );
    } else if (nodeToEdit.type === 'functionDefineNode') {
      return (
        <div style={{ padding: '10px 20px', background: '#d1c4e9', borderBottom: '1px solid #b39ddb' }}>
          <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>함수 이름 (Function Name):</label>
          <input value={nodeData.funcName || ''} onChange={(e) => setNodeData({ ...nodeData, funcName: e.target.value })} style={inputStyle} placeholder="예: myFunc" />
          
          <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>매개변수 (Parameters):</label>
          <input 
            value={nodeData.params || ''} 
            // [수정] handleParamChange 사용
            onChange={(e) => handleParamChange(e.target.value)} 
            style={inputStyle} 
            placeholder="예: a, b (콤마로 구분)" 
          />
          <p style={{ fontSize: '12px', color: '#666', marginTop: '-5px' }}>
            * 매개변수를 수정하면 내부 '함수 시작' 노드에 핸들이 자동 생성됩니다.
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      {renderNodeProperties()}

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <div style={{ width: '200px', borderRight: '1px solid #ccc', background: '#f9f9f9', overflowY: 'auto' }}>
          {/* [수정] customAddNode 사용 */}
          <NodeList onAddNode={customAddNode} context={context} />
        </div>

        <div style={{ flex: 1, height: '100%' }}>
          <ReactFlow
            nodes={visualNodes}
            edges={edges}
            onNodesChange={handlers.onNodesChange}
            onEdgesChange={handlers.onEdgesChange}
            onConnect={handlers.onConnect}
            nodeTypes={nodeTypes}
            onNodeClick={handlers.onNodeClick}
            onEdgeClick={handlers.onEdgeClick} 
            onNodeContextMenu={onNodeContextMenuWrapper} 
            fitView
          >
            <Controls />
            <Background />
          </ReactFlow>
        </div>
      </div>
      
      <div style={{ padding: '10px 20px', background: 'white', borderTop: '1px solid #ccc', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
        <button onClick={handleDelete} style={{ padding: '8px 16px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', marginRight: 'auto' }}>노드 삭제</button>
        <button onClick={onClose} style={{ padding: '8px 16px' }}>취소</button>
        <button onClick={handleSaveAndClose} style={{ padding: '8px 16px', background: '#007AFF', color: 'white', border: 'none', borderRadius: '4px' }}>저장 및 닫기</button>
      </div>

      <EditModal
        node={editingNode}
        onSave={handlers.handleSaveEditModal}
        onClose={() => setEditingNode(null)}
        onDelete={handlers.handleDeleteNode}
      />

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