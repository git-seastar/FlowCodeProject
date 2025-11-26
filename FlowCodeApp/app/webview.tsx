import React, { useRef } from "react";
import { Platform, View, ActivityIndicator, Alert } from "react-native";
import { WebView } from "react-native-webview";
import { useLocalSearchParams, useRouter } from "expo-router"; // useRouter 추가
import { STAGES } from "./stagedata";

// ⚠️ 본인의 PC IP 주소 확인
const BASE_URL = "http://172.30.1.21:5173/"; 

export default function WebScreen() {
  const router = useRouter();
  const { stage } = useLocalSearchParams();
  const stageId = Number(Array.isArray(stage) ? stage[0] : stage);
  const info = STAGES.find((s) => s.id === stageId);
  
  const webViewRef = useRef<WebView>(null);

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      console.log("📨 [App] Received:", data.type);

      // 1. 웹이 준비됨 -> 문제 데이터(Test Cases) 전송
      if (data.type === "WEB_READY") {
        console.log("🚀 [App] Sending Test Cases...");
        const payload = info?.testCases || ["-1", "-1", "-1", "-1", "-1"];
        webViewRef.current?.postMessage(JSON.stringify({ 
          type: "INIT_TEST_CASES", 
          payload 
        }));
      }

      // 2. 웹에서 제출 결과 수신 -> 채점 로직
      if (data.type === "SUBMIT_RESULTS") {
        const userOutputs = data.payload as string[]; // 유저 답안 배열
        const correctAnswers = info?.answers || [];   // 정답 배열

        console.log("📝 User Outputs:", userOutputs);
        console.log("✅ Answers:", correctAnswers);

        // 정답 비교 (공백 제거 후 비교)
        const isCorrect = userOutputs.every((out, idx) => {
          const ans = correctAnswers[idx];
          // undefined 체크 및 공백 제거
          return String(out || "").trim() === String(ans || "").trim();
        });

        if (isCorrect) {
          Alert.alert("🎉 정답입니다!", "완벽하게 해결하셨군요.", [
            { text: "확인", onPress: () => router.back() } // 성공 시 뒤로가기
          ]);
        } else {
          Alert.alert("❌ 오답입니다", "결과가 예상과 다릅니다. 다시 시도해보세요.");
        }
      }

    } catch (e) {
      console.log("[Web Log]", event.nativeEvent.data);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <WebView
        ref={webViewRef}
        source={{ uri: `${BASE_URL}?stage=${stageId}` }}
        onMessage={handleMessage}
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