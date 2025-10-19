import React, { useRef } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context'
import { WebView } from 'react-native-webview';
import type { WebViewMessageEvent } from 'react-native-webview';
import { useLocalSearchParams, useNavigation } from "expo-router";
import { useEffect, useMemo } from "react";


// ⚠️ 중요: 본인 PC의 IP 주소로 변경하세요!
const WEB_APP_URL = 'http://172.30.1.14:5173';

// npx expo start --tunnel

export default function EditorScreen() {
  const webviewRef = useRef<WebView>(null);
  const { stageId } = useLocalSearchParams<{ stageId?: string }>();
  const navigation = useNavigation();
  useEffect(() => {
  navigation.setOptions({
    title: stageId ? `스테이지 ${stageId} · 코딩 에디터` : "코딩 에디터",
  });
}, [navigation, stageId]);


  const urlToLoad = useMemo(() => {
  if (!stageId) return WEB_APP_URL;           // 기존 상수 그대로 사용
  const sep = WEB_APP_URL.includes("?") ? "&" : "?";
  return `${WEB_APP_URL}${sep}stage=${encodeURIComponent(stageId)}`;
}, [stageId]);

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
  source={{ uri: urlToLoad }}   // ← WEB_APP_URL 대신 urlToLoad 사용
  onMessage={handleMessage}
  userAgent="FlowCode-WebView"
  />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});