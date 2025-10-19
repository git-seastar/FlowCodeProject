/**
 * @file editor.tsx
 * @description WebView를 통해 React Flow 웹 에디터를 렌더링하고,
 * 웹에서 받은 노드 데이터를 실제 Python 코드로 변환하는 로직을 관리합니다.
 */
import React, { useRef } from 'react';
import { StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import type { WebView as WebViewType, WebViewMessageEvent } from 'react-native-webview';

// --- 타입 정의 ---
interface FlowNode {
  id: string;
  type?: string;
  data: { label?: string };
}
interface FlowEdge {
  source: string;
  target: string;
}

// --- 상수 정의 ---
// ⚠️ 중요: 개발 환경에 맞는 본인 PC의 IP 주소로 반드시 변경해야 합니다!
const WEB_APP_URL = 'http://172.30.1.20:5173'; 

// --- 핵심 로직: 컴파일러 및 코드 생성기 ---

/**
 * 컴파일러 함수: 순서 없는 노드와 엣지 데이터를 받아 실행 순서대로 정렬합니다. (이전과 동일)
 */
const compileFlow = (nodes: FlowNode[], edges: FlowEdge[]): FlowNode[] => {
  if (nodes.length === 0) return [];
  const nodeMap = new Map(nodes.map(node => [node.id, node]));
  const edgeMap = new Map(edges.map(edge => [edge.source, edge]));
  const startNode = nodes.find(n => n.type === 'input');
  if (!startNode) return []; 
  const sortedNodes: FlowNode[] = [];
  let currentNode: FlowNode | undefined = startNode;
  while (currentNode) {
    // 'input' 타입 노드는 실제 코드에 포함시키지 않습니다.
    if (currentNode.type !== 'input') {
      sortedNodes.push(currentNode);
    }
    const nextEdge = edgeMap.get(currentNode.id);
    if (!nextEdge) break;
    currentNode = nodeMap.get(nextEdge.target);
  }
  return sortedNodes;
};

/**
 * (새로운 기능) Python 코드 생성기: 정렬된 노드를 실제 Python 코드 문자열로 변환합니다.
 * @param {FlowNode[]} sortedNodes - compileFlow 함수를 통해 정렬된 노드 배열
 * @returns {string} 실행 가능한 Python 코드 문자열
 */
const generatePythonCode = (sortedNodes: FlowNode[]): string => {
  if (sortedNodes.length === 0) return '# 실행할 노드가 없습니다.';

  // 각 노드의 라벨을 코드 한 줄로 변환하여 배열에 저장합니다.
  const codeLines = sortedNodes.map(node => {
    const label = node.data.label || '';
    // 노드 타입에 따라 다른 전처리가 필요할 수 있지만, 지금은 라벨을 그대로 사용합니다.
    // (예: variableNode, operationNode, printNode 모두 label이 유효한 Python 코드라고 가정)
    return label;
  });

  // 배열의 각 줄을 개행 문자(\n)로 합쳐 하나의 코드 문자열로 만듭니다.
  return codeLines.join('\n');
};


// --- React 컴포넌트 ---
export default function EditorScreen() {
  const webviewRef = useRef<WebViewType>(null);

  /**
   * '결과 확인' 버튼 클릭 시 실행되는 시뮬레이션 함수
   */
  const runSimulation = (flowData: { nodes: FlowNode[], edges: FlowEdge[] }) => {
    // 1. 실행 순서대로 노드를 정렬합니다.
    const executionSteps = compileFlow(flowData.nodes, flowData.edges);
    if (executionSteps.length === 0) {
      Alert.alert("실행 오류", "실행할 노드가 없거나 시작 노드가 없습니다.");
      return;
    }

    // 2. 최종 실행될 Python 코드를 생성합니다.
    const finalCode = generatePythonCode(executionSteps);

    // 3. 각 단계별로 노드를 하이라이트합니다.
    executionSteps.forEach((step, index) => {
      setTimeout(() => {
        webviewRef.current?.postMessage(JSON.stringify({
          type: 'HIGHLIGHT_NODE',
          payload: { nodeId: step.id },
        }));

        // 4. 마지막 단계에서, 최종 결과로 '실행된 결과'가 아닌 '생성된 코드'를 보냅니다.
        //    (향후 이 코드를 Skulpt로 실행하고 그 결과를 보낼 수 있습니다.)
        if (index === executionSteps.length - 1) {
          webviewRef.current?.postMessage(JSON.stringify({
            type: 'SHOW_RESULT',
            payload: { output: finalCode },
          }));
        }
      }, index * 1000);
    });
  };

  /**
   * WebView로부터 메시지를 수신했을 때 호출되는 이벤트 핸들러
   */
  const handleMessage = (event: WebViewMessageEvent) => {
    const data = JSON.parse(event.nativeEvent.data);

    if (data.type === 'RUN_CODE') {
      runSimulation(data.payload);
    } else if (data.type === 'REQUEST_PREVIEW') {
      // 실시간 미리보기 요청을 받으면, 노드를 Python 코드로 변환하여 웹으로 보내줍니다.
      const sortedNodes = compileFlow(data.payload.nodes, data.payload.edges);
      const pythonCode = generatePythonCode(sortedNodes);
      
      webviewRef.current?.postMessage(JSON.stringify({
        type: 'UPDATE_PREVIEW',
        payload: { output: pythonCode }, // 이제 'output'은 실행 결과가 아닌 코드 자체입니다.
      }));
    }
  };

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
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});

