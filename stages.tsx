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

const { width } = Dimensions.get("window");
const PADDING_HORIZONTAL = 20;
const GAP = 30;
const BOX_SIZE = 130;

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
    <View style={styles.mainContainer}>
      <ScrollView 
        // 1. [스크롤 뷰 자체 스타일]
        style={styles.scrollView} 
        
        // 2. [내부 컨텐츠 스타일] 패딩은 여기서 주는 게 가장 좋습니다.
        contentContainerStyle={styles.scrollContent} 
        
        // 3. [스크롤 바 숨기기] 깔끔한 디자인을 위해 보통 숨깁니다.
        //showsVerticalScrollIndicator={false} 
        
        // 4. [iOS 스크롤 바 스타일] 다크모드이므로 'white'로 하면 바가 하얗게 보입니다.
        indicatorStyle="white"
        
        // 5. [iOS 바운스 효과] 맨 위/아래에서 팅기는 효과 (false면 딱 멈춤)
        bounces={true}
        
        // 6. [Android 오버스크롤 효과] 맨 끝에서 물결무늬 효과 제거 ('never')
        overScrollMode="never"
      >
        <Text style={styles.header}>Choose your Stage</Text>
        <Text style={styles.subHeader}>GOGOGO</Text>
        
        <View style={styles.stageRow}>
          <StageBox title="Stage 1" stageId={1} index={0} />
          <StageBox title="Stage 2" stageId={2} index={1} />
          <StageBox title="Stage 3" stageId={3} index={2} />
        </View>
        
        <View style={styles.stageRow}>
          <StageBox title="Stage 4" stageId={4} index={3} />
          <StageBox title="Stage 5" stageId={5} index={4} />
          <StageBox title="Stage 6" stageId={6} index={5} />
        </View>
        
        <View style={styles.stageRow}>
          <StageBox title="Stage 7" stageId={7} index={6} />
          <StageBox title="Stage 8" stageId={8} index={7} />
          <StageBox title="Stage 9" stageId={9} index={8} />
        </View>
      </ScrollView>
    </View>

  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "#020617", // 배경색을 가장 바깥에 지정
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
    paddingTop: 80, // 상단 여백을 여기에 줌
    paddingHorizontal: PADDING_HORIZONTAL,
    paddingBottom: 50, // 하단 스크롤 여유 공간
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
  },
  stageSub: {
    color: "#9ca3af",
    fontSize: 12,
  },
});