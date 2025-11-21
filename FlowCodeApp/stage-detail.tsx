import { ScrollView, Text, View, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { STAGES } from "./stagedata";

export default function StageDetailScreen() {
  const router = useRouter();
  const { stage } = useLocalSearchParams();
  const stageId = Number(Array.isArray(stage) ? stage[0] : stage);
  const info = STAGES.find((s) => s.id === stageId) ?? STAGES[0];

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{info.title}</Text>
      <Text style={styles.subtitle}>{info.subtitle}</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>문제 설명</Text>
        <Text style={styles.cardText}>{info.concept}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>조건</Text>
        {info.steps.map((s, i) => (
          <Text key={i} style={styles.stepText}>• {s}</Text>
        ))}
      </View>

      <TouchableOpacity
        style={styles.startButton}
        onPress={() =>
          router.push({
            pathname: "/webview",
            params: { stage: info.id.toString() },
          })
        }
      >
        <Text style={styles.startText}>문제 풀기 시작하기 ▶</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#020617" },
  title: { fontSize: 22, fontWeight: "bold", color: "white", marginBottom: 6 },
  subtitle: { fontSize: 14, color: "#9ca3af", marginBottom: 20 },
  card: {
    backgroundColor: "#0f172a",
    borderColor: "#1e293b",
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },
  cardTitle: { fontSize: 16, fontWeight: "bold", color: "white", marginBottom: 4 },
  cardText: { fontSize: 14, color: "#cbd5e1", lineHeight: 20 },
  stepText: { fontSize: 14, color: "#cbd5e1", marginBottom: 4 },
  startButton: {
    backgroundColor: "#4f46e5",
    paddingVertical: 14,
    borderRadius: 10,
    marginTop: 20,
    alignItems: "center",
  },
  startText: { color: "white", fontWeight: "bold", fontSize: 15 },
});
