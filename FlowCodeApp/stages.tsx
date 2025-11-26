import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";

const { width } = Dimensions.get("window");
const BOX_SIZE = width * 0.28;

const AnimatedTouchableOpacity =
  Animated.createAnimatedComponent(TouchableOpacity);

type StageBoxProps = {
  title: string;
  stageId: number;
  index: number;
};

function StageBox({ title, stageId, index }: StageBoxProps) {
  const router = useRouter();
  const scale = useRef(new Animated.Value(0.8)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(scale, {
        toValue: 1,
        duration: 300,
        delay: index * 120,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        delay: index * 120,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 300,
        delay: index * 120,
        useNativeDriver: true,
      }),
    ]).start();
  }, [index, opacity, scale, translateY]);

  const handlePress = () => {
    router.push({
      pathname: "/stage-detail",        
      params: { stage: stageId.toString() },
    });
  };

  return (
    <AnimatedTouchableOpacity
      style={[
        styles.stageBox,
        {
          transform: [{ scale }, { translateY }],
          opacity,
        },
      ]}
      activeOpacity={0.8}
      onPress={handlePress}
    >
      <Text style={styles.stageTitle}>{title}</Text>
      <Text style={styles.stageSub}>Tap to start</Text>
    </AnimatedTouchableOpacity>
  );
}


export default function StagesScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.header}>Choose your Stage</Text>
      <Text style={styles.subHeader}>GOGOGO</Text>
      <View style={styles.rowTop}>
        <StageBox title="Stage 1" stageId={1} index={0} />
        <StageBox title="Stage 2" stageId={2} index={1} />
      </View>
      <View style={styles.rowBottom}>
        <StageBox title="Stage 3" stageId={3} index={2} />
        <StageBox title="Stage 4" stageId={4} index={3} />
        <StageBox title="Stage 5" stageId={5} index={4} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 80,
    paddingHorizontal: 20,
    backgroundColor: "#020617",
  },
  header: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#e5e7eb",
    textAlign: "center",
  },
  subHeader: {
    fontSize: 14,
    color: "#9ca3af",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 32,
  },
  rowTop: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    marginBottom: 30,
  },
  rowBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 5,
  },
  stageBox: {
    width: BOX_SIZE,
    height: BOX_SIZE,
    borderRadius: 24,
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "#374151",
    justifyContent: "center",
    alignItems: "center",
    padding: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  stageTitle: {
    color: "#e5e7eb",
    fontWeight: "bold",
    fontSize: 18,
    marginBottom: 4,
  },
  stageSub: {
    color: "#9ca3af",
    fontSize: 12,
  },
});
