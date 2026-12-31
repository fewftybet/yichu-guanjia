import { StyleSheet, TextInput, View } from "react-native";
import {
  TextInput as TextInput2,
  TextInputProps,
  useTheme,
} from "react-native-paper";

export interface CustomInputProps extends TextInputProps {
  left?: React.ReactElement;
  right?: React.ReactElement;
  textArea?: boolean;
}
export const CustomInput = ({
  left,
  right,
  textArea = false,
  ...props
}: CustomInputProps) => {
  const theme = useTheme();
  return (
    <TextInput2
    multiline={textArea}
    numberOfLines={textArea ? 4 : 1}
    theme={{
      roundness: 12,
      colors: {
        background: theme.colors.surface,
      },
    }}
    {...props}
    render={inputProps => (
      <View style={styles.inputContainer}>
        {left && <View style={styles.customLeft}>{left}</View>}
        <TextInput
          className={`${right ? "w-10/12" : "w-full"}`}
          {...inputProps}
        />
        {right && <View style={styles.customRight}>{right}</View>}
      </View>
    )}
    />
  );
};

const styles = StyleSheet.create({
  inputContainer: {
    flexDirection: "row",
  },
  customLeft: {
    position: "absolute",
    left: 0,
    marginVertical: 15,
    paddingHorizontal: 10,
  },
  customRight: {
    position: "absolute",
    right: 0,
    marginVertical: 15,
    paddingHorizontal: 10,
  },
});
