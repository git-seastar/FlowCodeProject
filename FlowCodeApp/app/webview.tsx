/**
 * @file app/webview.tsx
 * @description [수정] SafeAreaView 적용으로 노치 대응 + 기존 채점 로직 유지
 */
import React, { useRef } from "react";
import { Platform, View, ActivityIndicator, Alert } from "react-native";
import { WebView } from "react-native-webview";
import { useLocalSearchParams, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
// [추가] SafeAreaView import (react-native가 아닌 라이브러리에서 가져옴)
import { SafeAreaView } from "react-native-safe-area-context";
import { STAGES } from "./stagedata";

const BASE_URL = "http://172.30.1.21:5173/"; 

export default function WebScreen() {
  const router = useRouter();
  const { stage } = useLocalSearchParams();
  const stageId = Number(Array.isArray(stage) ? stage[0] : stage);
  const info = STAGES.find((s) => s.id === stageId);
  
  const webViewRef = useRef<WebView>(null);

  // 클리어 상태 저장
  const saveClearStatus = async () => {
    try {
      await AsyncStorage.setItem(`stage_clear_${stageId}`, "true");
      console.log(`💾 Stage ${stageId} Cleared! Saved to storage.`);
    } catch (e) {
      console.error("Failed to save clear status", e);
    }
  };

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);

      if (data.type === "WEB_READY") {
        const payload = info?.testCases || ["-1", "-1", "-1", "-1", "-1"];
        webViewRef.current?.postMessage(JSON.stringify({ type: "INIT_TEST_CASES", payload }));
      }

      if (data.type === "SUBMIT_RESULTS") {
        const userOutputs = data.payload as string[];
        const correctAnswers = info?.answers || [];

        const isCorrect = userOutputs.every((out, idx) => {
          const ans = correctAnswers[idx];
          return String(out || "").trim() === String(ans || "").trim();
        });

        if (isCorrect) {
          saveClearStatus().then(() => {
            Alert.alert("🎉 정답입니다!", "스테이지 클리어! 기록이 저장되었습니다.", [
              { text: "확인", onPress: () => router.back() }
            ]);
          });
        } else {
          Alert.alert("❌ 오답입니다", "다시 시도해보세요.");
        }
      }
    } catch (e) { /* ... */ }
  };

  // 웹(브라우저) 환경
  if (Platform.OS === "web") {
    return (
      <View style={{ flex: 1, backgroundColor: "#020617" }}>
        <iframe src={`${BASE_URL}?stage=${stageId}`} style={{ border: "none", width: "100%", height: "100%" }} />
      </View>
    );
  }

  // [수정] SafeAreaView로 감싸서 노치 영역 침범 방지
  // edges={['top', 'bottom']} 등을 사용하여 필요한 부분만 적용할 수도 있습니다.
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#020617" }}>
      <WebView
        ref={webViewRef}
        source={{ uri: `${BASE_URL}?stage=${stageId}` }}
        onMessage={handleMessage}
        javaScriptEnabled={true}
        startInLoadingState

        // 👇 [추가] iOS 제스처 충돌 방지 설정
        bounces={false}            // iOS 특유의 스크롤 바운스(고무줄) 효과 제거
        scrollEnabled={false}      // 웹뷰 자체 스크롤 비활성화 (React Flow가 내부 스크롤 처리)
        overScrollMode="never"     // 안드로이드 오버스크롤 효과 제거
        
        // (선택) 데이터 감지 비활성화 (전화번호 자동 링크 등 방지)
        dataDetectorTypes="none"

        renderLoading={() => (
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#020617" }}>
            <ActivityIndicator size="large" color="#6366f1" />
          </View>
        )}
      />
    </SafeAreaView>
  );
}