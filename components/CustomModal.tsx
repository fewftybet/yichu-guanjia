import { ReactElement } from "react";
import { StyleSheet } from "react-native";
import { useTheme } from "react-native-paper";
import { Button, Dialog, Portal } from "react-native-paper";
import { localization } from "../utils/localization";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store";

const CustomModal = ({
  setVisible,
  visible,
  label,
  minHeight = 200,
  maxHeight,
  showClose = true,
  children,
}: {
  setVisible: (visible: boolean) => void;
  visible: boolean;
  label?: string;
  minHeight?: number;
  maxHeight?: number;
  showClose?: boolean;
  children: ReactElement;
}) => {
  const theme = useTheme();
  const storedSettings = useSelector((state: RootState) => state.settings);
  return (
    <Portal>
      <Dialog
        visible={visible}
        onDismiss={() => setVisible(false)}
        style={{
          minHeight: minHeight,
          maxHeight: maxHeight,
          backgroundColor: theme.dark ? "#2B2930" : "#ECE6F0",
          borderRadius: 28,
        }}
      >
        {label && (
          <Dialog.Title
            style={[
              styles.title,
              { color: theme.colors.onSurface },
            ]}
          >
            {label}
          </Dialog.Title>
        )}
        <Dialog.Content>{children}</Dialog.Content>
        {showClose && (
          <Dialog.Actions>
            <Button mode="text" onPress={() => setVisible(false)}>
              {localization.Close[storedSettings.language]}
            </Button>
          </Dialog.Actions>
        )}
      </Dialog>
    </Portal>
  );
};

const styles = StyleSheet.create({
  title: {
    textAlign: "center",
    fontSize: 24,
    fontWeight: "500",
    paddingHorizontal: 16,
    marginHorizontal: 0,
  },
});

export default CustomModal;
