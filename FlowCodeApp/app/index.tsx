import { View, Text, StyleSheet } from 'react-native';
import { Link } from 'expo-router';

// 앱의 첫 진입 화면입니다.
export default function MainScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>FlowCode 🚀</Text>
      {/* Link 컴포넌트는 다른 화면으로 이동하는 네비게이션 버튼입니다. */}
      {/* href="/editor"는 app/editor.tsx 파일을 찾아가라는 의미입니다. */}
      <Link href="/editor" style={styles.button} asChild>
        <Text style={styles.buttonText}>코딩하기</Text>
      </Link>
    </View>
  );
}

// 화면의 디자인을 정의하는 스타일시트입니다.
const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f5' },
  title: { fontSize: 48, fontWeight: 'bold', marginBottom: 40 },
  button: { backgroundColor: '#007AFF', paddingHorizontal: 40, paddingVertical: 15, borderRadius: 10 },
  buttonText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
});