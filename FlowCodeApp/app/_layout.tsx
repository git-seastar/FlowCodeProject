import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'FlowCode 메인' }} />
      <Stack.Screen name="editor" options={{ title: '코딩 에디터' }} />
    </Stack>
  );
}