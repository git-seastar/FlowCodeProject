/**
 * @file App.tsx
 * @description (V4.3)
 * 1. (기능 추가) 'onEdgeClick' 핸들러를 추가하여, 모바일 환경에서 엣지(연결선)를 탭하여 삭제하는 기능을 구현합니다.
 */
import React, { useState, useCallback, useEffect } from 'react';
import ReactFlow, {
  Controls,
  Background,
  addEdge,
  useNodesState,
  useEdgesState,
  ReactFlowProvider,
  useReactFlow,
} from 'reactflow';
// (수정) 엣지 클릭 이벤트를 위한 EdgeMouseEvent 타입을 import합니다.
import type { Node, Edge, Connection, NodeMouseEvent, EdgeMouseEvent } from 'reactflow';
import 'reactflow/dist/style.css';

// npm으로 설치된 Skulpt import
import 'skulpt/dist/skulpt.min.js';
import 'skulpt/dist/skulpt-stdlib.js';

// --- 커스텀 컴포넌트 import ---
import { BottomPanel } from '../components/BottomPanel';  
import { VariableNode } from '../components/VariableNode';
import { PrintNode } from '../components/PrintNode';
import { OperationNode } from '../components/OperationNode';
import { InputNode } from '../components/InputNode';
import { EditModal } from '../components/EditModal';

// --- 초기 데이터 및 설정 (변경 없음) ---
const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];
const nodeTypes = {
  input: InputNode,
  variableNode: VariableNode,
  printNode: PrintNode,
  operationNode: OperationNode, 
};
const isReactNativeWebView = typeof window !== 'undefined' && window.ReactNativeWebView;


/**
 * Python 코드를 Skulpt로 실행하고 결과를 반환하는 헬퍼 함수 (변경 없음)
 */
const executePythonCode = (code: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    let output = '';
    if (typeof Sk === 'undefined') {
        reject("Skulpt 라이브러리가 로드되지 않았습니다. import 문을 확인하세요.");
        return;
    }
    Sk.configure({
      output: (text: string) => { output += text; },
      read: (x: string) => {
        if (Sk.builtinFiles === undefined || Sk.builtinFiles["files"][x] === undefined)
            throw "File not found: '" + x + "'";
        return Sk.builtinFiles["files"][x];
      }
    });
    Sk.misceval.asyncToPromise(() => {
      return Sk.importMainWithBody("<stdin>", false, code, true);
    }).then(() => {
      resolve(output.trim() || '(출력 없음)');
    }).catch((err: any) => {
      reject(err.toString());
    });
  });
};

// ReactFlowProvider 내부에서 렌더링되어야 하는 실제 에디터 컴포넌트
function FlowEditor() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [previewOutput, setPreviewOutput] = useState<string>('');
  
  const [editingNode, setEditingNode] = useState<Node | null>(null);

  const { screenToFlowPosition } = useReactFlow();

  // --- 함수 정의 ---

  /**
   * 연결 유효성 검사 로직 (변경 없음)
   */
  const onConnect = useCallback(
    (params: Edge | Connection) => {
      
      const sourcePrefix = params.sourceHandle?.split('_')[0]; 
      const targetPrefix = params.targetHandle?.split('_')[0]; 

      if (!sourcePrefix || !targetPrefix || sourcePrefix !== targetPrefix) {
        alert("호환되지 않는 연결입니다.\n\n코드 흐름은 코드 흐름끼리,\n데이터 흐름은 데이터 흐름끼리 연결해야 합니다.");
        return;
      }

      let flowType = 'codeFlow';
      let animated = false; 
      
      if (sourcePrefix === 'data') {
        flowType = 'dataFlow';
        animated = true;
      }

      const newEdge = {
        ...params,
        type: 'smoothstep',
        animated: animated,
        data: { flowType: flowType }, 
      };
      setEdges((eds) => addEdge(newEdge, eds));
    },
    [setEdges]
  );
  
  /**
   * (추가) 엣지(연결선)를 탭했을 때 실행되는 함수
   * 모바일 환경에서 엣지를 삭제하기 위해 사용됩니다.
   */
  const onEdgeClick = useCallback(
    (event: React.MouseEvent, edge: Edge) => {
      // (참고) 현재는 탭 즉시 삭제됩니다. 
      // 향후 이 부분에 "정말 삭제하시겠습니까?" 팝업을 추가하여 사용자 경험을 개선할 수 있습니다.
      setEdges((eds) => eds.filter((e) => e.id !== edge.id));
    },
    [setEdges]
  );

  /**
   * V4 데이터 객체로 노드 추가 (변경 없음)
   */
  const addNode = useCallback((type: string) => {
    let data: object = {};
    if (type === 'input') data = {}; 
    if (type === 'variableNode') data = { varName: 'myVar', value: '"Hello"' };
    if (type === 'operationNode') data = { outputVar: 'result', expression: 'input_1 + 10' };
    if (type === 'printNode') data = { expression: 'input_1' };

    const position = screenToFlowPosition({
      x: window.innerWidth / 2,
      y: (window.innerHeight - 250) / 2 - 50,
    });
    const newNode: Node = {
      id: `node_${+new Date()}`, type, position, data,
    };
    setNodes((nds) => nds.concat(newNode));
  }, [screenToFlowPosition, setNodes]);
  
  /**
   * 네이티브로 실행 요청 (변경 없음)
   */
  const handleRunCode = () => {
    if (isReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'RUN_CODE',
        payload: { nodes, edges },
      }));
    } else {
      const testCode = 'a = 10\nb = 20\nprint("테스트 성공!")\nprint("결과는:", a + b)';
      executePythonCode(testCode)
        .then(result => alert(`웹 브라우저 테스트 실행 결과:\n\n${result}`))
        .catch(error => alert(`웹 브라우저 테스트 오류:\n\n${error}`));
    }
  };

  /**
   * 롱 터치 노드 수정 (변경 없음)
   */
  const onNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: Node) => {
      event.preventDefault(); 
      if (node.type === 'input') {
        alert("'시작' 노드는 수정할 수 없습니다.");
        return;
      }
      setEditingNode(node);
    },
    [setEditingNode]
  );

  /**
   * 모달 저장 (변경 없음)
   */
  const handleSave = (newData: object) => {
    if (!editingNode) return;
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === editingNode.id) {
          return { ...node, data: newData };
        }
        return node;
      })
    );
    setEditingNode(null); 
  };

  // --- useEffect (변경 없음) ---
  useEffect(() => {
    if (isReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'REQUEST_PREVIEW',
        payload: { nodes, edges },
      }));
    }
  }, [nodes, edges]); 

  useEffect(() => {
    const handleNativeMessage = async (event: MessageEvent) => {
      if (typeof event.data !== 'string' || !event.data) return;
      let data;
      try { data = JSON.parse(event.data); } catch (e) { return; }

      if (data.type === 'EXECUTE_PREVIEW_CODE') {
        try {
          const result = await executePythonCode(data.payload.code);
          setPreviewOutput(result);
        } catch (error) {
          setPreviewOutput(String(error));
        }
      } else if (data.type === 'EXECUTE_CODE') {
        try {
          const result = await executePythonCode(data.payload.code);
          alert(`최종 실행 결과:\n\n${result}`);
        } catch (error) {
          alert(`코드 실행 오류:\n\n${error}`);
        }
      }
    };
    
    window.addEventListener('message', handleNativeMessage as EventListener);
    return () => window.removeEventListener('message', handleNativeMessage as EventListener);
  }, [setNodes]);

  // --- 렌더링 ---
  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1 }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          onNodeContextMenu={onNodeContextMenu}
          onEdgeClick={onEdgeClick} // (추가) 엣지 탭 삭제 핸들러 연결
          fitView
        >
          <Controls />
          <Background />
        </ReactFlow>
      </div>
      
      <BottomPanel 
        onAddNode={addNode}
        onRunCode={handleRunCode}
        previewOutput={previewOutput}
      />

      <EditModal
        node={editingNode}
        onSave={handleSave}
        onClose={() => setEditingNode(null)}
      />
    </div>
  );
}

// 최상위 App 컴포넌트
export default function App() {
  return (
    <ReactFlowProvider>
      <FlowEditor />
    </ReactFlowProvider>
  );
}

