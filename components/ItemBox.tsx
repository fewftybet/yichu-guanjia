import {
  View,
  Image,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useNavigation } from "@react-navigation/native";
import { colors } from "../utils/colors";
import { layoutFinder } from "../utils/data";
import useHeatmap from "../hooks/useHeatmap";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store";
import { useTheme } from "react-native-paper";
import { getSurfaceTones } from "../utils/theme";
import { getImageDataUri } from "../utils/imageUri";

export const ItemBox = ({
  image,
  primary,
  secondary,
  tertiary,
  name,
  type,
  id,
  logs,
  addSpace,
}: {
  image: string;
  name: string;
  primary: string;
  secondary: string;
  tertiary: string;
  type: string;
  id: string;
  logs: string[];
  addSpace?: boolean;
}) => {
  const BOX_SIZE = 74;
  const scaleDownAnimation = useSharedValue(1);
  const navigation = useNavigation<any>();
  const theme = useTheme();
  const tones = getSurfaceTones(theme.dark);
  function navToEdit() {
    navigation.navigate("ItemForm", {
      editingIndex: id,
    });
  }
  const scaleHandler = Gesture.Tap()
    .onBegin(() => {
      "worklet";
      scaleDownAnimation.value = withSpring(0.9);
    })
    .onFinalize(() => {
      "worklet";
      scaleDownAnimation.value = withSpring(1);
    })
    .onEnd(() => {
      "worklet";
    });
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleDownAnimation.value }],
  }));
  const handleTap = () => {
    navToEdit();
  };
  const HeatBorderColor = useHeatmap(logs);
  const storedSettings = useSelector((state: RootState) => state.settings);
  const storedCatTypes = useSelector(
    (state: RootState) => state.CategoryList.CategoryCustomTypes,
  );
  const combinedCustomTypes = storedCatTypes
    ? storedCatTypes.flatMap(x => x?.customTypes ?? [])
    : [];
  return (
    <Pressable
      onPress={handleTap}
      android_ripple={{ color: theme.colors.onSurface + "14" }}
      style={{ borderRadius: 18, overflow: "hidden" }}
    >
      <Animated.View style={animatedStyle}>
        <GestureDetector gesture={scaleHandler}>
          <View
            style={[
              styles.container,
              {
                width: BOX_SIZE,
                height: BOX_SIZE,
                marginHorizontal: addSpace ? 4 : 0,
                backgroundColor: tones.high,
              },
            ]}
          >
            <Image
              source={layoutFinder(type, combinedCustomTypes)}
              style={[
                styles.overlaySprite,
                {
                  borderColor: storedSettings.enableHeatMap
                    ? HeatBorderColor
                    : "transparent",
                  borderWidth: storedSettings.enableHeatMap ? 4 : 0,
                },
              ]}
            />
            <Text
              style={[
                styles.nameText,
                { textShadowColor: colors.black, textShadowRadius: 15 },
              ]}
              numberOfLines={1}
            >
              {name}
            </Text>

            {image !== "" ? (
              <Image
                source={{ uri: getImageDataUri(image) }}
                style={styles.fullImage}
              />
            ) : (
              <View
                style={[
                  styles.colorStripContainer,
                  { width: BOX_SIZE, height: BOX_SIZE },
                ]}
              >
                <View
                  style={[
                    styles.colorStrip,
                    { backgroundColor: primary },
                  ]}
                />
                <View
                  style={[styles.colorStrip, { backgroundColor: secondary }]}
                />
                <View
                  style={[styles.colorStrip, { backgroundColor: tertiary }]}
                />
              </View>
            )}
          </View>
        </GestureDetector>
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 2,
    borderRadius: 18,
    position: "relative",
    overflow: "hidden",
    backgroundColor: "transparent",
  },
  overlaySprite: {
    position: "absolute",
    zIndex: 20,
    borderRadius: 18,
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
  nameText: {
    position: "absolute",
    zIndex: 10,
    textAlign: "center",
    fontWeight: "600",
    fontSize: 12,
    color: "white",
    width: "100%",
    marginTop: 4,
    paddingHorizontal: 2,
  },
  fullImage: {
    width: "100%",
    height: "100%",
    borderRadius: 18,
    resizeMode: "cover",
  },
  colorStripContainer: {
    flexDirection: "row",
    borderRadius: 18,
    overflow: "hidden",
  },
  colorStrip: {
    flex: 1,
    height: "100%",
  },
});
