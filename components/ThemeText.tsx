import { ReactNode } from "react";
import { Text, StyleProp, TextStyle } from "react-native";
import { useTheme } from "react-native-paper";

export const ThemeText = ({
  classNameStyle,
  customStyle,
  darkColor,
  lightColor,
  children,
}: {
  children?: ReactNode;
  classNameStyle?: string;
  customStyle?: StyleProp<TextStyle>;
  darkColor?: string;
  lightColor?: string;
}) => {
  const theme = useTheme();
  const color = theme.dark
    ? darkColor ?? theme.colors.onSurface
    : lightColor ?? theme.colors.onSurfaceVariant;
  return (
    <Text
      className={classNameStyle || ""}
      style={[{ color }, customStyle]}
    >
      {children}
    </Text>
  );
};
