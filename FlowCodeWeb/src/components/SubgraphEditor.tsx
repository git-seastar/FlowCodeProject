/**
 * @file SubgraphEditor.tsx
 * @description (V18.0-Step8 - 서브-캔버스)
 * [수정] 'context' prop (예: "repeatNode")을 부모(App.tsx)로부터 받아,
 * 'NodeList' 컴포넌트로 전달합니다.
 * 이를 통해 'NodeList'가 서브-캔버스에 맞는 노드(예: 'BodyInputNode')를
 * 표시할 수 있게 합니다.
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

// 부모(App.tsx)로부터 받아올 Props 정의
interface SubgraphEditorProps {
  nodeToEdit: Node; 
  nodeTypes: any;     
  onSave: (subNodes: Node[], subEdges: Edge[]) => void; 
  onClose: () => void;  
  onDelete: () => void;
  context: string; // [추가 V18.0] 부모 노드의 타입 (예: "repeatNode")
}

/**
 * SubgraphEditor의 실제 캔버스 로직을 처리하는 내부 컴포넌트
 */
function SubgraphCanvas({ nodeToEdit, nodeTypes, onSave, onClose, onDelete, context }: SubgraphEditorProps) {
  // 1. 상태 관리 (V18.0-Step6와 동일)
  const [nodes, setNodes, onNodesChange] = useNodesState(
    nodeToEdit.data.subgraph?.nodes || [] 
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState(
    nodeToEdit.data.subgraph?.edges || []
  );
  const [editingNode, setEditingNode] = useState<Node | null>(null);
  const lastActiveNodeIdRef = useRef<string | null>(null);

  const { screenToFlowPosition, panBy, getNode } = useReactFlow(); 

  // 2. 핸들러 (V18.0-Step6와 동일 - 생략)
  // 'onConnect'
  const onConnect = useCallback(
    (params: Edge | Connection) => {
      // ... (V18.0-Step6와 동일) ...
      const newEdge = { ...params, type: 'smoothstep' };
      setEdges((eds) => addEdge(newEdge, eds));
    },
    [setEdges]
  );
  // 'addNode'
  const addNode = useCallback(
    (type: string, data: object) => {
      // ... (V18.0-Step6와 동일) ...
      let nodeData = data;
      if (type === 'input') nodeData = {}; 
      let position: XYPosition;
      const panAmount = { x: 50, y: 100 }; 
      const lastNodeId = lastActiveNodeIdRef.current;
      const lastNode = lastNodeId ? getNode(lastNodeId) : null; 
      if (lastNode) {
        position = { 
          x: lastNode.position.x + panAmount.x, 
          y: lastNode.position.y + panAmount.y 
        };
      } else {
        position = screenToFlowPosition({
          x: (window.innerWidth * 0.9) / 2 - 200, 
          y: (window.innerHeight * 0.85) / 2 - 100,
        });
        panAmount.x = 0; 
        panAmount.y = 0;
      }
      const newNode: Node = {
        id: `subnode_${+new Date()}`,
        type,
        position,
        data: nodeData,
      };
      setNodes((nds) => nds.concat(newNode));
      lastActiveNodeIdRef.current = newNode.id;
    },
    [screenToFlowPosition, setNodes, panBy, getNode] 
  );
  // 'onNodeClick'
  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    // ... (V18.0-Step6와 동일) ...
    lastActiveNodeIdRef.current = node.id;
  }, []); 
  // 'onNodeContextMenu'
  const onNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: Node) => {
      // ... (V18.0-Step6와 동일) ...
      event.preventDefault();
      lastActiveNodeIdRef.current = node.id; 
      setEditingNode(node);
    },
    [setEditingNode]
  );
  // 'handleSaveEditModal' (EditModal 저장용)
  const handleSaveEditModal = (newData: object) => {
    // ... (V18.0-Step6와 동일) ...
    if (!editingNode) return;
    setNodes((nds) =>
      nds.map((node) => (node.id === editingNode.id ? { ...node, data: newData } : node))
    );
    setEditingNode(null);
  };
  // 'handleDeleteNode' (EditModal 삭제용)
  const handleDeleteNode = (nodeId: string) => {
    // ... (V18.0-Step6와 동일) ...
    setNodes((nds) => nds.filter((n) => n.id !== nodeId));
    setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
  }; 
  
  // 3. 저장 / 닫기 / 삭제 핸들러 (V18.0-Step7과 동일 - 생략)
  // 'handleSaveAndClose'
  const handleSaveAndClose = () => {
    // ... (V18.0-Step7와 동일) ...
    onSave(nodes, edges);
    onClose();
  };
  // 'handleDelete'
  const handleDelete = () => {
    // ... (V18.0-Step7와 동일) ...
    if (window.confirm("이 노드와 노드 내부의 모든 내용을 삭제하시겠습니까?")) {
      onDelete(); 
      onClose();  
    }
  };

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex' }}>
      {/* [수정 V18.0] 'context' prop을 'NodeList'로 전달 */}
      <div style={{ width: '200px', borderRight: '1px solid #ccc', background: '#f9f9f9', overflowY: 'auto' }}>
        <NodeList onAddNode={addNode} context={context} />
      </div>

      {/* 서브-캔버스 (V18.0-Step6와 동일) */}
      <div style={{ flex: 1, height: '100%' }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          onNodeClick={onNodeClick}
          onNodeContextMenu={onNodeContextMenu}
          fitView
        >
          <Controls />
          <Background />
        </ReactFlow>
      </div>
      
      {/* 하단의 저장/닫기/삭제 버튼 (V18.0-Step7와 동일) */}
      <div style={{ 
        position: 'absolute', 
        bottom: 0, 
        left: 0, 
        right: 0, 
        padding: '10px 20px', 
        background: 'white', 
        borderTop: '1px solid #ccc',
        zIndex: 10,
        display: 'flex',
        justifyContent: 'flex-end', 
        gap: '10px'
      }}>
        <button 
          onClick={handleDelete} 
          style={{ 
            padding: '8px 16px', 
            background: '#dc3545', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            marginRight: 'auto' 
          }}
        >
          노드 삭제
        </button>
        <button onClick={onClose} style={{ padding: '8px 16px' }}>취소</button>
        <button onClick={handleSaveAndClose} style={{ padding: '8px 16px', background: '#007AFF', color: 'white', border: 'none', borderRadius: '4px' }}>
          저장 및 닫기
        </button>
      </div>

      {/* 서브-캔버스용 EditModal (V18.0-Step6와 동일) */}
      <EditModal
        node={editingNode}
        onSave={handleSaveEditModal}
        onClose={() => setEditingNode(null)}
        onDelete={handleDeleteNode}
      />
    </div>
  );
}


/**
 * 메인 모달 컴포넌트 (부모)
 */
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
        <h3 style={{ margin: '15px 20px 10px', color: 'black' }}>
          '{props.nodeToEdit.type}' 내부 편집
        </h3>
        <ReactFlowProvider>
          <SubgraphCanvas {...props} />
        </ReactFlowProvider>
      </div>
    </div>
  );
}