import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { AddNewCloths } from "../screens/bottomNav/AddNewCloths";
import { HomeBottom } from "../screens/bottomNav/HomeBottom";
import React, { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { useTheme } from "react-native-paper";
import { OutfitLog } from "../screens/bottomNav/OutfitLog";
import { localization } from "../utils/localization";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store";
import { getSurfaceTones } from "../utils/theme";

const Tab = createBottomTabNavigator();

const SPRING_CONFIG = { damping: 18, stiffness: 220, mass: 0.8 };

const TabItem = ({
  label,
  focused,
  icon,
  onPress,
}: {
  label: string;
  focused: boolean;
  icon: string;
  onPress: () => void;
}) => {
  const theme = useTheme();
  const indicator = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    indicator.value = withSpring(focused ? 1 : 0, SPRING_CONFIG);
  }, [focused, indicator]);

  const indicatorStyle = useAnimatedStyle(() => ({
    opacity: 0.25 + 0.75 * indicator.value,
    transform: [{ scale: 0.55 + 0.45 * indicator.value }],
  }));

  return (
    <Pressable
      onPress={onPress}
      style={styles.tabItem}
      android_ripple={{ color: theme.colors.onSurface + "14", borderless: true }}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
    >
      <View style={styles.pillWrap}>
        <Animated.View
          style={[
            styles.pill,
            { backgroundColor: theme.colors.secondaryContainer },
            indicatorStyle,
          ]}
        />
        <Icon
          name={icon}
          size={26}
          color={
            focused
              ? theme.colors.onSecondaryContainer
              : theme.colors.onSurfaceVariant
          }
        />
      </View>
      <Text
        style={[
          styles.tabLabel,
          {
            color: focused
              ? theme.colors.onSurface
              : theme.colors.onSurfaceVariant,
            fontWeight: focused ? "700" : "500",
          },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
};

const AddFab = ({ onPress }: { onPress: () => void }) => {
  const theme = useTheme();
  const scale = useSharedValue(1);
  const fabStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.92, SPRING_CONFIG);
      }}
      onPressOut={() => {
        scale.value = withSpring(1, SPRING_CONFIG);
      }}
      accessibilityRole="button"
    >
      <Animated.View
        style={[
          styles.fab,
          {
            backgroundColor: theme.colors.primaryContainer,
            shadowColor: theme.colors.shadow,
          },
          fabStyle,
        ]}
      >
        <Icon name="plus" size={30} color={theme.colors.onPrimaryContainer} />
      </Animated.View>
    </Pressable>
  );
};

/**
 * Material 3 navigation bar: two destinations with pill indicators and a
 * central FAB that opens the add flow (pattern used across compose-samples).
 */
const M3TabBar = ({ state, navigation }: any) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const tones = getSurfaceTones(theme.dark);
  const language = useSelector(
    (state: RootState) => state.settings.language ?? 0,
  );
  const go = (index: number) => {
    const route = state.routes[index];
    const event = navigation.emit({
      type: "tabPress",
      target: route.key,
      canPreventDefault: true,
    });
    if (state.index !== index && !event.defaultPrevented) {
      navigation.navigate({ name: route.name, merge: true });
    }
  };

  // The add flow is a full-screen animated screen with its own back button.
  if (state.routes[state.index]?.name === "Add") {
    return null;
  }

  return (
    <View
      style={[
        styles.tabBar,
        {
          backgroundColor: tones.container,
          borderTopColor: theme.colors.outlineVariant,
          paddingBottom: Math.max(insets.bottom, 10),
        },
      ]}
    >
      <TabItem
        label={localization.My_closet[language]}
        focused={state.index === 0}
        icon={state.index === 0 ? "wardrobe" : "wardrobe-outline"}
        onPress={() => go(0)}
      />
      <AddFab onPress={() => navigation.navigate("Add")} />
      <TabItem
        label={localization.Outfit_Log[language]}
        focused={state.index === 2}
        icon={state.index === 2 ? "clipboard-text" : "clipboard-text-outline"}
        onPress={() => go(2)}
      />
    </View>
  );
};

export default function MyTabs() {
  const storedSettings = useSelector((state: RootState) => state.settings);
  return (
    <Tab.Navigator
      tabBar={(props: any) => <M3TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        animation: "fade" as const,
      }}
      initialRouteName={localization.My_closet[storedSettings.language]}
    >
      <Tab.Screen
        name={localization.My_closet[storedSettings.language]}
        component={HomeBottom}
      />
      <Tab.Screen name="Add" component={AddNewCloths} />
      <Tab.Screen
        name={localization.Outfit_Log[storedSettings.language]}
        component={OutfitLog}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 2,
  },
  pillWrap: {
    width: 68,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  pill: {
    position: "absolute",
    width: 68,
    height: 34,
    borderRadius: 17,
  },
  tabLabel: {
    fontSize: 14,
    marginTop: 2,
    textAlign: "center",
  },
  fab: {
    width: 62,
    height: 62,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 14,
    elevation: 6,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.28,
    shadowRadius: 4,
  },
});
