/**
 * @file app/_layout.tsx
 * @role 앱 기본 레이아웃 작성
 * @contributors
 *  - 이도헌 : 파일 전체
 */
import { Stack } from "expo-router";
import { useEffect } from "react";
import { Platform } from "react-native";
// [추가] 라이브러리 import
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function RootLayout() {
  useEffect(() => {
    if (Platform.OS === "web" && typeof document !== "undefined") {
      document.body.style.margin = "0";
      document.body.style.backgroundColor = "#020617";
    }
  }, []);

  return (
    // [수정] 최상위를 SafeAreaProvider로 감싸줍니다.
    <SafeAreaProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#020617" },
          headerTintColor: "#e5e7eb",
          headerTitleStyle: { fontSize: 16 },
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="tutorial" options={{ title: "튜토리얼" }} />
        <Stack.Screen name="stages" options={{ title: "스테이지 선택" }} />
        <Stack.Screen name="stage-detail" options={{ title: "스테이지 설명" }} />
        <Stack.Screen name="webview" options={{ headerShown: false }} />
      </Stack>
    </SafeAreaProvider>
  );
}