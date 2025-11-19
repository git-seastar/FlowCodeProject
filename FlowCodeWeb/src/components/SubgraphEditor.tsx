/**
 * @file SubgraphEditor.tsx
 * @description (V19.6 - 레이아웃 버그 수정)
 * [버그 수정] V19.5에서 하단 '저장 및 닫기' 버튼이 화면 밖으로 밀려나는 문제를 수정합니다.
 * 'SubgraphCanvas'의 높이를 '100%'에서 'flex: 1'로 변경하여,
 * 헤더를 제외한 남은 공간만 차지하도록 레이아웃을 조정합니다.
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

// 부모(App.tsx)로부터 받아올 Props 정의
interface SubgraphEditorProps {
  nodeToEdit: Node; 
  nodeTypes: any;     
  onSave: (subNodes: Node[], subEdges: Edge[], updatedData?: object) => void; 
  onClose: () => void;  
  onDelete: () => void;
  context: string; 
}

// 입력 필드 스타일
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

/**
 * SubgraphEditor의 실제 캔버스 로직을 처리하는 내부 컴포넌트
 */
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

  // 현재 편집 중인 노드의 데이터(속성) 상태
  const [nodeData, setNodeData] = useState<any>(nodeToEdit.data || {});

  const onNodeContextMenuWrapper = useCallback(
    (event: React.MouseEvent, node: Node) => {
      const clickedNode = handlers.onNodeContextMenu(event, node);
      if (!clickedNode) return;

      if (clickedNode.type === 'ifNode' || clickedNode.type === 'repeatNode') {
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

  // 3. 저장 / 닫기 / 삭제 핸들러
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

  // 노드 타입에 따른 속성 입력 폼 렌더링
  const renderNodeProperties = () => {
    if (nodeToEdit.type === 'ifNode') {
      return (
        <div style={{ padding: '10px 20px', background: '#fff3cd', borderBottom: '1px solid #ffe69c' }}>
          <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>
            조건식 (Condition):
          </label>
          <input
            value={nodeData.condition || ''}
            onChange={(e) => setNodeData({ ...nodeData, condition: e.target.value })}
            style={inputStyle}
            placeholder="예: input_1 > 10"
          />
        </div>
      );
    } else if (nodeToEdit.type === 'repeatNode') {
      return (
        <div style={{ padding: '10px 20px', background: '#e1bee7', borderBottom: '1px solid #d1c4e9' }}>
          <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>
            반복 횟수 (Iterations):
          </label>
          <input
            value={nodeData.iterations || ''}
            onChange={(e) => setNodeData({ ...nodeData, iterations: e.target.value })}
            style={inputStyle}
            placeholder="예: 10 (데이터 연결 시 무시됨)"
          />
        </div>
      );
    }
    return null;
  };

  return (
    // [수정 V19.6] height: 100% -> flex: 1, minHeight: 0 으로 변경
    // 부모(Flex Column)의 남은 공간만 차지하도록 하여 하단 버튼이 밀려나는 것을 방지
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      
      {renderNodeProperties()}

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <div style={{ width: '200px', borderRight: '1px solid #ccc', background: '#f9f9f9', overflowY: 'auto' }}>
          <NodeList onAddNode={handlers.addNode} context={context} />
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
      
      <div style={{ 
        padding: '10px 20px', background: 'white', borderTop: '1px solid #ccc',
        display: 'flex', justifyContent: 'flex-end', gap: '10px'
      }}>
        <button onClick={handleDelete} style={{ padding: '8px 16px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', marginRight: 'auto' }}>
          노드 삭제
        </button>
        <button onClick={onClose} style={{ padding: '8px 16px' }}>취소</button>
        <button onClick={handleSaveAndClose} style={{ padding: '8px 16px', background: '#007AFF', color: 'white', border: 'none', borderRadius: '4px' }}>
          저장 및 닫기
        </button>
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
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 2000,
    }}>
      <div style={{
        background: 'white', padding: '0', borderRadius: '8px', 
        width: '90%', height: '85%',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        display: 'flex', flexDirection: 'column',
        overflow: 'hidden' 
      }}>
        <div style={{ padding: '15px 20px', borderBottom: '1px solid #eee' }}>
          <h3 style={{ margin: 0, color: 'black' }}>
            '{props.nodeToEdit.type}' 내부 편집
          </h3>
        </div>
        <ReactFlowProvider>
          <SubgraphCanvas {...props} />
        </ReactFlowProvider>
      </div>
    </div>
  );
}