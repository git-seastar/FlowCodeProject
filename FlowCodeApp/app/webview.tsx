// src/webview.tsx (또는 app/webview.tsx)
// editor.tsx의 로직을 이곳으로 이식했습니다.

import React, { useRef, useState } from 'react';
import { SafeAreaView, StyleSheet, Alert, View, Text, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import { WebView } from 'react-native-webview';
import type { WebView as WebViewType, WebViewMessageEvent } from 'react-native-webview';
import { useLocalSearchParams } from "expo-router";

// ⚠️ IP 확인 필수 (터미널에 뜬 Network 주소)
const BASE_URL = "http://172.30.1.21:5173/"; 

export default function WebScreen() {
  const webviewRef = useRef<WebViewType>(null);
  const [loadStatus, setLoadStatus] = useState<'INIT' | 'LOADING' | 'LOADED' | 'ERROR'>('INIT');
  const [errorDesc, setErrorDesc] = useState<string>('');

  const { stage } = useLocalSearchParams();
  const stageParam = Array.isArray(stage) ? stage[0] : stage;
  const url = stageParam != null ? `${BASE_URL}?stage=${stageParam}` : BASE_URL;

  // [Bridge 핸들러]
  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'CONSOLE') {
        console.log(`[WebView Log] ${data.payload}`);
        return;
      }
      console.log("[Native] Received:", data.type);
      
      if (data.type === 'JUDGE_RESULT') {
        Alert.alert("채점 결과", `결과: ${data.payload.join(', ')}`);
      }
    } catch (e) {
      // console.warn("JSON Parse Error ignored");
    }
  };

  const debugInjection = `
    (function() {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'CONSOLE', payload: 'Bridge Connected on Load' }));
      }
    })();
  `;

  // 웹(브라우저) 환경 대응
  if (Platform.OS === "web") {
    return <iframe src={url} style={{ border: "none", width: "100%", height: "100%" }} />;
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* 상태 표시줄 (디버깅용) */}
      <View style={styles.debugBar}>
        <Text style={styles.debugText}>Status: {loadStatus}</Text>
        <Text style={{color:'#ccc', fontSize:10}}>{url}</Text>
      </View>

      {loadStatus === 'ERROR' && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>❌ 로드 실패</Text>
          <Text style={{color:'#fff', marginTop:5}}>{errorDesc}</Text>
          <Text style={{color:'#aaa', fontSize:12, marginTop:5}}>1. vite.config.ts host 설정을 확인하세요.</Text>
          <Text style={{color:'#aaa', fontSize:12}}>2. IP가 {BASE_URL}이 맞는지 확인하세요.</Text>
        </View>
      )}

      <WebView
        ref={webviewRef}
        source={{ uri: url }}
        onMessage={handleMessage}
        onLoadStart={() => setLoadStatus('LOADING')}
        onLoadEnd={() => setLoadStatus('LOADED')}
        onError={(e) => {
          setLoadStatus('ERROR');
          setErrorDesc(e.nativeEvent.description);
        }}
        
        // 🚨 [필수] 보안 해제 및 브릿지 활성화
        originWhitelist={['*']}
        mixedContentMode="always"    // Android HTTP 허용 핵심
        javaScriptEnabled={true}
        domStorageEnabled={true}
        injectedJavaScript={debugInjection}
        
        startInLoadingState
        renderLoading={() => <ActivityIndicator size="large" color="#3b82f6" />}
        style={{ flex: 1, backgroundColor: '#1e293b' }} 
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  debugBar: { padding: 5, backgroundColor: '#334155', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  debugText: { color: 'white', fontWeight: 'bold' },
  errorContainer: { position: 'absolute', top: 100, alignSelf:'center', backgroundColor: 'rgba(0,0,0,0.8)', padding: 20, borderRadius: 10, zIndex:10 },
  errorText: { color: 'white', fontSize: 18, fontWeight: 'bold' }
});