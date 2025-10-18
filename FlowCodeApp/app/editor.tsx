import React, { useRef } from 'react';
import { SafeAreaView, StyleSheet, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import type { WebView as WebViewType, WebViewMessageEvent } from 'react-native-webview';

// ⚠️ 중요: 본인 PC의 IP 주소로 변경하세요!
const WEB_APP_URL = 'http://172.30.1.20:5173'; 

export default function EditorScreen() {
  const webviewRef = useRef<WebViewType>(null);

  const handleMessage = (event: WebViewMessageEvent) => {
    console.log("Message received from web: ", event.nativeEvent.data);
  };

  return (
    <SafeAreaView style={styles.container}>
      <WebView
        ref={webviewRef}
        // WebView가 바라볼 주소를 우리 웹 앱의 개발 서버 주소로 변경합니다.
        source={{ uri: WEB_APP_URL }}
        onMessage={handleMessage}
        style={{ flex: 1 }}
        onError={(syntheticEvent) => {
          const { nativeEvent } = syntheticEvent;
          console.warn('WebView error: ', nativeEvent);
          Alert.alert('WebView Error', `Error loading URL: ${nativeEvent.description}`);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});