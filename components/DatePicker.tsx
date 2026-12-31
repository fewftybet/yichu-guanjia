import { Pressable, StyleSheet } from "react-native";
import { ThemeText } from "./ThemeText";
import dayjs from "dayjs";
import { Dispatch, SetStateAction } from "react";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store";
import { localization } from "../utils/localization";
import { useTheme } from "react-native-paper";
import { getSurfaceTones } from "../utils/theme";

export const DatePicker = ({
  title,
  isDatePickerVisible,
  date,
  setDate,
  setDatePickerVisibility,
  type = "date",
}: {
  title: string;
  isDatePickerVisible: boolean;
  date: Date;
  setDate: Dispatch<SetStateAction<Date>>;
  setDatePickerVisibility: Dispatch<SetStateAction<boolean>>;
  type?: "date" | "time" | "both";
}) => {
  const theme = useTheme();
  const tones = getSurfaceTones(theme.dark);
  const language =
    useSelector((state: RootState) => state.settings.language) ?? 0;
  const safeDate =
    date && (date as any).getTime
      ? (date as unknown as Date)
      : new Date((date as unknown as any) || Date.now());
  const showTime = type == "time" || type == "both";
  return (
    <>
      <Pressable
        android_ripple={{ color: theme.colors.onSurface + "14" }}
        style={[styles.field, { backgroundColor: tones.high }]}
        onPress={() => {
          setDatePickerVisibility(true);
        }}
      >
        <ThemeText
          lightColor={theme.colors.onSurfaceVariant}
          darkColor={theme.colors.onSurfaceVariant}
        >
          {title}
        </ThemeText>
        <ThemeText
          lightColor={theme.colors.onSurface}
          darkColor={theme.colors.onSurface}
        >
          {date ? dayjs(date).format("DD/MM/YYYY") : ""}
        </ThemeText>
        {showTime && (
          <ThemeText
            lightColor={theme.colors.onSurfaceVariant}
            darkColor={theme.colors.onSurfaceVariant}
          >
            {date ? dayjs(date).format("h:mm a") : localization.Select_Date[language]}
          </ThemeText>
        )}
      </Pressable>
      <DateTimePickerModal
        isVisible={isDatePickerVisible}
        date={safeDate}
        display={
          type == "both" ? "inline" : type == "date" ? "spinner" : "clock"
        }
        mode={type == "both" ? "datetime" : type == "date" ? "date" : "time"}
        onConfirm={(picked: Date) => {
          setDatePickerVisibility(false);
          setDate(picked);
        }}
        onCancel={() => {
          setDatePickerVisibility(false);
        }}
      />
    </>
  );
};

const styles = StyleSheet.create({
  field: {
    width: "88%",
    height: 54,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    overflow: "hidden",
  },
});
