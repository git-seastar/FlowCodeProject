/**
 * @file app/editor.tsx
 * @role 
 * @contributors
 *  - 이도헌 : 파일 내 기본 세팅
 *  - 이정교 : WebView 세팅, 브릿지 기본 구조
 */
import React, { useRef } from 'react';
import { StyleSheet, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import type { WebView as WebViewType, WebViewMessageEvent } from 'react-native-webview';
// [수정] 라이브러리 교체
import { SafeAreaView } from 'react-native-safe-area-context';

// ⚠️ 중요: 개발 환경에 맞는 로컬 IP 주소인지 확인하세요!
const WEB_APP_URL = 'http://172.30.1.21:5173/'; 

export default function EditorScreen() {
  const webviewRef = useRef<WebViewType>(null);
  
  // [V15.0] 메시지 핸들러
  // 현재는 웹에서 네이티브로 보내는 요청(컴파일 등)이 없으므로 로그만 남깁니다.
  const handleMessage = (event: WebViewMessageEvent) => {
    console.log("[LOG] 📱 Native (V15.0): 웹으로부터 메시지 수신 (무시됨):", event.nativeEvent.data);
  };

  // [V15.0] 웹뷰 로드 완료 핸들러
  // 웹 앱이 로드되면 네이티브가 준비되었음을 알립니다.
  const handleLoadEnd = () => {
    console.log("[LOG] 📱 Native (V15.0): WebView 로드 완료. 'NATIVE_IS_READY' 전송.");
    webviewRef.current?.postMessage(JSON.stringify({ type: 'NATIVE_IS_READY' }));
  };

  return (
    // [수정] SafeAreaView를 사용하여 노치 및 하단 제스처 영역을 안전하게 확보합니다.
    // edges 속성을 통해 상하좌우 모든 방향의 안전 영역을 적용합니다.
    <SafeAreaView style={styles.container} edges={['top', 'bottom', 'left', 'right']}>
      <WebView
        ref={webviewRef}
        source={{ uri: WEB_APP_URL }}
        onMessage={handleMessage}
        onLoadEnd={handleLoadEnd}
        onError={(syntheticEvent) => {
          const { nativeEvent } = syntheticEvent;
          console.warn('WebView error: ', nativeEvent);
          Alert.alert('WebView Error', `Error loading URL: ${nativeEvent.description}`);
        }}
        // 사용자 에이전트 설정 (필요시)
        userAgent="FlowCode-WebView"
        // 디버깅 활성화 (개발 모드)
        webviewDebuggingEnabled={true}
        // 제스처 네비게이션이 웹뷰 스크롤과 충돌하지 않도록 설정
        overScrollMode="content" 
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a', // 웹 앱 배경색과 맞춤
  },
});