import React, { useRef } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context'
import { WebView } from 'react-native-webview';
import type { WebViewMessageEvent } from 'react-native-webview';

// ⚠️ 중요: 본인 PC의 IP 주소로 변경하세요!
const WEB_APP_URL = 'http://192.168.152.1:5173'; 

// npx expo start --tunnel

export default function EditorScreen() {
  const webviewRef = useRef<WebView>(null);

  // 가상의 컴파일러 및 시뮬레이션 함수
  const runSimulation = (flowData: any) => {
    console.log('Received Flow Data:', flowData);
    // 실제로는 flowData.nodes와 flowData.edges를 분석하여 실행 순서를 만듭니다.
    const executionSteps = [
      { nodeId: '1', result: null },
      { nodeId: '2', result: null },
      { nodeId: '3', result: 'Hello FlowCode!' },
    ];

    executionSteps.forEach((step, index) => {
      setTimeout(() => {
        // 1. 현재 실행 중인 노드 하이라이트 명령을 웹으로 전송
        webviewRef.current?.postMessage(JSON.stringify({
          type: 'HIGHLIGHT_NODE',
          payload: { nodeId: step.nodeId },
        }));

        // 2. 마지막 단계라면 최종 결과 전송
        if (index === executionSteps.length - 1) {
          webviewRef.current?.postMessage(JSON.stringify({
            type: 'SHOW_RESULT',
            payload: { output: step.result },
          }));
        }
      }, index * 1000); // 1초 간격으로 실행
    });
  };

  // 웹으로부터 메시지를 수신하는 핸들러
  const handleMessage = (event: WebViewMessageEvent) => {
    const data = JSON.parse(event.nativeEvent.data);
    if (data.type === 'RUN_CODE') {
      runSimulation(data.payload);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <WebView
        ref={webviewRef}
        source={{ uri: WEB_APP_URL }}
        onMessage={handleMessage}
        // 디버깅을 위해 userAgent를 설정하면 chrome://inspect에서 쉽게 찾을 수 있습니다.
        userAgent="FlowCode-WebView"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});