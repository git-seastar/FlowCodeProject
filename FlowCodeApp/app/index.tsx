/**
 * @file app/index.tsx
 * @role 앱 스타일
 * @contributors
 *  - 이도헌 : 파일 전체
 */
import { View, Text, StyleSheet, Pressable } from "react-native"; // Pressable 추가
import { Link } from "expo-router";

export default function MainScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>FlowCode</Text>

      <View style={styles.buttonGroup}>
        {/* 해결: View -> Pressable 변경 */}
        <Link href="/stages" asChild>
          <Pressable style={styles.primaryButton}>
            <Text style={styles.primaryText}>시작하기</Text>
          </Pressable>
        </Link>

        {/* 해결: View -> Pressable 변경 */}
        <Link href="/tutorial" asChild>
          <Pressable style={styles.secondaryButton}>
            <Text style={styles.secondaryText}>튜토리얼</Text>
          </Pressable>
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#0f172a",
  },
  title: {
    fontSize: 40,
    fontWeight: "bold",
    marginBottom: 48,
    color: "#e5e7eb",
  },
  buttonGroup: {
    gap: 12,
    alignItems: "center",
  },
  primaryButton: {
    backgroundColor: "#6366f1",
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 999,
  },
  primaryText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
  secondaryButton: {
    marginTop: 4,
    paddingHorizontal: 40,
    paddingVertical: 13,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#6366f1",
    backgroundColor: "transparent",
  },
  secondaryText: {
    color: "#c7d2fe",
    fontSize: 16,
    fontWeight: "600",
  },
});