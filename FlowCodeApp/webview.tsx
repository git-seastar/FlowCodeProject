import { Platform, View, ActivityIndicator } from "react-native";
import { WebView } from "react-native-webview";
import { useLocalSearchParams } from "expo-router";

const BASE_URL = "http://192.168.219.1:5173/"; // <- FlowCodeWeb 주소로 바꾸기

export default function WebScreen() {
  const { stage } = useLocalSearchParams();
  const stageParam = Array.isArray(stage) ? stage[0] : stage;
  const url =
    stageParam != null ? `${BASE_URL}?stage=${stageParam}` : BASE_URL;

  // 웹(브라우저) 테스트용 iframe
  if (Platform.OS === "web") {
    return (
      <View style={{ flex: 1 }}>
        <iframe
          src={url}
          style={{
            border: "none",
            width: "100%",
            height: "100%",
          }}
        />
      </View>
    );
  }

  // 네이티브 앱(iOS/Android)에서는 WebView 사용
  return (
    <View style={{ flex: 1 }}>
      <WebView
        source={{ uri: url }}
        startInLoadingState
        renderLoading={() => (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <ActivityIndicator size="large" />
          </View>
        )}
      />
    </View>
  );
}