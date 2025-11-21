import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
} from "react-native";
import { useRouter } from "expo-router";

type Step = {
  title: string;
  description: string;
  icon: string;
};
// 튜토리얼 수정 예정
const steps: Step[] = [
  {
    title: "1. 캔버스와 노드 구조 이해하기",
    description:
      "가운데 큰 화면은 노드를 배치하는 캔버스입니다. 시작, 변수, 출력, 조건, 반복 같은 노드들을 올려 두고, 이들을 선으로 연결해 하나의 흐름을 만듭니다.",
    icon: "🧩",
  },
  {
    title: "2. 노드의 포트(연결점) 살펴보기",
    description:
      "각 노드 좌우에 있는 작은 동그라미가 포트입니다. 왼쪽 포트는 이전 단계에서 들어오는 흐름, 오른쪽 포트는 다음 단계로 나가는 흐름을 의미합니다. 포트끼리만 연결할 수 있습니다.",
    icon: "🧲",
  },
  {
    title: "3. 시작 → 처리 → 출력 흐름 만들기",
    description:
      "가장 기본 흐름은 시작 노드에서 출발해, 여러 처리 노드(변수, 연산, 함수 호출 등)를 거쳐 출력 노드로 끝나는 구조입니다. 시작 노드의 오른쪽 포트에서 드래그해 다음 노드의 왼쪽 포트에 연결해 보세요.",
    icon: "➡️",
  },
  {
    title: "4. 분기(조건)와 반복 다루기",
    description:
      "조건 노드를 사용하면 true/false에 따라 다른 노드로 흐름을 보낼 수 있습니다. 반복 구조에서는 같은 블록을 여러 번 실행하도록 흐름을 되돌려 연결합니다. 화살표 방향이 곧 프로그램의 실행 순서입니다.",
    icon: "🔀",
  },
  {
    title: "5. 실행 결과로 흐름 검증하기",
    description:
      "노드를 배치·연결한 뒤 실행하면, 실제 파이썬 코드로 변환되어 결과가 출력됩니다. 예상한 흐름대로 실행되지 않으면, 어떤 노드가 어디로 연결되어 있는지 다시 한 번 흐름도를 확인해 보세요.",
    icon: "🔍",
  },
];

const stageOverview = [
  {
    title: "Stage 1 · 직선 흐름 만들기",
    description:
      "시작 → 변수 선언 → 출력처럼, 기본적인 직선 흐름을 노드로 구성하고 실행 순서를 익히는 단계입니다.",
  },
  {
    title: "Stage 2 · 변수와 데이터 흐름",
    description:
      "변수 선언 노드와 출력 노드를 연결해, 값이 어떻게 저장되고 다른 노드에서 사용되는지 확인하는 단계입니다.",
  },
  {
    title: "Stage 3 · 조건 분기(if) 구성",
    description:
      "조건 노드를 사용해 true/false에 따라 서로 다른 노드로 흐름을 보내는 분기 구조를 만드는 단계입니다.",
  },
  {
    title: "Stage 4 · 반복 흐름(for/while)",
    description:
      "반복 노드를 사용해 같은 블록을 여러 번 실행하는 흐름을 구성하고, 반복 시작과 종료를 노드 연결로 표현하는 단계입니다.",
  },
  {
    title: "Stage 5 · 종합 흐름 설계",
    description:
      "변수, 조건, 반복, 출력 노드를 조합해 하나의 작은 프로그램 흐름도를 설계하고, 실제 코드와 실행 결과를 함께 확인하는 단계입니다.",
  },
];


const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView);

export default function TutorialScreen() {
  const router = useRouter();

  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(10)).current;


  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, translateY]);

  const goToStages = () => {
    router.push("/stages");
  };

  return (
    <View style={styles.screen}>
      <AnimatedScrollView
        style={{ opacity, transform: [{ translateY }] }}
        contentContainerStyle={styles.container}
      >
        <Text style={styles.mainTitle}>튜토리얼</Text>
        <Text style={styles.mainSubtitle}>
        </Text>
        {/* 단계별 설명 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>HOW</Text>
          {steps.map((step, index) => (
            <View key={index} style={styles.stepCard}>
              <View style={styles.iconCircle}>
                <Text style={styles.iconText}>{step.icon}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.stepTitle}>{step.title}</Text>
                <Text style={styles.stepDescription}>{step.description}</Text>
              </View>
            </View>
          ))}
        </View>
        {/* 스테이지 소개 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>스테이지 구성</Text>
          {stageOverview.map((stage, index) => (
            <View key={index} style={styles.stageCard}>
              <Text style={styles.stageTitle}>{stage.title}</Text>
              <Text style={styles.stageDescription}>{stage.description}</Text>
            </View>
          ))}
        </View>
        {/* 스테이지로 이동 버튼 */}
        <View style={styles.bottomArea}>
          <Text style={styles.bottomText}>
            Tutorial end!{"\n"}
            Start Real Stage
          </Text>

          <TouchableOpacity style={styles.startButton} onPress={goToStages}>
            <Text style={styles.startButtonText}>
              Tutorial end
            </Text>
          </TouchableOpacity>
        </View>
      </AnimatedScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#020617",
  },
  container: {
    flexGrow: 1,
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: 20,
  },
  mainTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#e5e7eb",
    marginBottom: 8,
  },
  mainSubtitle: {
    fontSize: 14,
    color: "#9ca3af",
    marginBottom: 24,
    lineHeight: 22,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#e5e7eb",
    marginBottom: 12,
  },
  stepCard: {
    flexDirection: "row",
    backgroundColor: "#020617",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#1f2937",
    padding: 12,
    marginBottom: 10,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: "#111827",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  iconText: {
    fontSize: 22,
  },
  stepTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#e5e7eb",
    marginBottom: 4,
  },
  stepDescription: {
    fontSize: 13,
    color: "#9ca3af",
    lineHeight: 20,
  },
  stageCard: {
    backgroundColor: "#020617",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#1f2937",
    padding: 12,
    marginBottom: 8,
  },
  stageTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#e5e7eb",
    marginBottom: 2,
  },
  stageDescription: {
    fontSize: 13,
    color: "#9ca3af",
  },
  bottomArea: {
    marginTop: 8,
    alignItems: "center",
  },
  bottomText: {
    fontSize: 14,
    color: "#9ca3af",
    textAlign: "center",
    marginBottom: 12,
    lineHeight: 20,
  },
  startButton: {
    backgroundColor: "#6366f1",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 999,
  },
  startButtonText: {
    color: "white",
    fontSize: 15,
    fontWeight: "bold",
  },
});
