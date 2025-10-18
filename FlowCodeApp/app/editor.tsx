import React, { useRef } from 'react';
import { StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import type { WebViewMessageEvent } from 'react-native-webview';

// 웹에서 전달받을 Node와 Edge 데이터의 타입을 정의합니다.
interface FlowNode {
  id: string;
  type?: string;
  data: { label?: string };
}
interface FlowEdge {
  source: string;
  target: string;
}

// ⚠️ 중요: 본인 PC의 IP 주소로 변경해야 합니다, 실행에는 npx expo start --tunnel 사용
const WEB_APP_URL = 'https://192.168.37.1:5173/'; 

/**
 * 컴파일러 함수: 순서 없는 노드와 엣지 데이터를 받아 실행 순서대로 정렬합니다.
 * @param nodes React Flow의 노드 배열
 * @param edges React Flow의 엣지 배열
 * @returns 실행 순서대로 정렬된 노드 배열
 */
const compileFlow = (nodes: FlowNode[], edges: FlowEdge[]): FlowNode[] => {
  if (nodes.length === 0) return [];

  // 빠른 조회를 위해 배열을 Map으로 변환합니다. (성능 최적화)
  const nodeMap = new Map(nodes.map(node => [node.id, node]));
  const edgeMap = new Map(edges.map(edge => [edge.source, edge]));
  
  // 실행 시작점이 될 'input' 타입의 노드를 찾습니다.
  const startNode = nodes.find(n => n.type === 'input');
  if (!startNode) return []; 

  const sortedNodes: FlowNode[] = [];
  let currentNode: FlowNode | undefined = startNode;

  // 시작 노드부터 엣지를 따라가며 실행 순서를 만듭니다. (그래프 순회)
  while (currentNode) {
    sortedNodes.push(currentNode);
    const nextEdge = edgeMap.get(currentNode.id);
    if (!nextEdge) break; // 다음 엣지가 없으면 종료
    
    currentNode = nodeMap.get(nextEdge.target);
  }
  
  return sortedNodes;
};

/**
 * 컴파일된 노드를 기반으로 최종 출력 값을 생성하는 가상 실행 함수
 */
const generateOutput = (sortedNodes: FlowNode[]): string => {
  if (sortedNodes.length === 0) return '';
  const lastNode = sortedNodes[sortedNodes.length - 1];
  
  // 마지막 노드가 'output' 타입일 경우, 해당 노드의 라벨을 결과로 반환합니다.
  if (lastNode && lastNode.type === 'output') {
    return lastNode.data.label || '출력 값 없음';
  }
  return '...'; // 실행 중이거나 출력 노드가 없을 때 표시될 텍스트
};

export default function EditorScreen() {
  // WebView 컴포넌트를 직접 제어하기 위해 ref를 생성합니다.
  const webviewRef = useRef<WebView>(null);

  // '결과 확인' 버튼을 눌렀을 때 실행되는 시뮬레이션 함수
  const runSimulation = (flowData: { nodes: FlowNode[], edges: FlowEdge[] }) => {
    const executionSteps = compileFlow(flowData.nodes, flowData.edges);
    if (executionSteps.length === 0) {
      Alert.alert("실행 오류", "실행할 노드가 없거나 시작 노드가 없습니다.");
      return;
    }

    // 각 단계를 1초 간격으로 실행하여 시각적 효과를 줍니다.
    executionSteps.forEach((step, index) => {
      setTimeout(() => {
        // 웹으로 'HIGHLIGHT_NODE' 메시지를 보내 특정 노드를 강조하라고 명령합니다.
        webviewRef.current?.postMessage(JSON.stringify({
          type: 'HIGHLIGHT_NODE',
          payload: { nodeId: step.id },
        }));

        // 마지막 단계일 경우, 최종 결과를 보내라고 명령합니다.
        if (index === executionSteps.length - 1) {
          const finalOutput = generateOutput(executionSteps);
          webviewRef.current?.postMessage(JSON.stringify({
            type: 'SHOW_RESULT',
            payload: { output: finalOutput },
          }));
        }
      }, index * 1000); // 1000ms = 1초
    });
  };

  // WebView로부터 메시지를 수신했을 때 호출되는 이벤트 핸들러
  const handleMessage = (event: WebViewMessageEvent) => {
    const data = JSON.parse(event.nativeEvent.data);

    // 메시지 타입에 따라 다른 작업을 수행합니다.
    if (data.type === 'RUN_CODE') {
      runSimulation(data.payload);
    } else if (data.type === 'REQUEST_PREVIEW') {
      const sortedNodes = compileFlow(data.payload.nodes, data.payload.edges);
      const output = generateOutput(sortedNodes);
      
      // 웹으로 'UPDATE_PREVIEW' 메시지를 보내 예상 결과를 업데이트하라고 명령합니다.
      webviewRef.current?.postMessage(JSON.stringify({
        type: 'UPDATE_PREVIEW',
        payload: { output },
      }));
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* WebView 컴포넌트가 웹 에디터를 렌더링합니다. */}
      <WebView
        ref={webviewRef}
        source={{ uri: WEB_APP_URL }} // 웹 프로젝트의 주소
        onMessage={handleMessage}      // 웹에서 메시지를 받을 때 호출할 함수 연결
        userAgent="FlowCode-WebView"   // 디버깅 시 식별을 위한 이름
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});