import React, { useRef } from "react";
import { Platform, View, ActivityIndicator, Alert } from "react-native";
import { WebView } from "react-native-webview";
import { useLocalSearchParams } from "expo-router";

// ⚠️ 본인의 PC IP 주소 확인 (예: http://192.168.0.x:5173/)
const BASE_URL = "http://172.30.1.21:5173/"; 

export default function WebScreen() {
  const { stage } = useLocalSearchParams();
  const stageParam = Array.isArray(stage) ? stage[0] : stage;
  const url = stageParam != null ? `${BASE_URL}?stage=${stageParam}` : BASE_URL;

  const webViewRef = useRef<WebView>(null);

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      console.log("📨 [App] Received:", data);

      // 1. 웹이 준비되었다고 신호를 보내면 -> 테스트 시작 (핑)
      if (data.type === "WEB_READY") {
        console.log("🚀 [App] Web is ready. Sending BRIDGE_TEST...");
        webViewRef.current?.postMessage(JSON.stringify({ type: "BRIDGE_TEST" }));
      }

      // 2. 웹이 테스트 메시지를 잘 받고 답장하면 -> 성공 (퐁)
      if (data.type === "BRIDGE_OK") {
        Alert.alert("연결 성공! 🎉", "양방향 통신이 확인되었습니다.\n이제 제출 로직을 구현하세요.");
      }

    } catch (e) {
      console.log("[Web Log]", event.nativeEvent.data);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <WebView
        ref={webViewRef}
        source={{ uri: url }}
        onMessage={handleMessage} 
        // onLoadEnd는 이제 메시지 전송용으로 쓰지 않음 (웹이 먼저 말을 걸기 때문)
        javaScriptEnabled={true}
        startInLoadingState
        renderLoading={() => (
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#020617" }}>
            <ActivityIndicator size="large" color="#6366f1" />
          </View>
        )}
      />
    </View>
  );
}