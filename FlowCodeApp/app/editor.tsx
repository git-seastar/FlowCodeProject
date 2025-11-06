/**
 * @file editor.tsx
 * @description (V6 - 'IDE 모델' 리팩토링)
 * 1. 'REQUEST_PREVIEW' 메시지 핸들러를 제거합니다.
 * 2. 'RUN_CODE'는 즉시 실행(Python 코드 전송)하도록 수정합니다.
 * 3. 'START_DEBUG'를 새로 추가하여, 하이라이트 및 단계별 출력을 처리하는
 * 'runSimulation' (시뮬레이션) 로직을 실행합니다.
 */
import React, { useRef } from 'react';
import { SafeAreaView, StyleSheet, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import type { WebView as WebViewType, WebViewMessageEvent } from 'react-native-webview';

// --- 타입 정의 (V5와 동일) ---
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
const WEB_APP_URL = 'http://192.168.1.5:5173'; // 예시 IP

// --- 핵심 로직: V6 컴파일러 ---
// (V5.6의 compileFlow, generatePythonCode, 헬퍼 함수들은 변경 없이 그대로 사용됩니다.)

/**
 * (V5.6) 'codeFlow' 엣지만을 따라가며 실행 순서를 정렬합니다.
 */
const compileFlow = (nodes: FlowNode[], edges: FlowEdge[]): FlowNode[] => {
  console.log("[LOG]   ➡️ compileFlow (V5.6): 컴파일 시작...");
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
  console.log(`[LOG]   ➡️ compileFlow (V5.6): 노드 정렬 완료 (${sortedNodes.length}개).`);
  return sortedNodes;
};

/**
 * (V5.6) Python 코드 생성기 (Two-Pass + 재귀 로직)
 */
const generatePythonCode = (nodes: FlowNode[], allEdges: FlowEdge[]): string => {
  console.log("[LOG]   ➡️ generatePythonCode (V5.6): Python 코드 생성 시작...");
  
  const sortedNodes = compileFlow(nodes, allEdges); 
  if (sortedNodes.length === 0) {
    return '# 시작(input) 노드를 찾거나 노드를 연결해야 합니다.';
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
        // 데이터가 연결되지 않은 입력은 일단 그대로 둡니다 (오류 대신).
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
  } catch (error) {
    console.error("[LOG]   ➡️ generatePythonCode (V5.6): 1st Pass 오류", error);
    return `# 데이터 맵 생성 중 오류가 발생했습니다:\n# ${error.message}`;
  }
  
  const buildCodeRecursive = (currentNode: FlowNode, indentLevel: number): string => {
    if (!currentNode) return "";
    let pythonCode = "";
    const indent = "  ".repeat(indentLevel);

    switch (currentNode.type) {
      case 'input':
        break; 
      case 'variableNode':
        const varName = currentNode.data.varName || 'var';
        const lineOfCodeVar = `${varName} = ${currentNode.data.value || 'None'}`;
        pythonCode += `${indent}${lineOfCodeVar}\n`;
        break;
      case 'operationNode':
        const outputVar = currentNode.data.outputVar || 'result';
        const expression = resolveInputs(currentNode, currentNode.data.expression || '');
        const lineOfCodeOp = `${outputVar} = ${expression}`;
        pythonCode += `${indent}${lineOfCodeOp}\n`;
        break;
      case 'printNode':
        const printExpression = resolveInputs(currentNode, currentNode.data.expression || '');
        const lineOfCodePrint = `print(${printExpression})`;
        pythonCode += `${indent}${lineOfCodePrint}\n`;
        break;
      case 'ifNode':
        const condition = resolveInputs(currentNode, currentNode.data.condition || 'True');
        const lineOfCodeIf = `if ${condition}:`;
        pythonCode += `${indent}${lineOfCodeIf}\n`;
        const trueNode = getNextNode(currentNode.id, 'code_out_true');
        if (trueNode) {
          pythonCode += buildCodeRecursive(trueNode, indentLevel + 1);
        } else {
          pythonCode += `${indent}  pass\n`;
        }
        const falseNode = getNextNode(currentNode.id, 'code_out_false');
        if (falseNode) {
          pythonCode += `${indent}else:\n`;
          pythonCode += buildCodeRecursive(falseNode, indentLevel + 1);
        }
        break;
      default:
        break;
    }

    let nextNode: FlowNode | undefined;
    if (currentNode.type === 'ifNode') {
      nextNode = getNextNode(currentNode.id, 'code_out_join');
    } else if (currentNode.type !== 'input') {
      nextNode = getNextNode(currentNode.id, 'code_out');
    } else {
      nextNode = getNextNode(currentNode.id, 'code_out');
    }
    
    if (nextNode) {
      pythonCode += buildCodeRecursive(nextNode, indentLevel);
    }
    return pythonCode;
  };

  try {
    const startNode = nodes.find(n => n.type === 'input');
    if (!startNode) {
      return '# 시작(input) 노드를 찾거나 노드를 연결해야 합니다.';
    }
    return buildCodeRecursive(startNode, 0).trim();
  } catch (error) {
    console.error("[LOG]   ➡️ generatePythonCode (V5.6): 2nd Pass 오류", error);
    return `# 코드 생성 중 오류가 발생했습니다:\n# ${error.message}`;
  }
};


// --- React 컴포넌트 (V6) ---
export default function EditorScreen() {
  const webviewRef = useRef<WebViewType>(null);

  /**
   * (V6) "▶️ 실행 (Run)" 버튼 클릭 시 실행되는 함수
   * 컴파일 후, Python 코드만 즉시 웹으로 전송합니다.
   */
  const runCode = (flowData: { nodes: FlowNode[], edges: FlowEdge[] }) => {
    console.log("[LOG] 📱 Native: 'RUN_CODE' 처리 시작 (즉시 실행)...");
    const { nodes, edges } = flowData;

    const pythonCode = generatePythonCode(nodes, edges);
    console.log("Generated Python Code (V6-Run):\n", pythonCode);

    if (pythonCode.startsWith('#')) {
      // 컴파일 오류 시, 웹으로 오류 메시지를 보냅니다.
      webviewRef.current?.postMessage(JSON.stringify({
        type: 'EXECUTE_CODE',
        payload: { code: pythonCode }, // 웹이 이 오류를 받아서 콘솔에 표시
      }));
      return;
    }

    // 성공 시, Python 코드를 담아 'EXECUTE_CODE' 명령을 보냅니다.
    webviewRef.current?.postMessage(JSON.stringify({
      type: 'EXECUTE_CODE',
      payload: { code: pythonCode },
    }));
  };

  /**
   * (V6) "🐞 디버그 (Debug)" 버튼 클릭 시 실행되는 함수
   * 'compileFlow'를 사용하여, 한 단계씩 하이라이트/출력 메시지를 보냅니다.
   */
  const runSimulation = (flowData: { nodes: FlowNode[], edges: FlowEdge[] }) => {
    console.log("[LOG] 📱 Native: 'START_DEBUG' 처리 시작 (시뮬레이션)...");
    const { nodes, edges } = flowData;
    
    // 1. 실행 순서부터 가져옵니다.
    const executionSteps = compileFlow(nodes, edges);
    if (executionSteps.length === 0) {
      Alert.alert("실행 오류", "실행할 노드가 없거나 시작 노드가 없습니다.");
      webviewRef.current?.postMessage(JSON.stringify({ type: 'DEBUG_COMPLETE' }));
      return;
    }

    // 2. 전체 코드를 미리 생성하여 문법 오류 등을 체크합니다.
    const fullPythonCode = generatePythonCode(nodes, edges);
    if (fullPythonCode.startsWith('#')) {
      Alert.alert("컴파일 오류", fullPythonCode);
      webviewRef.current?.postMessage(JSON.stringify({ type: 'DEBUG_COMPLETE' }));
      return;
    }

    // 3. (V6) 각 단계를 순회하며 하이라이트 및 부분 출력을 보냅니다.
    executionSteps.forEach((step, index) => {
      setTimeout(() => {
        // 3-1. 하이라이트 명령
        webviewRef.current?.postMessage(JSON.stringify({
          type: 'HIGHLIGHT_NODE',
          payload: { nodeId: step.id },
        }));
        
        // 3-2. (V6) 'printNode'일 경우, "부분" 코드를 생성하여 실행 결과를 미리 보냅니다.
        if (step.type === 'printNode') {
          // 'print' 노드까지의 코드만 잘라서 컴파일합니다.
          const partialSteps = executionSteps.slice(0, index + 1);
          const partialCode = generatePythonCode(nodes, edges)
                              .split('\n')
                              .slice(0, partialSteps.length -1) // 'input' 제외
                              .join('\n'); 
          
          // (참고) 이 방식은 비효율적입니다.
          // 더 좋은 방식은 'print(result)'의 'result' 값을 네이티브가 직접 찾는 것입니다.
          // 여기서는 'APPEND_OUTPUT' 메시지를 생성하는 것으로 단순화합니다.
          // (V6.1) 더 단순한 방식: 'print' 노드 라벨을 그냥 보냅니다.
          webviewRef.current?.postMessage(JSON.stringify({
            type: 'APPEND_OUTPUT',
            payload: { line: `(실행) ${step.data.expression || '...'}` },
          }));
        }

        // 3-3. 마지막 단계일 경우, 디버그 종료 신호를 보냅니다.
        if (index === executionSteps.length - 1) {
          webviewRef.current?.postMessage(JSON.stringify({
            type: 'DEBUG_COMPLETE',
          }));
        }
      }, index * 1000); // 1초 간격
    });
  };

  /**
   * (V6) WebView로부터 메시지를 수신했을 때 호출되는 이벤트 핸들러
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

    switch (data.type) {
      case 'RUN_CODE':
        runCode(data.payload);
        break;
      case 'START_DEBUG':
        runSimulation(data.payload);
        break;
      // (제거) 'REQUEST_PREVIEW'는 더 이상 사용하지 않습니다.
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