import { View, Text, Pressable } from "react-native";
import { router } from "expo-router";

export default function Home() {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 16 }}> 
      <Text style={{ fontSize: 24, fontWeight: "700" }}>FlowCode</Text>   


      <Pressable
        onPress={() => router.push("/stages")}
        style={{
          paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12,
          backgroundColor: "#4F46E5",
        }}
      >
        <Text style={{ color: "white", fontWeight: "600" }}>Stage</Text>
      </Pressable>
      <Pressable
        onPress={() => router.push("/editor")}
        style={{
          paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12,
          backgroundColor: "#10B981",
        }}
      >
        <Text style={{ color: "white", fontWeight: "600" }}>Tuto</Text>
      </Pressable>
    </View>
  );
}
