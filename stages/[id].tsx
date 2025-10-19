import { View, Text, Pressable, StyleSheet } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { STAGES } from "./_data";

export default function StageDetail() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const stage = STAGES.find(s => String(s.id) === String(id));

  if (!stage) return null;

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>스테이지 {stage.id} · {stage.title}</Text>
        <Text style={styles.desc}>{stage.desc}</Text>

        <Pressable
          onPress={() => router.push({ pathname: "/editor", params: { stageId: String(stage.id) } })}
          style={styles.btn}
        >
          <Text style={{ color: "#fff", fontWeight: "700" }}>Start</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, padding: 24,
    justifyContent: "center",  // 가운데 기준에서
    alignItems: "center",      // 정렬
  },
  content: {
    transform: [{ translateY: -80 }], // 스테이지 화면 조정 
  },
  title: {
    fontSize: 22, fontWeight: "800", textAlign: "center",
  },
  desc: {
    opacity: 0.8, textAlign: "center", marginTop: 8, lineHeight: 22, maxWidth: 320,
  },
  btn: {
    marginTop: 300,              // 버튼 간격
    backgroundColor: "#2563EB",
    paddingHorizontal: 18, paddingVertical: 10,
    borderRadius: 10, alignSelf: "center",
  },
});
