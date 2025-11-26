// app/webview.tsx

import React, { useRef, useState } from "react";
import { Platform, View, ActivityIndicator, TouchableOpacity, Text, Alert, SafeAreaView } from "react-native";
import { WebView } from "react-native-webview";
import { useLocalSearchParams, useRouter } from "expo-router";
import { STAGES } from "./stagedata";

// [주의] 본인의 로컬 IP 주소로 변경하세요.
const BASE_URL = "http://10.20.33.6:5173/"; 

export default function WebScreen() {
  const router = useRouter();
  const webviewRef = useRef<WebView>(null);
  const { stage } = useLocalSearchParams();
  const stageId = Number(Array.isArray(stage) ? stage[0] : stage);
  const stageInfo = STAGES.find((s) => s.id === stageId);

  const url = stageId ? `${BASE_URL}?stage=${stageId}` : BASE_URL;

  // [기능 1] 웹뷰 로드 완료 시 테스트 케이스(데이터) 주입
  const handleLoadEnd = () => {
    if (!stageInfo?.testCases) return;
    
    // 주입 로그 (디버깅용)
    console.log(`[Native] Injecting Test Cases for Stage ${stageId}:`, stageInfo.testCases);

    const message = JSON.stringify({
      type: "SET_TEST_CASES",
      payload: stageInfo.testCases, 
    });
    webviewRef.current?.postMessage(message);
  };

  // [기능 2] 웹에서 온 결과 처리 (채점 판정)
  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      console.log("[Native] Received Message:", data);

      if (data.type === "JUDGE_RESULT") {
        const userOutputs: string[] = data.payload; // 웹이 보낸 실행 결과들
        const expectedAnswers = stageInfo?.answers || [];

        // 정답 비교 로직
        let isSuccess = true;
        let failIndex = -1;

        if (userOutputs.length !== expectedAnswers.length) {
            isSuccess = false;
        } else {
          for (let i = 0; i < expectedAnswers.length; i++) {
            const userOut = String(userOutputs[i]).trim();
            const answer = String(expectedAnswers[i]).trim();
            
            if (userOut !== answer) {
              isSuccess = false;
              failIndex = i;
              break;
            }
          }
        }

        if (isSuccess) {
          Alert.alert("🎉 정답입니다!", "모든 테스트 케이스를 통과했습니다.", [
            { text: "확인", onPress: () => router.back() }
          ]);
        } else {
          const failMsg = failIndex !== -1 
            ? `\n[Test Case ${failIndex + 1}]\n기대값: "${expectedAnswers[failIndex]}"\n내 결과: "${userOutputs[failIndex]}"`
            : "";
          
          Alert.alert("오답입니다 😭", `실행 결과가 정답과 다릅니다.${failMsg}`);
        }
      }
    } catch (e) {
      console.log("[Native] Message Error:", e);
    }
  };

  // [기능 3] 제출 버튼 핸들러
  const handleSubmit = () => {
    console.log("[Native] Requesting Judge...");
    // 웹에게 "채점 시작해(RUN_JUDGE)" 명령 전송
    webviewRef.current?.postMessage(JSON.stringify({ type: "RUN_JUDGE" }));
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#020617' }}>
      <View style={{ flex: 1 }}>
        {Platform.OS === "web" ? (
           <iframe src={url} style={{ width: "100%", height: "100%", border: "none" }} />
        ) : (
          <WebView
            ref={webviewRef}
            source={{ uri: url }}
            onLoadEnd={handleLoadEnd}
            onMessage={handleMessage}
            startInLoadingState
            renderLoading={() => (
              <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: '#020617' }}>
                <ActivityIndicator size="large" color="#6366f1" />
              </View>
            )}
            style={{ flex: 1, backgroundColor: 'transparent' }}
            // 안드로이드 텍스트 입력 이슈 방지 등을 위한 설정
            keyboardDisplayRequiresUserAction={false}
          />
        )}
      </View>
      
      {/* 하단 제출 버튼 */}
      {Platform.OS !== "web" && (
        <View style={{ padding: 15, backgroundColor: '#0f172a', borderTopWidth: 1, borderTopColor: '#1e293b' }}>
          <TouchableOpacity 
            onPress={handleSubmit}
            style={{ 
              backgroundColor: "#6366f1", 
              paddingVertical: 15, 
              borderRadius: 12, 
              alignItems: 'center',
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.3,
              shadowRadius: 3,
              elevation: 5
            }}
          >
            <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18 }}>
              🚀 제출 및 채점하기
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}