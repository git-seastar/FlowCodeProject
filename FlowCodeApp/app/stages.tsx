import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  ScrollView
} from "react-native";
import { useRouter } from "expo-router";
import { STAGES } from "./stagedata"; 

const PADDING_HORIZONTAL = 20;
const GAP = 30;
const BOX_SIZE = 130;

const AnimatedTouchableOpacity =
  Animated.createAnimatedComponent(TouchableOpacity);

type StageBoxProps = {
  title: string;
  subtitle?: string;
  stageId: number;
  index: number;
};

function StageBox({ title, subtitle, stageId, index }: StageBoxProps) {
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
      {subtitle && (
        <Text style={styles.stageSub} numberOfLines={2}>
          {subtitle}
        </Text>
      )}
    </AnimatedTouchableOpacity>
  );
}

const getSubtitle = (id: number) =>
  STAGES.find((s) => s.id === id)?.subtitle ?? "";

export default function StagesScreen() {
  return (
    <View style={styles.mainContainer}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        indicatorStyle="white"
        bounces={true}
        overScrollMode="never"
      >
        <Text style={styles.header}>Choose your Stage</Text>
        <Text style={styles.subHeader}>GOGOGO</Text>

        <View style={styles.stageRow}>
          <StageBox
            title="Stage 1"
            subtitle={getSubtitle(1)} 
            stageId={1}
            index={0}
          />
          <StageBox
            title="Stage 2"
            subtitle={getSubtitle(2)}
            stageId={2}
            index={1}
          />
          <StageBox
            title="Stage 3"
            subtitle={getSubtitle(3)}
            stageId={3}
            index={2}
          />
        </View>

        <View style={styles.stageRow}>
          <StageBox
            title="Stage 4"
            subtitle={getSubtitle(4)}
            stageId={4}
            index={3}
          />
          <StageBox
            title="Stage 5"
            subtitle={getSubtitle(5)}
            stageId={5}
            index={4}
          />
          <StageBox
            title="Stage 6"
            subtitle={getSubtitle(6)}
            stageId={6}
            index={5}
          />
        </View>

        <View style={styles.stageRow}>
          <StageBox
            title="Stage 7"
            subtitle={getSubtitle(7)}
            stageId={7}
            index={6}
          />
          <StageBox
            title="Stage 8"
            subtitle={getSubtitle(8)}
            stageId={8}
            index={7}
          />
          <StageBox
            title="Stage 9"
            subtitle={getSubtitle(9)}
            stageId={9}
            index={8}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "#020617",
  },
  header: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#e5e7eb",
    textAlign: "center",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 80,
    paddingHorizontal: PADDING_HORIZONTAL,
    paddingBottom: 50,
  },
  subHeader: {
    fontSize: 14,
    color: "#9ca3af",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 32,
  },
  stageRow: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    marginBottom: 30,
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
    textAlign: "center",
  },
  stageSub: {
    color: "#9ca3af",
    fontSize: 12,
    textAlign: "center",
  },
});
