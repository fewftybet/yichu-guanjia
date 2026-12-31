import { ReactElement, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { ThemeText } from "./ThemeText";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../redux/store";
import { toggleCollection } from "../redux/itemsSlice";
import { colors } from "../utils/colors";
import { useTheme } from "react-native-paper";
import { getSurfaceTones } from "../utils/theme";

/**
 * Material 3 style expandable section card used for wardrobe collections.
 */
export const CollectionContainer = ({
  label,
  children,
  color = colors.gray,
  LaundryReminder = false,
}: {
  label: string;
  children: ReactElement;
  color?: string;
  LaundryReminder?: boolean;
}) => {
  const collectionTags = useSelector(
    (state: RootState) => state.itemsList.collectionTags,
  );
  const [isFolded, setIsFolded] = useState(
    LaundryReminder
      ? false
      : collectionTags.find(x => x.label === label)?.isOpen,
  );

  const theme = useTheme();
  const tones = getSurfaceTones(theme.dark);
  const dispatch = useDispatch();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.dark ? tones.low : tones.container },
      ]}
    >
      <Pressable
        onPress={() => {
          setIsFolded(prev => !prev);
          !LaundryReminder && dispatch(toggleCollection({ name: label }));
        }}
        android_ripple={{ color: theme.colors.onSurface + "14" }}
        style={styles.header}
      >
        <View style={styles.headerLeft}>
          {LaundryReminder ? (
            <Icon
              name="washing-machine"
              color={theme.colors.tertiary}
              size={22}
            />
          ) : (
            <View
              style={[
                styles.dot,
                { backgroundColor: color || theme.colors.primary },
              ]}
            />
          )}
          <ThemeText
            lightColor={theme.colors.onSurface}
            darkColor={theme.colors.onSurface}
            customStyle={styles.headerText}
          >
            {label}
          </ThemeText>
        </View>
        <Icon
          color={theme.colors.onSurfaceVariant}
          name={isFolded ? "chevron-down" : "chevron-up"}
          size={24}
        />
      </Pressable>
      {isFolded && <View style={styles.childrenContainer}>{children}</View>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    borderRadius: 20,
    marginBottom: 10,
    overflow: "hidden",
  },
  header: {
    width: "100%",
    minHeight: 54,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  headerText: {
    fontSize: 17,
    fontWeight: "600",
  },
  childrenContainer: {
    minHeight: 72,
    paddingHorizontal: 4,
    paddingBottom: 8,
  },
});
