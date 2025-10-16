import { StyleSheet } from 'react-native';
import { SafeAreaView  } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';


// ★★★ 중요 ★★★
// 1번에서 확인한 본인 PC의 IP 주소와 포트 번호(보통 5173)를 여기에 입력하세요.
// npm run dev -- --host
const WEB_APP_URL = 'http://10.20.34.249:5173';

export default function MainScreen() {
  // 메시지 수신 핸들러는 다음 단계를 위해 일단 비워둡니다.
  const handleWebViewMessage = (event: any) => {
    console.log('Received message from web:', event.nativeEvent.data);
  };

  return (
    <SafeAreaView style={styles.container}>
      <WebView
        source={{ uri: WEB_APP_URL }}
        onMessage={handleWebViewMessage}
      />
    </SafeAreaView>

  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});