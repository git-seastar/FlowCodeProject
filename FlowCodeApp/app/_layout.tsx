import { Stack } from 'expo-router';

// Expo Router의 최상위 레이아웃을 설정하는 파일입니다.
// 앱 전체에 적용될 네비게이션 스타일(예: 스택, 탭)을 정의합니다.
export default function RootLayout() {
  return (
    // Stack 네비게이션을 사용합니다. (화면이 위로 쌓이는 방식)
    <Stack>
      {/* 각 화면의 제목 등 옵션을 설정합니다. */}
      <Stack.Screen name="index" options={{ title: 'FlowCode 메인' }} />
      <Stack.Screen name="editor" options={{ title: '코딩 에디터' }} />
    </Stack>
  );
}