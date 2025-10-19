import { View, Text, Pressable, ScrollView } from "react-native";
import { router } from "expo-router";
import { STAGES } from "./_data";

export default function StageSelect() {
  return (
    <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
      <Text style={{ fontSize: 22, fontWeight: "700", marginBottom: 8 }}>
        스테이지를 선택하세요
      </Text>

      {STAGES.map((s) => (
        <Pressable
          key={s.id}
          onPress={() => router.push(`/stages/${s.id}`)}
          style={{
            paddingVertical: 14, paddingHorizontal: 16,
            borderRadius: 12, backgroundColor: "#111827"
          }}
        >
          <Text style={{ color: "white", fontSize: 16, fontWeight: "700" }}>
            스테이지 {s.id} · {s.title}
          </Text>
          <Text style={{ color: "#D1D5DB", marginTop: 4 }}>
            {s.desc}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}
