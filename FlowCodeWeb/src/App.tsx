/**
 * @file App.tsx
 * @description (V18.0-Step8 - 서브-캔버스)
 * [추가] 'BodyInputNode'를 import하고 'nodeTypes'에 등록합니다.
 * [수정] '<SubgraphEditor>' 렌더링 시 'context' prop (부모 노드 타입)을 전달합니다.
 */

import React, { 
  useState, 
  useCallback, 
  useEffect, 
  useRef, 
  useMemo, 
} from 'react';
import ReactFlow, {
  Controls,
  Background,
  addEdge,
  useNodesState,
  useEdgesState,
  ReactFlowProvider,
  useReactFlow,
} from 'reactflow';
import type { Node, Edge, Connection, Viewport, XYPosition } from 'reactflow';
import 'reactflow/dist/style.css'; 

// --- 커스텀 컴포넌트 import ---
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
// [추가 V18.0] 서브-그래프 시작 노드 import
import { BodyInputNode } from './components/BodyInputNode';


// 로컬 컴파일러 import
import { generateJavaScriptCode } from './compiler'; 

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
  // [추가 V18.0] 서브-그래프 시작 노드 등록
  bodyInput: BodyInputNode,
  // [주석] V18.1: 향후 'trueInput', 'falseInput' 등도 추가될 것임
};

// --- (V15.9.1과 동일 - 생략) ---
// --- 오류 메시지 파서 ---
const parseErrorMessage = (message: string): { 
  nodeId: string | null, 
  code: string | null, 
  cleanMessage: string 
} => {
  // ... (V15.9.1과 동일) ...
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
  // ... (V15.9.1과 동일) ...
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
  // ... (V15.0과 동일 - 생략) ...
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
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [consoleContent, setConsoleContent] = useState<string>('// "실행" 버튼을 눌러주세요.');
  const [editingNode, setEditingNode] = useState<Node | null>(null);
  const [errorNodeId, setErrorNodeId] = useState<string | null>(null);
  const [editingSubgraphNodeId, setEditingSubgraphNodeId] = useState<string | null>(null);
  const debounceTimerRef = useRef<number | null>(null);
  const lastActiveNodeIdRef = useRef<string | null>(null); 

  const { screenToFlowPosition, getNode, toObject, panBy } = useReactFlow();

  // 'onConnect' (V18.0-Step2와 동일 - 생략)
  const onConnect = useCallback(
    // ... (V18.0-Step2와 동일) ...
    (params: Edge | Connection) => {
      if (params.source === params.target) {
        setConsoleContent('⚠️ 자기 자신에게 노드를 연결할 수 없습니다.');
        return;
      }
      const sourcePrefix = params.sourceHandle?.split('_')[0];
      const targetPrefix = params.targetHandle?.split('_')[0];
      if (!sourcePrefix || !targetPrefix || sourcePrefix !== targetPrefix) {
        setConsoleContent('⚠️ 호환되지 않는 연결입니다.');
        return;
      }
      const sourceHasConnection = edges.some(
        (e) => e.source === params.source && e.sourceHandle === params.sourceHandle
      );
      if (sourcePrefix === 'code' && sourceHasConnection) {
        setConsoleContent('⚠️ 하나의 코드 흐름 출력부에서는 하나의 연결만 시작할 수 있습니다.');
        return;
      }
      const targetHasConnection = edges.some(
        (e) => e.target === params.target && e.targetHandle === params.targetHandle
      );
      if (sourcePrefix === 'code' && targetHasConnection) {
        setConsoleContent('⚠️ 하나의 코드 흐름 입력부에는 하나의 연결만 받을 수 있습니다.');
        return;
      }
      let flowType = 'codeFlow';
      let animated = false;
      let edgeStyle: React.CSSProperties = {}; 
      if (sourcePrefix === 'data') {
        flowType = 'dataFlow';
        animated = true;
      }
      const newEdge = {
        ...params,
        type: 'smoothstep',
        animated: animated,
        data: { flowType: flowType },
        style: edgeStyle, 
      };
      setEdges((eds) => addEdge(newEdge, eds));
    },
    [setEdges, edges]
  );

  // 'onEdgeClick' (V11.9.4와 동일 - 생략)
  const onEdgeClick = useCallback(
    (_, edge: Edge) => setEdges((eds) => eds.filter((e) => e.id !== edge.id)),
    [setEdges]
  );

  // 'addNode' (V17.8과 동일 - 지능형 자동 배치)
  const addNode = useCallback(
    (type: string, data: object) => {
      // ... (V17.8과 동일) ...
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
          x: window.innerWidth / 2,
          y: (window.innerHeight - 250) / 2 - 100,
        });
        panAmount.x = 0;
        panAmount.y = 0;
      }
      const newNode: Node = {
        id: `node_${+new Date()}`,
        type,
        position,
        data: nodeData,
      };
      setNodes((nds) => nds.concat(newNode));
      lastActiveNodeIdRef.current = newNode.id;
      if (panAmount.y > 0 || panAmount.x > 0) {
        panBy({ x: -panAmount.x, y: -panAmount.y, duration: 300 });
      }
    },
    [screenToFlowPosition, setNodes, panBy, getNode] 
  );

  // 'onNodeClick' (V17.8과 동일 - 지능형 자동 배치)
  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    lastActiveNodeIdRef.current = node.id;
  }, []); 

  // 'getWebView' (V15.0과 동일 - 생략)
  const getWebView = () => {
    // ... (V15.0과 동일) ...
    const webView = (window as any).ReactNativeWebView;
    if (!webView) {
      console.warn("[LOG] 🕸️ Web (V15.0): ReactNativeWebView가 없습니다.");
    }
    return webView;
  };
  // 'requestCodePreview' (V15.9.1과 동일 - 생략)
  const requestCodePreview = useCallback(() => {
    // ... (V15.9.1과 동일) ...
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
  }, [nodes, edges, setNodes]);
  // 'handleRunCode' (V15.9.1과 동일 - 생략)
  const handleRunCode = async () => { 
    // ... (V15.9.1과 동일) ...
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
  // 'handleSaveCode' (V11.9.4와 동일 - 생략)
  const handleSaveCode = () => {
    // ... (V11.9.4와 동일) ...
    try {
      const flowData = toObject();
      localStorage.setItem('flowcode_save', JSON.stringify(flowData));
      setConsoleContent('💾 플로우가 성공적으로 저장되었습니다.');
    } catch (err: any) {
      setConsoleContent(`🚨 저장 중 오류가 발생했습니다: ${err.message}`);
    }
  };
  
  // 'onNodeContextMenu' (V18.0-Step2와 동일)
  const onNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: Node) => {
      event.preventDefault();
      setErrorNodeId(null);
      lastActiveNodeIdRef.current = node.id; 
      
      if (node.type === 'input') {
        setConsoleContent('⚠️ "시작" 노드는 수정할 수 없습니다.');
        return;
      }

      if (node.type === 'ifNode' || node.type === 'repeatNode') {
        setEditingSubgraphNodeId(node.id); // 서브-그래프 모달 열기
      } else {
        setEditingNode(node); // 일반 EditModal 열기
      }
    },
    [setEditingNode, setEditingSubgraphNodeId]
  );
  
  // 'handleSave' (V11.9.4와 동일)
  const handleSave = (newData: object) => {
    if (!editingNode) return;
    setNodes((nds) =>
      nds.map((node) => (node.id === editingNode.id ? { ...node, data: newData } : node))
    );
    setEditingNode(null);
  };
  
  // 'handleSaveSubgraph' (V18.0-Step3와 동일)
  const handleSaveSubgraph = (subNodes: Node[], subEdges: Edge[]) => {
    if (!editingSubgraphNodeId) return;

    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === editingSubgraphNodeId) {
          return {
            ...node,
            data: {
              ...node.data,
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

  
  // 'handleDeleteNode' (V11.9.4와 동일)
  const handleDeleteNode = (nodeId: string) => {
    setNodes((nds) => nds.filter((n) => n.id !== nodeId));
    setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
  }; 
  
  // 'useEffect[handleNativeMessage]' (V15.0과 동일 - 생략)
  useEffect(() => {
    // ... (V15.0과 동일) ...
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
  
  // 'useEffect[debounceTimerRef]' (V15.8과 동일 - 생략)
  useEffect(() => {
    // ... (V15.8과 동일) ...
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = window.setTimeout(() => {
      requestCodePreview();
    }, 500); // 500ms 디바운스
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [nodes, edges, requestCodePreview]);

  
  // 'visualNodes' (V17.1과 동일 - 생략)
  const visualNodes = useMemo(() => {
    // ... (V17.1의 'visualNodes' 로직 전체) ...
    console.log("[LOG] 🕸️ Web (V17.1): 'visualNodes' (통합) 재계산 중...");
    const dataOutputs = new Map<string, string>();
    for (const node of nodes) { 
      if (node.type === 'variableNode' || node.type === 'arrayCreateNode') {
        dataOutputs.set(node.id, node.data.varName || 'var');
      } else if (node.type === 'operationNode') {
        dataOutputs.set(node.id, node.data.outputVar || 'result');
      } else if (node.type === 'assignNode') {
        dataOutputs.set(node.id, node.data.varName || 'var');
      }
    }
    const dataConnections = new Map<string, string>();
    const dataEdges = edges.filter(edge => edge.data?.flowType === 'dataFlow');
    for (const edge of dataEdges) {
      if (edge.target && edge.targetHandle) {
        dataConnections.set(`${edge.target}/${edge.targetHandle}`, edge.source);
      }
    }
    const resolveVisualInputs = (node: Node, template: string): { 
      text: string, 
      overridden: boolean 
    } => {
      let resolvedTemplate = template;
      let hasOverride = false;
      const placeholders = template.match(/input_\d+/g) || [];
      for (const placeholder of placeholders) {
        const handleId = `data_in_${placeholder.split('_')[1]}`;
        const sourceNodeId = dataConnections.get(`${node.id}/${handleId}`);
        if (sourceNodeId) {
          const varName = dataOutputs.get(sourceNodeId);
          if (varName) {
            resolvedTemplate = resolvedTemplate.replace(placeholder, varName);
            hasOverride = true;
          }
        }
      }
      return { text: resolvedTemplate, overridden: hasOverride };
    };
    return nodes.map(node => {
      let visualOverride: string | null = null;
      const nodeType = node.type;
      if (nodeType === 'variableNode' || 
          nodeType === 'arrayCreateNode' || 
          nodeType === 'printNode' || 
          nodeType === 'repeatNode') {
        const sourceNodeId = dataConnections.get(`${node.id}/data_in_1`);
        if (sourceNodeId) {
          const varName = dataOutputs.get(sourceNodeId);
          if (varName) {
            visualOverride = varName;
          }
        }
      } else if (nodeType === 'assignNode' ||
                 nodeType === 'operationNode' || 
                 nodeType === 'ifNode') {
        const template = (
          node.data.expression || 
          node.data.condition ||  
          node.data.value ||      
          ''
        );
        const { text, overridden } = resolveVisualInputs(node, template);
        if (overridden) {
          visualOverride = text;
        }
      }
      else if (nodeType === 'arrayPushNode') {
        const arrTpl = node.data.arrayVar || 'input_1';
        const valTpl = node.data.valueExpr || 'input_2';
        const arr = resolveVisualInputs(node, arrTpl);
        const val = resolveVisualInputs(node, valTpl);
        if (arr.overridden || val.overridden) {
          visualOverride = `${arr.text}.push(${val.text})`;
        }
      }
      else if (nodeType === 'arraySetNode') {
        const arrTpl = node.data.arrayVar || 'input_1';
        const idxTpl = node.data.indexExpr || 'input_2';
        const valTpl = node.data.valueExpr || 'input_3';
        const arr = resolveVisualInputs(node, arrTpl);
        const idx = resolveVisualInputs(node, idxTpl);
        const val = resolveVisualInputs(node, valTpl);
        if (arr.overridden || idx.overridden || val.overridden) {
          visualOverride = `${arr.text}[${idx.text}] = ${val.text}`;
        }
      }
      const errorStyle = node.id === errorNodeId 
        ? { 
            border: '2px solid #D32F2F', 
            boxShadow: '0 0 10px rgba(211, 47, 47, 0.5)' 
          } 
        : undefined;
      return {
        ...node,
        style: errorStyle,
        data: {
          ...node.data,
          _visualOverride: visualOverride,
        },
      };
    });
  }, [nodes, edges, errorNodeId]); 


  // --- 렌더링 ---
  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ flex: 1 }}>
        <ReactFlow
          nodes={visualNodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          onNodeContextMenu={onNodeContextMenu}
          onEdgeClick={onEdgeClick}
          onNodeClick={onNodeClick}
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
        onAddNode={addNode}
        onRunCode={handleRunCode}
        onSaveCode={handleSaveCode}
        consoleOutput={consoleContent}
      />

      <EditModal
        node={editingNode}
        onSave={handleSave}
        onClose={() => setEditingNode(null)}
        onDelete={handleDeleteNode}
      />

      {/* [수정 V18.0-Step8] 'context' prop 전달 */}
      {editingSubgraphNodeId && (
        <SubgraphEditor
          nodeToEdit={getNode(editingSubgraphNodeId)!}
          nodeTypes={nodeTypes}
          // [수정] 부모 노드의 타입을 'context'로 전달
          context={getNode(editingSubgraphNodeId)!.type!} 
          onClose={() => setEditingSubgraphNodeId(null)}
          onSave={handleSaveSubgraph}
          onDelete={() => {
            handleDeleteNode(editingSubgraphNodeId);
            setEditingSubgraphNodeId(null);
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ReactFlowProvider>
      <FlowEditor />
    </ReactFlowProvider>
  );
}