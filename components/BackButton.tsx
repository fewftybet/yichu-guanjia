import { useNavigation } from "@react-navigation/native";
import { Keyboard, Pressable, StyleSheet, View } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { useTheme } from "react-native-paper";
import { ThemeText } from "./ThemeText";

interface BackButtonProps {
  pageTitle?: string;
}

/**
 * Material 3 small top app bar with a leading back icon button and a
 * left-aligned headline (same pattern as the compose-samples top bars).
 */
export const BackButton = ({ pageTitle }: BackButtonProps) => {
  const navigation = useNavigation<any>();
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <Pressable
        style={styles.button}
        android_ripple={{ color: theme.colors.onSurface + "1F", radius: 24 }}
        onPress={() => {
          Keyboard.dismiss();
          navigation.goBack();
        }}
      >
        <Icon name="arrow-back" size={26} color={theme.colors.onSurface} />
      </Pressable>
      {pageTitle ? (
        <ThemeText
          customStyle={[styles.title, { color: theme.colors.onSurface }]}
          lightColor={theme.colors.onSurface}
          darkColor={theme.colors.onSurface}
          // eslint-disable-next-line react-native/no-raw-text
        >
          {pageTitle}
        </ThemeText>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    zIndex: 10,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingTop: 6,
    paddingBottom: 6,
    minHeight: 60,
  },
  button: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  title: {
    fontSize: 24,
    fontWeight: "500",
    letterSpacing: 0,
    marginLeft: 6,
    flexShrink: 1,
  },
});
