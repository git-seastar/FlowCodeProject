/**
 * @file editor.tsx
 * @description (V14.0 - 'Pull' 실행 로직)
 *
 * 변경 요약:
 * 1. [NEW] 'Pull' (요청/응답) 기반의 새 실행 로직을 도입합니다.
 * 2. [NEW] 'compiledCodeRef'를 추가하여, 컴파일된 코드를 웹이 요청할 때까지
 * 네이티브에 임시 저장합니다.
 * 3. [NEW] 'handleMessage'에 'REQUEST_COMPILATION' (컴파일 요청) 핸들러 추가:
 * - 웹으로부터 이 요청을 받으면, 코드를 컴파일합니다.
 * - 성공 시: 코드를 'compiledCodeRef'에 저장하고, 웹으로
 * 'COMPILATION_READY' (준비 완료) 신호를 보냅니다.
 * - 실패 시: 'RUN_ERROR'를 전송합니다. (V13.3 로직 계승)
 * 4. [NEW] 'handleMessage'에 'FETCH_EXECUTE_CODE' (코드 인출) 핸들러 추가:
 * - 웹으로부터 이 요청을 받으면, 'compiledCodeRef'에 저장된 코드를
 * 'EXECUTE_CODE' 메시지로 전송합니다.
 * 5. [REMOVED] 'RUN_CODE' 핸들러를 'REQUEST_COMPILATION'이 대체하므로 제거합니다.
 * 6. (V13.3)의 'REQUEST_CODE_PREVIEW' (미리보기) 로직은 동일하게 유지됩니다.
 */

import React, { useRef } from 'react';
import { SafeAreaView, StyleSheet, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import type { WebView as WebViewType, WebViewMessageEvent } from 'react-native-webview';

// --- 타입 정의 (변경 없음) ---
interface FlowNode {
  id: string;
  type?: string;
  data: { 
    label?: string; varName?: string; value?: any;
    outputVar?: string; expression?: string; condition?: string;
  };
}
interface FlowEdge {
  id: string;
  source: string; target: string; type?: string;
  sourceHandle?: string; targetHandle?: string;
  data?: { flowType: string; };
}

// ⚠️ 중요: IP 주소를 확인하세요!
const WEB_APP_URL = 'http://172.30.1.21:5173'; // 예시 IP

// --- 핵심 로직: V11 JavaScript 트랜스파일러 (V13.3과 동일) ---
// ... (compileFlow, generateJavaScriptCode V13.3과 동일 - 생략)
const compileFlow = (nodes: FlowNode[], edges: FlowEdge[]): FlowNode[] => {
  console.log("[LOG]   ➡️ compileFlow (V11): 컴파일 시작...");
  if (nodes.length === 0) return [];
  const nodeMap = new Map(nodes.map(node => [node.id, node]));
  const codeEdges = edges.filter(edge => edge.data?.flowType === 'codeFlow');
  const edgeMap = new Map(codeEdges.map(edge => [edge.source, edge]));
  const startNode = nodes.find(n => n.type === 'input');
  if (!startNode) return []; 
  const sortedNodes: FlowNode[] = [];
  let currentNode: FlowNode | undefined = startNode;
  while (currentNode) {
    sortedNodes.push(currentNode);
    const nextEdge = edgeMap.get(currentNode.id);
    if (!nextEdge) break;
    currentNode = nodeMap.get(nextEdge.target);
  }
  console.log(`[LOG]   ➡️ compileFlow (V11): 노드 정렬 완료 (${sortedNodes.length}개).`);
  return sortedNodes;
};

const generateJavaScriptCode = (nodes: FlowNode[], allEdges: FlowEdge[]): string => {
  console.log("[LOG]   ➡️ generateJavaScriptCode (V11): JS 코드 생성 시작...");
  
  const sortedNodes = compileFlow(nodes, allEdges); 
  if (sortedNodes.length === 0) {
    return '// 시작(input) 노드를 찾거나 노드를 연결해야 합니다.';
  }

  const nodeMap = new Map(nodes.map(node => [node.id, node]));
  const dataOutputs = new Map<string, string>(); 
  const dataConnections = new Map<string, string>(); 
  const dataEdges = allEdges.filter(edge => edge.data?.flowType === 'dataFlow');
  for (const edge of dataEdges) {
    if (edge.target && edge.targetHandle) {
      dataConnections.set(`${edge.target}/${edge.targetHandle}`, edge.source);
    }
  }

  const codeEdgesBySource = new Map<string, FlowEdge[]>();
  const codeEdges = allEdges.filter(edge => edge.data?.flowType === 'codeFlow');
  for (const edge of codeEdges) {
    if (!codeEdgesBySource.has(edge.source)) {
      codeEdgesBySource.set(edge.source, []);
    }
    codeEdgesBySource.get(edge.source)!.push(edge);
  }

  const getNextNode = (sourceNodeId: string, sourceHandle: string): FlowNode | undefined => {
    const edges = codeEdgesBySource.get(sourceNodeId);
    if (!edges) return undefined;
    const edge = edges.find(e => e.sourceHandle === sourceHandle);
    if (!edge) return undefined;
    return nodeMap.get(edge.target);
  };
  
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
        resolvedTemplate = resolvedTemplate.replace(placeholder, 'undefined');
      }
    }
    return resolvedTemplate;
  };

  try {
    for (const node of nodes) {
      if (node.type === 'variableNode') {
        const varName = node.data.varName || 'var';
        dataOutputs.set(node.id, varName);
      } else if (node.type === 'operationNode') {
        const outputVar = node.data.outputVar || 'result';
        dataOutputs.set(node.id, outputVar);
      }
    }
  } catch (error: any) {
    console.error("[LOG]   ➡️ generateJavaScriptCode (V11): 1st Pass 오류", error);
    return `// 데이터 맵 생성 중 오류가 발생했습니다:\n// ${error.message}`;
  }
  
  const buildCodeRecursive = (currentNode: FlowNode): string => {
    if (!currentNode) return "";
    let jsCode = ""; 

    switch (currentNode.type) {
      case 'input':
        break; 
      
      case 'variableNode':
        jsCode += `let ${currentNode.data.varName || 'var'} = ${currentNode.data.value || 'null'};\n`;
        break;
      
      case 'operationNode':
        const outputVar = currentNode.data.outputVar || 'result';
        const expression = resolveInputs(currentNode, currentNode.data.expression || '');
        jsCode += `let ${outputVar} = ${expression};\n`;
        break;
      
      case 'printNode':
        const printExpression = resolveInputs(currentNode, currentNode.data.expression || '');
        jsCode += `__output.push(${printExpression});\n`;
        break;

      case 'ifNode':
        const condition = resolveInputs(currentNode, currentNode.data.condition || 'true');
        jsCode += `if (${condition}) {\n`;
        const trueNode = getNextNode(currentNode.id, 'code_out_true');
        if (trueNode) jsCode += buildCodeRecursive(trueNode);
        const falseNode = getNextNode(currentNode.id, 'code_out_false');
        if (falseNode) {
          jsCode += `} else {\n`;
          jsCode += buildCodeRecursive(falseNode);
        }
        jsCode += `}\n`;
        break;
      
      default:
        break;
    }

    let nextNode: FlowNode | undefined;
    if (currentNode.type === 'ifNode') {
      nextNode = getNextNode(currentNode.id, 'code_out_join');
    } else {
      nextNode = getNextNode(currentNode.id, 'code_out');
    }
    
    if (nextNode) jsCode += buildCodeRecursive(nextNode);
    return jsCode;
  };

  try {
    const startNode = nodes.find(n => n.type === 'input');
    if (!startNode) {
      return '// 시작(input) 노드를 찾거나 노드를 연결해야 합니다.';
    }
    return buildCodeRecursive(startNode).trim();
  } catch (error: any) {
    console.error("[LOG]   ➡️ generateJavaScriptCode (V11): 2nd Pass 오류", error);
    return `// 코드 생성 중 오류가 발생했습니다:\n// ${error.message}`;
  }
};

// --- React 컴포넌트 (V14.0 - 'Pull' 로직) ---
export default function EditorScreen() {
  const webviewRef = useRef<WebViewType>(null);
  
  // [NEW V14.0] 컴파일된 코드를 웹이 요청할 때까지 임시 저장하는 Ref
  const compiledCodeRef = useRef<string | null>(null);

  // [NEW V14.0] 'REQUEST_COMPILATION' (컴파일 요청) 처리
  const handleCompilationRequest = (flowData: { nodes: FlowNode[], edges: FlowEdge[] }) => {
    console.log("[LOG] 📱 Native (V14.0): 1. 'REQUEST_COMPILATION' 수신. 컴파일 시작.");
    const { nodes, edges } = flowData;
    const jsCode = generateJavaScriptCode(nodes, edges);
    console.log("Generated JavaScript Code (V11):\n", jsCode);

    // [MODIFIED V14.0] 컴파일 오류 감지 (V13.3 로직 계승)
    if (jsCode.trim().startsWith('//')) {
      console.log("[LOG] 📱 Native (V14.0): 컴파일 오류 감지. 'RUN_ERROR' 전송 시도.");
      compiledCodeRef.current = null; // 저장된 코드 비우기
      webviewRef.current?.postMessage(JSON.stringify({
        type: 'RUN_ERROR',
        payload: { message: jsCode },
      }));
    } else {
      // [NEW V14.0] 컴파일 성공 시
      console.log("[LOG] 📱 Native (V14.0): 2. 컴파일 성공. 코드 임시 저장. 'COMPILATION_READY' 전송 시도.");
      // 코드를 Ref에 임시 저장
      compiledCodeRef.current = jsCode;
      // 웹에게 코드가 준비되었다고 알림
      webviewRef.current?.postMessage(JSON.stringify({
        type: 'COMPILATION_READY',
      }));
    }
  };

  // 'REQUEST_CODE_PREVIEW' 메시지 처리 (V13.3과 동일)
  const requestCodePreview = (flowData: { nodes: FlowNode[], edges: FlowEdge[] }) => {
    console.log("[LOG] 📱 Native: 'REQUEST_CODE_PREVIEW' (미리보기) 처리 시작...");
    const { nodes, edges } = flowData;
    const jsCode = generateJavaScriptCode(nodes, edges);
    
    console.log("[LOG] 📱 Native (V14.0): 5. 'CODE_PREVIEW_RESULT' 전송 시도.");
    webviewRef.current?.postMessage(JSON.stringify({
        type: 'CODE_PREVIEW_RESULT',
        payload: { code: jsCode }
    }));
  };

  // [MODIFIED V14.0] 메시지 핸들러
  const handleMessage = (event: WebViewMessageEvent) => {
    console.log("[LOG] 📱 Native (V14.0): 2. 웹으로부터 메시지 수신! (Raw):", event.nativeEvent.data);
    let data;
    try {
      data = JSON.parse(event.nativeEvent.data);
      console.log(`[LOG] 📱 Native: '${data.type}' 메시지 수신 완료.`);
    } catch (e) {
      console.error("[LOG] 📱 Native: 수신한 메시지 파싱 실패.", event.nativeEvent.data);
      return;
    }

    switch (data.type) {
      // 1. '미리보기' 요청 (변경 없음)
      case 'REQUEST_CODE_PREVIEW':
        console.log("[LOG] 📱 Native (V14.0): 4. 'REQUEST_CODE_PREVIEW' 수신. 컴파일 시작.");
        requestCodePreview(data.payload);
        break;

      // [NEW V14.0] 2. 웹에서 '실행' 버튼을 누름 (컴파일 요청)
      case 'REQUEST_COMPILATION':
        handleCompilationRequest(data.payload);
        break;

      // [NEW V14.0] 4. 웹이 준비된 코드를 인출 요청
      case 'FETCH_EXECUTE_CODE':
        console.log("[LOG] 📱 Native (V14.0): 4. 'FETCH_EXECUTE_CODE' 수신.");
        if (compiledCodeRef.current) {
          console.log("[LOG] 📱 Native (V14.0): 5. 'EXECUTE_CODE'로 저장된 코드 전송 시도.");
          webviewRef.current?.postMessage(JSON.stringify({
            type: 'EXECUTE_CODE',
            payload: { code: compiledCodeRef.current },
          }));
          compiledCodeRef.current = null; // 사용 후 비우기
        } else {
          console.error("[LOG] 📱 Native (V14.0): 오류: 웹이 코드를 요청했으나, 저장된 코드가 없습니다.");
          // (선택) 이 경우, 웹으로 오류 메시지를 다시 보낼 수 있습니다.
          webviewRef.current?.postMessage(JSON.stringify({
            type: 'RUN_ERROR',
            payload: { message: "네이티브 오류: 'FETCH_EXECUTE_CODE' 실패 (저장된 코드 없음)" },
          }));
        }
        break;

      // [REMOVED V14.0] 'RUN_CODE' 핸들러 제거됨
    }
  };

  // 웹뷰 로드 완료 핸들러 (V13.3과 동일)
  const handleLoadEnd = () => {
    console.log("[LOG] 📱 Native (V14.0): 1. WebView 로드 완료. 'NATIVE_IS_READY' 전송 시도...");
    webviewRef.current?.postMessage(JSON.stringify({ type: 'NATIVE_IS_READY' }));
  };

  return (
    <SafeAreaView style={styles.container}>
      <WebView
        ref={webviewRef}
        source={{ uri: WEB_APP_URL }}
        onMessage={handleMessage}
        onLoadEnd={handleLoadEnd}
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