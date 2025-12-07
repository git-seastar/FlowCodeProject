/**
 * @file app/stage-detail.tsx
 * @role 스테이지 설명
 * @contributors
 *  - 이도헌 : 파일 전체
 */
import React, { useRef, useState } from "react";
import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { STAGES } from "./stagedata";

export default function StageDetailScreen() {
  const router = useRouter();
  const { stage } = useLocalSearchParams();
  const stageId = Number(Array.isArray(stage) ? stage[0] : stage);
  const info = STAGES.find((s) => s.id === stageId) ?? STAGES[0];

  // 🔽 힌트 표시 상태 + 애니메이션 값
  const [hintVisible, setHintVisible] = useState(false);
  const hintOpacity = useRef(new Animated.Value(0)).current;
  const hintTranslateY = useRef(new Animated.Value(8)).current;

  const toggleHint = () => {
    if (hintVisible) {
      // 숨기기 애니메이션
      Animated.parallel([
        Animated.timing(hintOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(hintTranslateY, {
          toValue: 8,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setHintVisible(false);
      });
    } else {
      // 보이기 애니메이션
      setHintVisible(true);
      hintOpacity.setValue(0);
      hintTranslateY.setValue(8);
      Animated.parallel([
        Animated.timing(hintOpacity, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(hintTranslateY, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };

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
          <Text key={i} style={styles.stepText}>
            • {s}
          </Text>
        ))}
      </View>

      {/* 🔥 힌트 카드 (처음엔 내용 안 보이고, 눌렀을 때 부드럽게 등장) */}
      <View style={styles.card}>
        <TouchableOpacity
          style={styles.hintHeader}
          activeOpacity={0.8}
          onPress={toggleHint}
        >
          <Text style={styles.cardTitle}>힌트</Text>
          <Text style={styles.hintToggleText}>
            {hintVisible ? "눌러서 힌트 숨기기" : "눌러서 힌트 보기"}
          </Text>
        </TouchableOpacity>

        {hintVisible && (
          <Animated.View
            style={[
              styles.hintBody,
              {
                opacity: hintOpacity,
                transform: [{ translateY: hintTranslateY }],
              },
            ]}
          >
            <Text style={styles.cardText}>{info.example}</Text>
          </Animated.View>
        )}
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
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "white",
    marginBottom: 4,
  },
  cardText: { fontSize: 14, color: "#cbd5e1", lineHeight: 20 },
  stepText: { fontSize: 14, color: "#cbd5e1", marginBottom: 4 },

  // 🔽 힌트용 스타일
  hintHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  hintToggleText: {
    fontSize: 13,
    color: "#60a5fa",
    fontWeight: "600",
  },
  hintBody: {
    marginTop: 8,
  },

  startButton: {
    backgroundColor: "#4f46e5",
    paddingVertical: 14,
    borderRadius: 10,
    marginTop: 20,
    alignItems: "center",
  },
  startText: { color: "white", fontWeight: "bold", fontSize: 15 },
});
