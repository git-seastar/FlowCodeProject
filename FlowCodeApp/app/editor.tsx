/**
 * @file editor.tsx
 * @description (V15.4 - Final HTTP Bridge Config)
 */

import React, { useRef, useState } from 'react';
import { SafeAreaView, StyleSheet, Alert, View, Text, TouchableOpacity } from 'react-native';
import { WebView } from 'react-native-webview';
import type { WebView as WebViewType, WebViewMessageEvent } from 'react-native-webview';

// 🚨 주의: Ngrok을 쓴다면 여기를 'https://...' 주소로 바꿔야 함
const WEB_APP_URL = 'http://172.30.1.21:5173/'; 

export default function EditorScreen() {
  const webviewRef = useRef<WebViewType>(null);
  const [loadStatus, setLoadStatus] = useState<'INIT' | 'LOADING' | 'LOADED' | 'ERROR'>('INIT');
  const [errorDesc, setErrorDesc] = useState<string>('');

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'CONSOLE') {
        console.log(`[WebView] ${data.payload}`);
        return;
      }
      console.log("[Native] Received:", data.type);
      if (data.type === 'JUDGE_RESULT') {
        Alert.alert("채점 결과", `결과: ${data.payload.join(', ')}`);
      }
    } catch (e) {
      // JSON 파싱 에러는 무시
    }
  };

  const sendTest = () => {
    webviewRef.current?.postMessage(JSON.stringify({ type: 'SET_TEST_CASES', payload: [['10', '20']] }));
    Alert.alert("전송", "테스트 케이스를 전송했습니다.");
  };

  const runJudge = () => {
    webviewRef.current?.postMessage(JSON.stringify({ type: 'RUN_JUDGE' }));
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.debugBar}>
        <Text style={styles.debugText}>{loadStatus}</Text>
        <View style={{flexDirection:'row', gap: 10}}>
           <TouchableOpacity onPress={sendTest} style={styles.btn}><Text style={styles.btnText}>Set Test</Text></TouchableOpacity>
           <TouchableOpacity onPress={runJudge} style={[styles.btn, {backgroundColor:'#f59e0b'}]}><Text style={styles.btnText}>Run Judge</Text></TouchableOpacity>
        </View>
      </View>

      {loadStatus === 'ERROR' && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>❌ 로드 실패</Text>
          <Text style={{color:'#fff'}}>{errorDesc}</Text>
        </View>
      )}

      <WebView
        ref={webviewRef}
        source={{ uri: WEB_APP_URL }}
        onMessage={handleMessage}
        onLoadStart={() => setLoadStatus('LOADING')}
        onLoadEnd={() => setLoadStatus('LOADED')}
        onError={(e) => {
          setLoadStatus('ERROR');
          setErrorDesc(e.nativeEvent.description);
        }}
        // [필수] 보안 해제 설정
        originWhitelist={['*']}
        mixedContentMode="always"
        javaScriptEnabled={true}
        domStorageEnabled={true}
        allowFileAccess={true}
        userAgent="FlowCode-WebView"
        webviewDebuggingEnabled={true}
        style={{ flex: 1, backgroundColor: '#1e293b' }} 
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  debugBar: { padding: 10, backgroundColor: '#334155', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  debugText: { color: 'white', fontWeight: 'bold' },
  btn: { backgroundColor: '#3b82f6', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 4 },
  btnText: { color: 'white', fontSize: 12 },
  errorContainer: { position: 'absolute', top: 100, alignSelf:'center', backgroundColor: 'rgba(0,0,0,0.8)', padding: 20, borderRadius: 10 },
  errorText: { color: 'white', fontSize: 18, fontWeight: 'bold' }
});