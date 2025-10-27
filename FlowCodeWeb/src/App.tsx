/**
 * @file App.tsx
 * @description npm으로 설치된 Skulpt.js를 import하고, 웹 브라우저 환경에서 직접 실행을 테스트하는 기능이 추가되었습니다.
 * 이 파일은 웹 에디터의 모든 UI와 네이티브와의 통신 로직을 관장합니다.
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
import type { Node, Edge, Connection } from 'reactflow';
import 'reactflow/dist/style.css';

// npm으로 설치된 Skulpt 라이브러리를 import 합니다.
// 이 import들은 Sk 객체를 전역 스코프에 설정하는 'side-effect'(부수 효과)를 가집니다.
// 즉, import하는 것만으로 Skulpt를 사용할 준비가 완료됩니다.
import 'skulpt/dist/skulpt.min.js';
import 'skulpt/dist/skulpt-stdlib.js';


// --- 커스텀 컴포넌트 import ---
// UI를 구성하는 각 부분들을 별도의 파일에서 가져옵니다.
import { BottomPanel } from '../components/BottomPanel';
import { VariableNode } from '../components/VariableNode';
import { PrintNode } from '../components/PrintNode';
import { OperationNode } from '../components/OperationNode';

// --- 초기 데이터 및 설정 ---
const initialNodes: Node[] = []; // 앱 시작 시 캔버스는 비어있습니다.
const initialEdges: Edge[] = []; // 앱 시작 시 엣지(연결선)는 없습니다.

// React Flow에게 우리가 직접 만든 커스텀 노드들의 종류를 알려줍니다.
// 'variableNode'라는 타입의 노드는 VariableNode 컴포넌트를 사용해 렌더링하라는 의미입니다.
const nodeTypes = {
  variableNode: VariableNode,
  printNode: PrintNode,
  operationNode: OperationNode,
};

// 현재 환경이 Expo의 WebView 내부인지 확인하는 변수입니다.
const isReactNativeWebView = typeof window !== 'undefined' && window.ReactNativeWebView;
// Skulpt 라이브러리는 import 시 전역 window 객체에 'Sk'라는 이름으로 자신을 등록합니다.
// 이 코드는 타입스크립트에게 "전역에 Sk라는 객체가 있으니 오류로 생각하지 마"라고 알려주는 역할을 합니다.
declare const Sk: any;

// --- 테스트용 Python 코드 ---
// 웹 브라우저 환경에서 Skulpt 연동을 테스트하기 위한 샘플 코드입니다.
const TEST_PYTHON_CODE = `
a = 10
b = 20
result = a + b
print("Hello from Skulpt!")
print(f"The result is: {result}")
`;

/**
 * Python 코드를 Skulpt로 실행하고 결과를 반환하는 헬퍼 함수
 * @param {string} code - 실행할 Python 코드
 * @returns {Promise<string>} 실행 후 print()로 출력된 결과 문자열
 */
const executePythonCode = (code: string): Promise<string> => {
  // 비동기 작업 처리를 위해 Promise를 사용합니다.
  return new Promise((resolve, reject) => {
    let output = ''; // print()문의 결과를 누적할 변수

    // Skulpt 실행 환경을 설정합니다.
    Sk.configure({
      // Python의 print() 함수가 호출될 때 이 함수가 대신 실행됩니다.
      output: (text: string) => {
        output += text;
      },
      // Python 코드가 외부 파일을 import 하려고 할 때 필요한 설정입니다.
      read: (x: string) => {
        if (Sk.builtinFiles === undefined || Sk.builtinFiles["files"][x] === undefined)
            throw "File not found: '" + x + "'";
        return Sk.builtinFiles["files"][x];
      }
    });

    // Skulpt를 통해 Python 코드를 비동기적으로 실행합니다.
    Sk.misceval.asyncToPromise(() => {
      return Sk.importMainWithBody("<stdin>", false, code, true);
    }).then(() => {
      // 실행이 성공적으로 끝나면 누적된 출력 결과를 반환합니다.
      resolve(output.trim() || '(출력 없음)');
    }).catch((err: any) => {
      // 실행 중 오류가 발생하면 오류 메시지를 반환합니다.
      reject(err.toString());
    });
  }); 
};


// ReactFlowProvider 내부에서 렌더링되어야 하는 실제 에디터 로직 컴포넌트
function FlowEditor() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [previewOutput, setPreviewOutput] = useState<string>('');
  const { project } = useReactFlow();

  // 사용자가 노드를 서로 연결했을 때 호출되는 콜백 함수
  const onConnect = useCallback(
    (params: Edge | Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );
  
  // 하단 패널에서 노드 추가 요청이 오면 실행되는 함수
  const addNode = useCallback((type: string, label: string) => {
    // 현재 화면의 중앙 좌표를 계산하여 노드를 추가할 위치를 결정합니다.
    const position = project({
      x: window.innerWidth / 2,
      y: (window.innerHeight - 250) / 2 - 50,
    });
    const newNode: Node = {
      id: `node_${+new Date()}`, // 고유 ID 생성
      type,
      position,
      data: { label },
    };
    // 노드 상태를 업데이트하여 화면에 새로운 노드를 추가합니다.
    setNodes((nds) => nds.concat(newNode));
  }, [project, setNodes]);
  
  // '결과 확인' 버튼 클릭 시 호출되는 이벤트 핸들러
  const handleRunCode = async () => {
    if (isReactNativeWebView) {
      // WebView 환경에서는 네이티브로 'RUN_CODE' 메시지를 보냅니다.
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'RUN_CODE',
        payload: { nodes, edges },
      }));
    } else {
      // 웹 브라우저 환경에서는 Skulpt 연동을 직접 테스트합니다.
      try {
        alert('웹 환경 테스트를 시작합니다...');
        const result = await executePythonCode(TEST_PYTHON_CODE);
        alert(`테스트 성공!\n\n실행 결과:\n${result}`);
      } catch (error) {
        alert(`테스트 실패!\n\n오류:\n${error}`);
      }
    }
  };

  // 실시간 미리보기를 위해, 노드나 엣지가 변경될 때마다 네이티브로 데이터를 전송하는 useEffect
  useEffect(() => {
    if (isReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'REQUEST_PREVIEW',
        payload: { nodes, edges },
      }));
    }
  }, [nodes, edges]); // 의존성 배열: nodes나 edges 상태가 변경될 때마다 이 useEffect가 다시 실행됩니다.

  // 네이티브 앱으로부터 오는 메시지를 항상 수신 대기하는 useEffect
  useEffect(() => {
    const handleNativeMessage = async (event: MessageEvent) => {
      if (typeof event.data !== 'string' || !event.data) return;
      let data;
      try { data = JSON.parse(event.data); } catch (e) { return; }

      // 네이티브가 보낸 메시지 타입에 따라 다른 UI 업데이트를 수행합니다.
      if (data.type === 'UPDATE_PREVIEW') {
        setPreviewOutput(data.payload.output);
      } else if (data.type === 'HIGHLIGHT_NODE') {
        const nodeId = data.payload.nodeId;
        setNodes((nds) => nds.map((node) => ({ ...node, style: node.id === nodeId ? { border: '2px solid #ff0072', boxShadow: '0 0 10px #ff0072' } : undefined })));
      } else if (data.type === 'EXECUTE_CODE') {
        // 네이티브로부터 코드 실행 명령을 받으면 Skulpt를 통해 실행합니다.
        try {
          const result = await executePythonCode(data.payload.code);
          alert(`실행 결과:\n\n${result}`);
        } catch (error) {
          alert(`코드 실행 오류:\n\n${error}`);
        } finally {
          // 실행이 끝나면 모든 하이라이트를 초기화합니다.
          setNodes((nds) => nds.map(node => ({ ...node, style: undefined })));
        }
      }
    };
    
    // 이벤트 리스너를 등록하고, 컴포넌트가 사라질 때 정리(clean-up)합니다.
    window.addEventListener('message', handleNativeMessage as EventListener);
    return () => window.removeEventListener('message', handleNativeMessage as EventListener);
  }, [setNodes]);

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* React Flow 캔버스 영역 */}
      <div style={{ flex: 1 }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
        >
          <Controls />
          <Background />
        </ReactFlow>
      </div>
      
      {/* 하단 패널 UI */}
      <BottomPanel 
        onAddNode={addNode}
        onRunCode={handleRunCode}
        previewOutput={previewOutput}
      />
    </div>
  );
}

// 최상위 App 컴포넌트: ReactFlowProvider로 FlowEditor를 감싸는 역할만 합니다.
// 이렇게 해야 FlowEditor 내부에서 useReactFlow 훅을 사용할 수 있습니다.
export default function App() {
  return (
    <ReactFlowProvider>
      <FlowEditor />
    </ReactFlowProvider>
  );
}

