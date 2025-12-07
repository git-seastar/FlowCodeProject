/**
 * @file tutorial.tsx
 * @role 튜토리얼
 * @contributors
 *  - 이도헌 : 파일 전체
 */
import React, { useRef, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Animated,
  Image,
  Platform,
} from "react-native";
import { TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";

export default function TutorialScreen() {
  const router = useRouter();

  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(14)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
      Animated.timing(slide, {
        toValue: 0,
        duration: 450,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={styles.screen}>
      <Animated.ScrollView
        style={{
          opacity: fade,
          transform: [{ translateY: slide }],
        }}
        contentContainerStyle={styles.container}
      >
        {/* HEADER */}
        <Text style={styles.header}>FlowCode 튜토리얼</Text>
        <Text style={styles.subheader}>
          단계별 카드로 쉽게 배우는 FlowCode
        </Text>

        {/* CARD 1 */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>① 노드를 클릭하여 배치하기</Text>

          <Image
            source={
              Platform.OS === "web"
                ? "/drag-node.gif"
                : require("../app/assets/tutorial/drag-node.gif")
            }
            style={styles.gif}
          />

          <Text style={styles.desc}>
            FlowCode의 기본 단위는 ‘노드’입니다. 노드는 특정한 동작을 수행하며,
            여러 노드를 조합해 하나의 흐름을 구성합니다.
          </Text>
          <Text style={styles.desc}>
            아래 메뉴에서 원하는 블록을 클릭하면 화면 중앙 캔버스에 자동으로 나타납니다.
            배치된 노드는 드래그하여 자유롭게 위치를 조정할 수 있습니다.
          </Text>
          <Text style={styles.desc}>
            노드의 종류는 입력, 출력, 연산, 조건문 등 다양하며 각 스테이지마다 필요한
            노드 구성은 달라집니다.
          </Text>
        </View>

        {/* CARD 2 */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>② 노드를 연결하여 흐름 만들기</Text>

          <Image
            source={
              Platform.OS === "web"
                ? "/connect-nodes.gif"
                : require("../app/assets/tutorial/connect-nodes.gif")
            }
            style={styles.gif}
          />

          <Text style={styles.desc}>
            FlowCode는 ‘흐름 기반 프로그래밍’입니다. 노드끼리 선으로 연결하여,
            데이터가 어떻게 흘러가는지 시각적으로 표현합니다.
          </Text>
          <Text style={styles.desc}>
            적절한 순서로 연결하면 자연스러운 프로그램 흐름이 만들어집니다.
          </Text>
          <Text style={styles.desc}>
            입력 → 처리 → 출력 형태의 가장 기본적인 구조를 먼저 연습해보세요.
          </Text>
        </View>

        {/* CARD 3 */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>③ 실행하고 결과 확인하기</Text>
          <Image
            source={
              Platform.OS === "web"
                ? "/run-flow.gif"
                : require("../app/assets/tutorial/run-flow.gif")
            }
            style={styles.gif}
          />
          <Text style={styles.desc}>
            연결이 완료되면 ‘실행’ 버튼을 눌러 프로그램이 실제로 어떻게 동작하는지 확인하세요.
          </Text>
          <Text style={styles.desc}>
            FlowCode는 여러분이 구성한 노드를 기반으로 내부적으로 코드를 생성하여
            결과를 출력합니다.
          </Text>
          <Text style={styles.desc}>
            출력되는 값이 의도와 다르다면 노드 연결 순서 또는 입력 노드의 설정을 다시 점검해보세요.
          </Text>
        </View>

        {/* BOTTOM CTA */}
        <View style={styles.bottomWrap}>
          <Text style={styles.bottomText}>튜토리얼 완료!{"\n"}스테이지로 이동해볼까요?</Text>

          <TouchableOpacity
            style={styles.startButton}
            onPress={() => router.push("/stages")}
          >
            <Text style={styles.startButtonText}>스테이지 시작하기 ▷</Text>
          </TouchableOpacity>
        </View>
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#020617" },
  container: { paddingTop: 60, paddingBottom: 60, paddingHorizontal: 20 },

  header: {
    fontSize: 30,
    color: "white",
    fontWeight: "bold",
    marginBottom: 4,
  },
  subheader: {
    color: "#9ca3af",
    fontSize: 14,
    marginBottom: 26,
  },

  /* 카드 스타일 */
  card: {
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1e293b",
    borderRadius: 14,
    padding: 16,
    marginBottom: 28,
  },
  cardTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
  },

  gif: {
    width: "100%",
    height: 220,
    resizeMode: "contain",
    borderRadius: 12,
    marginBottom: 12,
  },

  desc: {
    fontSize: 14,
    color: "#cbd5e1",
    lineHeight: 20,
    marginBottom: 10,
  },

  bottomWrap: { marginTop: 30, alignItems: "center" },
  bottomText: {
    color: "#9ca3af",
    textAlign: "center",
    fontSize: 14,
    marginBottom: 16,
  },
  startButton: {
    backgroundColor: "#6366f1",
    paddingVertical: 14,
    paddingHorizontal: 26,
    borderRadius: 999,
  },
  startButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
});
