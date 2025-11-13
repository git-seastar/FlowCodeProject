import { View, Text, Pressable, Animated } from "react-native";
import { router } from "expo-router";
import { useRef } from "react";
import { STAGES } from "./_data";

export default function StageSelect() {
  return (
    <View style={{ flex: 1, backgroundColor: "#ffffffff", padding: 20 }}>
      <Text
        style={{
          fontSize: 22,
          fontWeight: 'bold',
          color: "white",
          marginBottom: 20,
          textAlign: "center"
        }}
      >
        스테이지를 선택하세요
      </Text>

      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          gap: 16,
        }}
      >
        {/* 첫 줄: 1, 2 */}
        <View style={{ flexDirection: "row", gap: 16 }}>
          {STAGES.slice(0, 2).map((s) => (
            <StageButton key={s.id} stage={s} />
          ))}
        </View>

        {/* 둘째 줄: 3, 4, 5 */}
        <View style={{ flexDirection: "row", gap: 16 }}>
          {STAGES.slice(2).map((s) => (
            <StageButton key={s.id} stage={s} />
          ))}
        </View>
      </View>
    </View>
  );
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function StageButton({ stage }: any) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.95,
      useNativeDriver: true,
      friction: 5,
      tension: 150,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      friction: 5,
      tension: 150,
    }).start();
  };

  const handlePress = () => {
    router.push(`/stages/${stage.id}`);
  };

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      style={{
        transform: [{ scale }],
        width: 110,
        height: 110,
        borderRadius: 24,
        backgroundColor: "#2563EB",
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 4,
      }}
    >
      <Text
        style={{
          color: "white",
          fontSize: 18,
          fontWeight: 'bold',
          marginBottom: 4,
        }}
      >
        {stage.id}
      </Text>
      <Text
        style={{
          color: "#D1D5DB",
          fontSize: 13,
          textAlign: "center",
          paddingHorizontal: 4,
        }}
      >
        {stage.title}
      </Text>
    </AnimatedPressable>
  );
}
