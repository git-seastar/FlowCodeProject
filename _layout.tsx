import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShadowVisible: false }}>
      <Stack.Screen name="index" options={{ title: "FlowCode " }} />
      <Stack.Screen name="stages/index" options={{ title: "스테이지 선택" }} />
      <Stack.Screen name="stages/[id]" options={{ title: "스테이지" }} />
      <Stack.Screen name="editor" options={{ title: "Flow Code" }} />
    </Stack>
  );
}
