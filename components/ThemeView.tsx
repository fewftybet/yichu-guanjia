import { ComponentProps, ReactNode } from "react";
import { View } from "react-native";
import { useTheme } from "react-native-paper";

export const ThemeView = ({
  classNameStyle,
  customStyle,
  children,
}: {
  children: ReactNode;
  classNameStyle?: ComponentProps<"div">["className"];
  customStyle?: {};
}) => {
  const theme = useTheme();
  return (
    <View
      className={classNameStyle || ""}
      style={[
        {
          flex: 1,
          backgroundColor: theme.colors.surface,
        },
        customStyle,
      ]}
    >
      {children}
    </View>
  );
};
