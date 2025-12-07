/**
 * @file app/stage.tsx
 * @role 스테이지
 * @contributors
 *  - 이도헌 : 파일 전체 구조
 *  - 이정교 : 클리어 기록 저장 / 제거 로직
 */
import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  ScrollView,
  Alert
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { STAGES } from "./stagedata"; 

const PADDING_HORIZONTAL = 20;
const BOX_SIZE = 130;

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);

type StageBoxProps = {
  title: string;
  subtitle?: string;
  stageId: number;
  index: number;
  isCleared: boolean;
};

function StageBox({ title, subtitle, stageId, index, isCleared }: StageBoxProps) {
  const router = useRouter();
  const scale = useRef(new Animated.Value(0.8)).current;
  
  useEffect(() => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, delay: index * 100 }).start();
  }, []);

  const handlePress = () => {
    router.push({ pathname: "/stage-detail", params: { stage: stageId.toString() } });
  };

  return (
    <AnimatedTouchableOpacity
      style={[
        styles.stageBox,
        isCleared && styles.clearedBox,
        { transform: [{ scale }] },
      ]}
      activeOpacity={0.8}
      onPress={handlePress}
    >
      <Text style={styles.stageTitle}>{title}</Text>
      {subtitle && <Text style={styles.stageSub} numberOfLines={2}>{subtitle}</Text>}
      
      {/* [수정] 배지 위치를 텍스트 아래(하단)로 이동 */}
      {isCleared && <Text style={styles.clearBadge}>CLEAR</Text>}
    </AnimatedTouchableOpacity>
  );
}

const getSubtitle = (id: number) => STAGES.find((s) => s.id === id)?.subtitle ?? "";

export default function StagesScreen() {
  const [clearedStages, setClearedStages] = useState<number[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadClearedStages();
    }, [])
  );

  const loadClearedStages = async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const stageKeys = keys.filter(k => k.startsWith("stage_clear_"));
      const ids = stageKeys.map(k => parseInt(k.replace("stage_clear_", ""), 10));
      setClearedStages(ids);
    } catch (e) {
      console.error("Failed to load stages", e);
    }
  };

  const handleResetProgress = async () => {
    Alert.alert(
      "기록 초기화", 
      "정말 모든 스테이지 클리어 기록을 삭제하시겠습니까?", 
      [
        { text: "취소", style: "cancel" },
        {
          text: "삭제 (Reset)",
          style: "destructive",
          onPress: async () => {
            try {
              const keys = await AsyncStorage.getAllKeys();
              const stageKeys = keys.filter(k => k.startsWith("stage_clear_"));
              await AsyncStorage.multiRemove(stageKeys);
              setClearedStages([]);
              Alert.alert("완료", "모든 기록이 초기화되었습니다.");
            } catch (e) {
              console.error("Reset failed", e);
              Alert.alert("오류", "초기화에 실패했습니다.");
            }
          }
        }
      ]
    );
  };

  return (
    <View style={styles.mainContainer}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        indicatorStyle="white"
      >
        <Text style={styles.header}>Choose your Stage</Text>
        <Text style={styles.subHeader}>GOGOGO</Text>

        <View style={styles.stageRow}>
          {[1, 2, 3].map((id, idx) => (
            <StageBox
              key={id}
              title={`Stage ${id}`}
              subtitle={getSubtitle(id)}
              stageId={id}
              index={idx}
              isCleared={clearedStages.includes(id)}
            />
          ))}
        </View>

        <View style={styles.stageRow}>
          {[4, 5, 6].map((id, idx) => (
            <StageBox
              key={id}
              title={`Stage ${id}`}
              subtitle={getSubtitle(id)}
              stageId={id}
              index={idx + 3}
              isCleared={clearedStages.includes(id)}
            />
          ))}
        </View>

        <View style={styles.stageRow}>
          {[7, 8, 9].map((id, idx) => (
            <StageBox
              key={id}
              title={`Stage ${id}`}
              subtitle={getSubtitle(id)}
              stageId={id}
              index={idx + 6}
              isCleared={clearedStages.includes(id)}
            />
          ))}
        </View>

        <View style={styles.resetContainer}>
          <TouchableOpacity onPress={handleResetProgress} style={styles.resetButton}>
            <Text style={styles.resetText}> 기록 초기화 (Reset Progress)</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: "#020617" },
  header: { fontSize: 28, fontWeight: "bold", color: "#e5e7eb", textAlign: "center" },
  subHeader: { fontSize: 14, color: "#9ca3af", textAlign: "center", marginTop: 8, marginBottom: 32 },
  scrollView: { flex: 1 },
  scrollContent: { paddingTop: 80, paddingHorizontal: PADDING_HORIZONTAL, paddingBottom: 50 },
  stageRow: { flexDirection: "row", justifyContent: "space-evenly", marginBottom: 30 },
  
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
    position: 'relative', // 배지 배치를 위해 명시
  },
  
  clearedBox: {
    borderColor: "#0583F2", // [수정] 테두리 색상 변경
    backgroundColor: "rgba(143, 166, 143, 0.15)", // [수정] 배경 틴트도 톤 매칭
  },
  
  clearBadge: {
    position: "absolute",
    bottom: 12, // [수정] 상단(top) -> 하단(bottom)으로 이동
    fontSize: 12,
    fontWeight: "bold",
    color: "#0583F2", // [수정] 텍스트 색상 변경
    letterSpacing: 0.5,
  },

  stageTitle: { 
    color: "#e5e7eb", 
    fontWeight: "bold", 
    fontSize: 18, 
    marginBottom: 4, 
    textAlign: "center",
    // 배지가 아래로 갔으므로 타이틀 위치를 조금 위로 조정하고 싶다면 marginTop을 줄 수 있습니다.
    marginTop: -10 
  },
  stageSub: { 
    color: "#9ca3af", 
    fontSize: 12, 
    textAlign: "center" 
  },

  resetContainer: {
    marginTop: 20,
    alignItems: "center",
    paddingBottom: 20,
  },
  resetButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ef4444",
    backgroundColor: "rgba(239, 68, 68, 0.1)",
  },
  resetText: {
    color: "#ef4444",
    fontWeight: "bold",
    fontSize: 14,
  },
});