/**
 * @file editor.tsx
 * @description (V15.0 - 'Dumb Container' 리팩토링)
 *
 * 변경 요약:
 * 1. [REMOVED] V14.0의 'Pull' 실행 로직을 모두 제거합니다.
 * 2. [REMOVED] 'compiledCodeRef' (임시 저장소)를 제거합니다.
 * 3. [REMOVED] 'handleMessage'의 'REQUEST_COMPILATION', 'FETCH_EXECUTE_CODE',
 * 'REQUEST_CODE_PREVIEW' 핸들러를 모두 제거합니다.
 * 4. [REMOVED] 'compileFlow', 'generateJavaScriptCode' 등 모든 컴파일 로직을
 * 제거합니다. (이 로직은 이제 웹 'src/compiler.ts'에 존재합니다.)
 * 5. [RETAINED] 'handleLoadEnd'는 'NATIVE_IS_READY' 핸드셰이크를 위해 유지됩니다.
 *
 * 결과: 이 파일은 웹 앱을 띄우기만 하는 단순한 'Dumb Container'가 됩니다.
 */

import React, { useRef } from 'react';
import { SafeAreaView, StyleSheet, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import type { WebView as WebViewType, WebViewMessageEvent } from 'react-native-webview';

// [제거] FlowNode, FlowEdge 타입 정의

// ⚠️ 중요: IP 주소를 확인하세요! (유지)
const WEB_APP_URL = 'http://192.168.35.235:5173'; // 예시 IP

// [제거] --- 핵심 로직: V11 JavaScript 트랜스파일러 ---
// [제거] const compileFlow = (...);
// [제거] const generateJavaScriptCode = (...);
// [제거] (모든 헬퍼 함수 포함)

// --- React 컴포넌트 (V15.0 - 'Dumb Container' 로직) ---
export default function EditorScreen() {
  const webviewRef = useRef<WebViewType>(null);
  
  // [제거] const compiledCodeRef = useRef<string | null>(null);

  // [제거] const handleCompilationRequest = (...);

  // [제거] const requestCodePreview = (...);

  // [MODIFIED V15.0] 메시지 핸들러 (내용 제거)
  const handleMessage = (event: WebViewMessageEvent) => {
    // [수정] V15.0부터 웹은 네이티브로 요청을 보내지 않습니다.
    // (예: 'REQUEST_COMPILATION', 'FETCH_EXECUTE_CODE' 등)
    // 따라서 'handleMessage'는 대부분 비어있게 됩니다.
    // (향후 네이티브 기능(저장 등)을 추가할 경우를 위해 핸들러 자체는 남겨둘 수 있습니다.)
    console.log("[LOG] 📱 Native (V15.0): 웹으로부터 메시지 수신 (무시됨):", event.nativeEvent.data);

    // [제거] V14.0의 'try...catch' 및 'switch' 로직
    /*
    let data;
    try {
      data = JSON.parse(event.nativeEvent.data);
    } catch (e) {
      return;
    }
    switch (data.type) {
      // (모든 case 제거됨)
    }
    */
  };

  // [유지] 웹뷰 로드 완료 핸들러 (V14.0/V13.3과 동일)
  const handleLoadEnd = () => {
    // 이 'NATIVE_IS_READY' 신호는 'src/App.tsx'가 수신하여
    // 첫 코드 미리보기(이제는 로컬)를 실행하는 데 사용됩니다.
    console.log("[LOG] 📱 Native (V15.0): WebView 로드 완료. 'NATIVE_IS_READY' 전송 시도...");
    webviewRef.current?.postMessage(JSON.stringify({ type: 'NATIVE_IS_READY' }));
  };

  return (
    <SafeAreaView style={styles.container}>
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
        userAgent="FlowCode-WebView"
        webviewDebuggingEnabled={true} // [수정] 디버깅 활성화 유지
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});