/**
 * @file App.tsx
 * @description (V19.5 - 노드 속성 저장)
 * [수정] 'handleSaveSubgraph'가 'updatedData'를 인자로 받아,
 * 서브-캔버스에서 수정된 노드 속성(Condition, Iterations 등)을
 * 메인 캔버스의 노드 데이터에 업데이트합니다.
 */

import React, { 
  useState, 
  useCallback, 
  useEffect, 
  useRef, 
} from 'react';
import ReactFlow, {
  Controls,
  Background,
  ReactFlowProvider,
} from 'reactflow';
import type { Node, Edge, Connection, Viewport, XYPosition } from 'reactflow';
import 'reactflow/dist/style.css'; 

// --- 커스텀 컴포넌트 import (V19.0과 동일) ---
import { BottomPanel } from './components/BottomPanel';
import { VariableNode } from './components/VariableNode';
import { PrintNode } from './components/PrintNode';
import { OperationNode } from './components/OperationNode';
import { InputNode } from './components/InputNode';
import { EditModal } from './components/EditModal';
import { IfNode } from './components/IfNode'; 
import { RepeatNode } from './components/RepeatNode';
import { AssignNode } from './components/AssignNode';
import { ArrayPushNode } from './components/ArrayPushNode';
import { ArraySetNode } from './components/ArraySetNode';
import { ArrayCreateNode } from './components/ArrayCreateNode';
import { SubgraphEditor } from './components/SubgraphEditor';
import { BodyInputNode } from './components/BodyInputNode';
import { TrueInputNode } from './components/TrueInputNode';
import { FalseInputNode } from './components/FalseInputNode';

// 로컬 컴파일러 import
import { generateJavaScriptCode } from './compiler'; 

// [V19.0] 핵심 로직 훅 import
import { useFlowLogic } from './hooks/useFlowLogic';

// --- 초기 데이터 및 설정 ---
const initialFlow = JSON.parse(localStorage.getItem('flowcode_save') || 'null');
const initialNodes: Node[] = initialFlow?.nodes || [];
const initialEdges: Edge[] = initialFlow?.edges || [];
const initialViewport: Viewport = initialFlow?.viewport || { x: 0, y: 0, zoom: 1 };

const nodeTypes = {
  input: InputNode,
  variableNode: VariableNode,
  assignNode: AssignNode,
  printNode: PrintNode,
  operationNode: OperationNode, 
  ifNode: IfNode,
  repeatNode: RepeatNode,
  arrayPushNode: ArrayPushNode,
  arraySetNode: ArraySetNode,
  arrayCreateNode: ArrayCreateNode,
  bodyInput: BodyInputNode,
  trueInput: TrueInputNode,
  falseInput: FalseInputNode,
};

// --- (V15.9.1과 동일 - 생략) ---
// --- 오류 메시지 파서 ---
const parseErrorMessage = (message: string): { 
  nodeId: string | null, 
  code: string | null, 
  cleanMessage: string 
} => {
  let cleanMessage = message;
  const nodeMatch = message.match(/\[NODE_ID:(.*?)\]/);
  const nodeId = nodeMatch ? nodeMatch[1] : null;
  if (nodeMatch) {
    cleanMessage = cleanMessage.replace(nodeMatch[0], '');
  }
  const codeMatch = message.match(/\[(E\d+)\]/);
  const code = codeMatch ? codeMatch[1] : null;
  if (codeMatch) {
    cleanMessage = cleanMessage.replace(codeMatch[0], '');
  }
  return { nodeId, code, cleanMessage: cleanMessage.trim() };
};

const getFriendlyErrorMessage = (code: string | null, cleanMessage: string): string => {
  switch (code) {
    case 'E101': 
      return "입력 오류 💡\n이 노드는 'data_in' (상단 핸들)에 데이터가 연결되어야 합니다. 'input_1'을 사용하려면 변수 노드 등을 연결해주세요.";
    case 'E102':
      return "연결 오류 💡\n데이터를 제공하지 않는 노드(예: '출력' 노드)에서 데이터(상/하)를 연결했습니다. '변수 선언', '값 할당', '연산' 노드에서만 데이터를 연결할 수 있습니다.";
    default:
      return `예측하지 못한 오류가 발생했습니다 🐞\nLOG: ${cleanMessage}`;
  }
};

// --- JS 실행기 (V15.0과 동일) ---
const executeJavaScriptCode = (code: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    try {
      const __output: any[] = [];
      console.log("[LOG] 🕸️ Web (V15.0): JS 실행 시도...", code);
      const func = new Function('__output', code);
      func(__output); 
      console.log("[LOG] 🕸️ Web (V15.0): JS 실행 성공. 결과:", __output); 
      const resultString = __output.map(String).join('\n');
      resolve(resultString.trim() || '(출력 없음)');
    } catch (err: any) { 
      console.error("[LOG] 🕸️ Web (V15.8): JS 실행(Runtime) 오류!", err);
      reject(err);
    }
  });
};

function FlowEditor() {
  const [editingSubgraphNodeId, setEditingSubgraphNodeId] = useState<string | null>(null);
  const [consoleContent, setConsoleContent] = useState<string>('// "실행" 버튼을 눌러주세요.');

  const debounceTimerRef = useRef<number | null>(null);

  const {
    nodes,
    edges,
    visualNodes, 
    editingNode, 
    setErrorNodeId, 
    setEditingNode,
    setNodes, 
    setEdges, 
    handlers,
    reactFlowUtils, 
  } = useFlowLogic(initialNodes, initialEdges, 'main');

  const getWebView = () => {
    const webView = (window as any).ReactNativeWebView;
    if (!webView) {
      console.warn("[LOG] 🕸️ Web (V15.0): ReactNativeWebView가 없습니다.");
    }
    return webView;
  };
  
  const requestCodePreview = useCallback(() => {
    if (nodes.length === 0) {
      setConsoleContent('// 노드를 추가해주세요.');
      return;
    }
    try {
      setErrorNodeId(null); 
      console.log("[LOG] 🕸️ Web (V15.0): 'REQUEST_CODE_PREVIEW' (로컬) 실행.");
      const jsCode = generateJavaScriptCode(nodes, edges); 
      setConsoleContent(jsCode); 
    } catch (err: any) {
      console.warn('[LOG] 🕸️ Web (V15.9): 코드 미리보기 (로컬) 실패', err);
      const { nodeId, code, cleanMessage } = parseErrorMessage(String(err.message));
      const friendlyMessage = getFriendlyErrorMessage(code, cleanMessage);
      setErrorNodeId(nodeId); 
      setConsoleContent(`🚨 컴파일 오류:\n${friendlyMessage}`);
    }
  }, [nodes, edges, setErrorNodeId]); 

  const handleRunCode = async () => { 
    setConsoleContent('컴파일 중...');
    try {
      setErrorNodeId(null); 
      const jsCode = generateJavaScriptCode(nodes, edges); 
      console.log("[LOG] 🕸️ Web (V15.0): 로컬 컴파일 완료.");
      if (jsCode.trim().startsWith('//')) {
        setConsoleContent(`🚨 컴파일 오류:\n${jsCode}`);
        return; 
      }
      setConsoleContent('실행 중...');
      const result = await executeJavaScriptCode(jsCode);
      setConsoleContent(`✅ 실행 결과:\n${result}`);
      console.log("[LOG] 🕸️ Web (V15.0): 로컬 실행 성공.");
    } catch (error: any) { 
      console.error("[LOG] 🕸️ Web (V15.9): 로컬 실행 중 오류!", error);
      const { nodeId, code, cleanMessage } = parseErrorMessage(String(error.message || error));
      const friendlyMessage = getFriendlyErrorMessage(code, cleanMessage);
      setErrorNodeId(nodeId); 
      setConsoleContent(`🚨 실행 오류:\n${friendlyMessage}`);
    }
  };
  
  const handleSaveCode = () => {
    try {
      const flowData = reactFlowUtils.toObject(); 
      localStorage.setItem('flowcode_save', JSON.stringify(flowData));
      setConsoleContent('💾 플로우가 성공적으로 저장되었습니다.');
    } catch (err: any) {
      setConsoleContent(`🚨 저장 중 오류가 발생했습니다: ${err.message}`);
    }
  };
  
  const onNodeContextMenuWrapper = useCallback(
    (event: React.MouseEvent, node: Node) => {
      const clickedNode = handlers.onNodeContextMenu(event, node);
      if (!clickedNode) return; 
      if (clickedNode.type === 'ifNode' || clickedNode.type === 'repeatNode') {
        setEditingSubgraphNodeId(clickedNode.id); 
      }
    },
    [handlers.onNodeContextMenu] 
  );
  
  // [수정 V19.5] 'updatedData' (속성 변경 사항) 수신
  const handleSaveSubgraph = (subNodes: Node[], subEdges: Edge[], updatedData?: object) => {
    if (!editingSubgraphNodeId) return;

    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === editingSubgraphNodeId) {
          return {
            ...node,
            data: {
              ...node.data,
              ...(updatedData || {}), // [수정] 속성 업데이트 병합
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
    requestCodePreview();
  };
  
  // (이하 로직 V19.0과 동일 - 생략)
  useEffect(() => {
    console.log("[LOG] 🕸️ Web (V15.0): 네이티브 메시지 리스너 등록.");
    const handleNativeMessage = async (event: MessageEvent) => {
      console.log("[LOG] 🕸️ Web (V15.0): 네이티브로부터 메시지 수신! (Raw):", event.data);
      if (typeof event.data !== 'string' || !event.data) return;
      let data;
      try { data = JSON.parse(event.data); } catch { return; }
      switch (data.type) {
        case 'NATIVE_IS_READY':
          console.log("[LOG] 🕸️ Web (V15.0): 'NATIVE_IS_READY' 수신. 첫 (로컬) 미리보기 요청.");
          requestCodePreview();
          break;
      }
    };
    window.addEventListener('message', handleNativeMessage as EventListener);
    return () => window.removeEventListener('message', handleNativeMessage as EventListener);
  }, [setNodes, requestCodePreview]); 
  
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = window.setTimeout(() => {
      requestCodePreview();
    }, 500); 
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [nodes, edges, requestCodePreview]); 
  
  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1 }}>
        <ReactFlow
          nodes={visualNodes}
          edges={edges}
          onNodesChange={handlers.onNodesChange}
          onEdgesChange={handlers.onEdgesChange}
          onConnect={handlers.onConnect}
          nodeTypes={nodeTypes}
          onNodeContextMenu={onNodeContextMenuWrapper}
          onEdgeClick={handlers.onEdgeClick}
          onNodeClick={handlers.onNodeClick} 
          defaultViewport={initialViewport}
          fitView
          nodesDraggable={true}
          nodesConnectable={true}
          elementsSelectable={true}
        >
          <Controls />
          <Background />
        </ReactFlow>
      </div>
      <BottomPanel
        onAddNode={handlers.addNode}
        onRunCode={handleRunCode}
        onSaveCode={handleSaveCode}
        consoleOutput={consoleContent}
      />
      <EditModal
        node={editingNode} 
        onSave={handlers.handleSaveEditModal} 
        onClose={() => setEditingNode(null)} 
        onDelete={handlers.handleDeleteNode}
      />
      {editingSubgraphNodeId && (
        <SubgraphEditor
          nodeToEdit={reactFlowUtils.getNode(editingSubgraphNodeId)!}
          nodeTypes={nodeTypes}
          context={reactFlowUtils.getNode(editingSubgraphNodeId)!.type!} 
          onClose={() => setEditingSubgraphNodeId(null)}
          onSave={handleSaveSubgraph}
          onDelete={() => {
            handlers.handleDeleteNode(editingSubgraphNodeId); 
            setEditingSubgraphNodeId(null);
          }}
        />
      )}
    </div>
  );
}

export default function AppWrapper() {
  return (
    <ReactFlowProvider>
      <FlowEditor />
    </ReactFlowProvider>
  );
}