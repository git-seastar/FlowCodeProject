import { View, Text, StyleSheet } from 'react-native';
import { Link } from 'expo-router';

export default function MainScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>FlowCode</Text>
      <Link href="/editor" style={styles.button} asChild>
        <Text style={styles.buttonText}>코딩하기</Text>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f5' },
  title: { fontSize: 48, fontWeight: 'bold', marginBottom: 40 },
  button: { backgroundColor: '#007AFF', paddingHorizontal: 40, paddingVertical: 15, borderRadius: 10 },
  buttonText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
});