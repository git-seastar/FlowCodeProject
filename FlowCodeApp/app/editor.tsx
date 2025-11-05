/**
 * @file editor.tsx
 * @description (V3.1) 'type' 속성 충돌을 해결합니다.
 * - 엣지의 'type' 대신 'data.flowType'을 읽도록 컴파일러 로직을 수정합니다.
 */
import React, { useRef } from 'react';
import { SafeAreaView, StyleSheet, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import type { WebView as WebViewType, WebViewMessageEvent } from 'react-native-webview';

// --- 타입 정의 (수정) ---
interface FlowNode {
  id: string;
  type?: string;
  data: { 
    label?: string;
    varName?: string;
    value?: any;
    outputVar?: string;
    expression?: string;
  };
}
interface FlowEdge {
  id: string;
  source: string;
  target: string;
  type?: string; // React Flow 렌더링 타입 (예: 'smoothstep')
  sourceHandle?: string;
  targetHandle?: string;
  data?: { // (추가)
    flowType: string; // 우리의 로직 타입: 'codeFlow' 또는 'dataFlow'
  };
}

// ⚠️ 중요: IP 주소를 확인하세요!
const WEB_APP_URL = 'http://192.168.1.5:5173'; // 예시 IP

// --- 핵심 로직: V4 컴파일러 (수정) ---

/**
 * 컴파일러 함수 (수정)
 * 'edge.type' 대신 'edge.data.flowType'을 기준으로 필터링합니다.
 */
const compileFlow = (nodes: FlowNode[], edges: FlowEdge[]): FlowNode[] => {
  console.log("[LOG]   ➡️ compileFlow (V4.1): 컴파일 시작...");
  if (nodes.length === 0) return [];

  const nodeMap = new Map(nodes.map(node => [node.id, node]));
  
  // (수정) edge.type === 'codeFlow' 대신 edge.data?.flowType === 'codeFlow' 사용
  const codeEdges = edges.filter(edge => edge.data?.flowType === 'codeFlow');
  const edgeMap = new Map(codeEdges.map(edge => [edge.source, edge]));
  
  const startNode = nodes.find(n => n.type === 'input');
  if (!startNode) {
    console.log("[LOG]   ➡️ compileFlow (V4.1): 시작 노드를 찾을 수 없습니다.");
    return []; 
  }

  const sortedNodes: FlowNode[] = [];
  let currentNode: FlowNode | undefined = startNode;
  while (currentNode) {
    sortedNodes.push(currentNode);
    const nextEdge = edgeMap.get(currentNode.id);
    if (!nextEdge) break;
    currentNode = nodeMap.get(nextEdge.target);
  }
  
  console.log(`[LOG]   ➡️ compileFlow (V4.1): 노드 정렬 완료 (${sortedNodes.length}개).`);
  return sortedNodes;
};

/**
 * (V4) Python 코드 생성기 (수정)
 * 'edge.type' 대신 'edge.data.flowType'을 기준으로 필터링합니다.
 */
const generatePythonCode = (sortedNodes: FlowNode[], allEdges: FlowEdge[]): string => {
  console.log("[LOG]   ➡️ generatePythonCode (V4.1): Python 코드 생성 시작...");
  if (sortedNodes.length === 0) {
    return '# 시작(input) 노드를 찾거나 노드를 연결해야 합니다.';
  }

  let pythonCode = '';
  const dataOutputs = new Map<string, string>();
  const dataConnections = new Map<string, string>();

  // (수정) edge.type === 'dataFlow' 대신 edge.data?.flowType === 'dataFlow' 사용
  const dataEdges = allEdges.filter(edge => edge.data?.flowType === 'dataFlow');
  for (const edge of dataEdges) {
    if (edge.target && edge.targetHandle) {
      dataConnections.set(`${edge.target}/${edge.targetHandle}`, edge.source);
    }
  }

  /**
   * 템플릿의 플레이스홀더(input_1 등)를 실제 Python 변수명으로 치환하는 헬퍼 함수
   */
  const resolveInputs = (node: FlowNode, template: string): string => {
    let resolvedTemplate = template;
    const placeholders = template.match(/input_\d+/g) || [];
    
    for (const placeholder of placeholders) {
      const handleId = `data_in_${placeholder.split('_')[1]}`;
      const sourceNodeId = dataConnections.get(`${node.id}/${handleId}`);
      
      if (sourceNodeId) {
        const inputVarName = dataOutputs.get(sourceNodeId);
        if (inputVarName) {
          resolvedTemplate = resolvedTemplate.replace(placeholder, inputVarName);
        } else {
          throw new Error(`데이터 연결 오류: 노드 ${sourceNodeId}가 데이터 출력(data_out)을 제공하지 않습니다.`);
        }
      } else {
        throw new Error(`데이터 누락: 노드 ${node.id}의 ${placeholder} 입력이 비어있습니다.`);
      }
    }
    return resolvedTemplate;
  };

  try {
    for (const node of sortedNodes) {
      let lineOfCode = '';
      switch (node.type) {
        case 'input':
          continue; 

        case 'variableNode':
          lineOfCode = `${node.data.varName || 'var'} = ${node.data.value || 'None'}`;
          dataOutputs.set(node.id, node.data.varName || 'var');
          break;
        
        case 'operationNode':
          const resolvedExpression = resolveInputs(node, node.data.expression || '');
          lineOfCode = `${node.data.outputVar || 'result'} = ${resolvedExpression}`;
          dataOutputs.set(node.id, node.data.outputVar || 'result');
          break;
        
        case 'printNode':
          const resolvedPrintExpression = resolveInputs(node, node.data.expression || '');
          lineOfCode = `print(${resolvedPrintExpression})`;
          break;
      }
      
      if (node.type !== 'input') {
        pythonCode += `${lineOfCode}\n`;
      }
    }
  } catch (error) {
    console.error("[LOG]   ➡️ generatePythonCode (V4.1): 코드 생성 중 오류 발생", error);
    return `# 코드 생성 중 오류가 발생했습니다:\n# ${error.message}`;
  }
  
  console.log("[LOG]   ➡️ generatePythonCode (V4.1): Python 코드 생성 완료.");
  return pythonCode.trim();
};


// --- React 컴포넌트 (변경 없음) ---
export default function EditorScreen() {
  const webviewRef = useRef<WebViewType>(null);

  /**
   * '결과 확인' 버튼 클릭 시 실행되는 함수
   */
  const runSimulation = (flowData: { nodes: FlowNode[], edges: FlowEdge[] }) => {
    console.log("[LOG] 📱 Native: 'RUN_CODE' 처리 시작...");
    const { nodes, edges } = flowData;

    const executionSteps = compileFlow(nodes, edges);
    if (executionSteps.length === 0) {
      Alert.alert("실행 오류", "실행할 노드가 없거나 시작 노드가 없습니다.");
      return;
    }

    const pythonCode = generatePythonCode(executionSteps, edges);
    console.log("Generated Python Code (V4.1):\n", pythonCode);

    webviewRef.current?.postMessage(JSON.stringify({
      type: 'EXECUTE_CODE',
      payload: { code: pythonCode },
    }));
  };

  /**
   * WebView로부터 메시지를 수신했을 때 호출되는 이벤트 핸들러
   */
  const handleMessage = (event: WebViewMessageEvent) => {
    console.log("[LOG] 📱 Native: 메시지 수신 시도."); 
    let data;
    try {
      data = JSON.parse(event.nativeEvent.data);
      console.log(`[LOG] 📱 Native: '${data.type}' 메시지 수신 완료.`); 
    } catch (e) {
      console.error("[LOG] 📱 Native: 수신한 메시지 파싱 실패.", event.nativeEvent.data); 
      return;
    }

    if (data.type === 'RUN_CODE') {
      runSimulation(data.payload);
    } else if (data.type === 'REQUEST_PREVIEW') {
      console.log("[LOG] 📱 Native: 'REQUEST_PREVIEW' 처리 시작..."); 
      const { nodes, edges } = data.payload;
      
      const sortedNodes = compileFlow(nodes, edges);
      const pythonCode = generatePythonCode(sortedNodes, edges);
      
      console.log(`[LOG] 💻 Native: 'EXECUTE_PREVIEW_CODE' 메시지 전송 (내용: ${pythonCode.replace(/\n/g, "\\n")})`);
      
      webviewRef.current?.postMessage(JSON.stringify({
        type: 'EXECUTE_PREVIEW_CODE',
        payload: { code: pythonCode },
      }));
    }
  };

  // --- 렌더링 (변경 없음) ---
  return (
    <SafeAreaView style={styles.container}>
      <WebView
        ref={webviewRef}
        source={{ uri: WEB_APP_URL }}
        onMessage={handleMessage}
        onError={(syntheticEvent) => {
          const { nativeEvent } = syntheticEvent;
          console.warn('WebView error: ', nativeEvent);
          Alert.alert('WebView Error', `Error loading URL: ${nativeEvent.description}`);
        }}
        userAgent="FlowCode-WebView"
        webviewDebuggingEnabled={true} 
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});

