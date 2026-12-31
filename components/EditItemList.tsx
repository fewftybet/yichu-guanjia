import {
  Image,
  StyleProp,
  StyleSheet,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { CustomInput } from "../components/CustomInput";
import { useDispatch, useSelector } from "react-redux";
import { ThemeText } from "../components/ThemeText";
import {
  deleteCollection,
  itemRefresher,
  updateCollection,
} from "../redux/itemsSlice";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { colors as appColors, getContrastColor } from "./../utils/colors";
import {
  changeCategoryTypeByIndex,
  changeCategoryTypesIcon,
  deleteBuiltInType,
  delCategoryTypeByIndex,
  renameBuiltInType,
} from "../redux/categoriesSlice";
import { categoryLayoutIcons } from "../utils/data";
import { useTheme } from "react-native-paper";
import { getSurfaceTones } from "../utils/theme";
import { RootState } from "../redux/store";
import ColorModal from "./ColorModal";

export const EditItemList = ({
  item,
  setRefresh,
  CollectionsState,
  isCatType = false, // for category types
  catIndex,
  isBuiltInType = false,
  typeValue,
  customTypeIndex,
  containerStyle,
}: {
  item: any;
  setRefresh: Dispatch<SetStateAction<boolean>>;
  CollectionsState: any[];
  isCatType?: boolean;
  ignoreNum?: number;
  currentIndex?: number;
  catIndex?: number;
  isBuiltInType?: boolean;
  typeValue?: string;
  customTypeIndex?: number;
  containerStyle?: StyleProp<ViewStyle>;
}) => {
  const [enableEditing, setEnableEditing] = useState(false);
  const dispatch = useDispatch();
  const theme = useTheme();
  const tones = getSurfaceTones(theme.dark);
  const language = useSelector(
    (state: RootState) => state.settings.language ?? 0,
  );
  const [newNameInput, setNewNameInput] = useState(item.label || "");
  const [iconIndex, setIconIndex] = useState(item?.icon ?? 0);
  const [isColorVisible, setIsColorVisible] = useState(false);
  const [itemColors, setItemColors] = useState([item.color || "#fff"]);

  useEffect(() => {
    setNewNameInput(item.label || "");
  }, [item.label]);

  const contrastColor = getContrastColor(item.color || "#fff");
  const textColor = isCatType ? theme.colors.onSurface : contrastColor;

  const handleCategoryIconChange = () => {
    const nextIconIndex =
      iconIndex + 1 >= categoryLayoutIcons.length ? 0 : iconIndex + 1;

    setIconIndex(nextIconIndex);
    dispatch(
      changeCategoryTypesIcon({
        index: catIndex ?? 0,
        typeIndex: customTypeIndex ?? 0,
        iconIndex: nextIconIndex,
      }),
    );
  };

  const handleEditPress = () => {
    if (!enableEditing) {
      setNewNameInput(item.label || "");
      setEnableEditing(true);
      return;
    }
    const trimmed = newNameInput.trim();
    if (trimmed.length === 0 || trimmed.length > 20) {
      return;
    }
    const duplicate = CollectionsState.some(
      x =>
        x.label?.toLowerCase() === trimmed.toLowerCase() &&
        x.label?.toLowerCase() !== (item.label || "").toLowerCase(),
    );
    if (duplicate) {
      return;
    }
    if (isCatType) {
      if (isBuiltInType) {
        dispatch(
          renameBuiltInType({
            index: catIndex ?? 0,
            value: typeValue ?? item.value,
            newLabel: trimmed,
            language,
          }),
        );
      } else {
        dispatch(
          changeCategoryTypeByIndex({
            index: catIndex ?? 0,
            typeIndex: customTypeIndex ?? 0,
            typeName: trimmed,
          }),
        );
      }
    } else {
      dispatch(
        updateCollection({
          name: item.label,
          newName: trimmed,
          color: itemColors[0],
        }),
      );
    }
    setEnableEditing(false);
    setRefresh(prev => !prev);
  };

  const handleDeletePress = () => {
    if (isCatType) {
      if (isBuiltInType) {
        dispatch(
          deleteBuiltInType({
            index: catIndex ?? 0,
            value: typeValue ?? item.value,
          }),
        );
      } else {
        dispatch(
          delCategoryTypeByIndex({
            index: catIndex ?? 0,
            typeIndex: customTypeIndex ?? 0,
          }),
        );
      }
    } else {
      dispatch(deleteCollection({ name: item.label }));
      dispatch(itemRefresher());
    }
    setEnableEditing(false);
    setRefresh(prev => !prev);
  };

  return (
    <View
      style={[
        styles.container,
        containerStyle,
        {
          backgroundColor: isCatType
            ? theme.dark
              ? tones.high
              : "#FFFFFF"
            : item.color ?? appColors.white,
          borderColor: isCatType
            ? theme.colors.outlineVariant
            : appColors.mainGreen,
        },
      ]}
    >
      <ColorModal
        colors={itemColors}
        setColors={setItemColors}
        visible={isColorVisible}
        setVisible={setIsColorVisible}
        colorSelection={0}
      />
      {enableEditing ? (
        <View style={styles.inputWrapper}>
          <CustomInput
            mode="outlined"
            outlineColor={theme.colors.outlineVariant}
            selectionColor={theme.colors.primary}
            activeOutlineColor={theme.colors.primary}
            textContentType="name"
            style={styles.editInput}
            value={newNameInput}
            onChangeText={text => setNewNameInput(text)}
          />
        </View>
      ) : (
        <ThemeText
          customStyle={[styles.itemLabel, { color: textColor }]}
          lightColor={textColor}
          darkColor={textColor}
        >
          {item.label}
        </ThemeText>
      )}
      {enableEditing && !isCatType && (
        <View style={styles.paletteWrapper}>
          <TouchableOpacity
            onPress={() => setIsColorVisible(true)}
            style={styles.paletteButton}
          >
            <Icon name="palette" size={26} color={contrastColor} />
          </TouchableOpacity>
        </View>
      )}
      {isCatType && !isBuiltInType && !enableEditing && (
        <TouchableOpacity
          style={styles.iconButton}
          onPress={handleCategoryIconChange}
        >
          <Image
            style={styles.iconImage}
            source={categoryLayoutIcons[iconIndex]}
          />
        </TouchableOpacity>
      )}
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleEditPress}
          accessibilityLabel="edit"
        >
          <Icon
            name={enableEditing ? "check-bold" : "note-edit"}
            size={26}
            color={textColor}
          />
        </TouchableOpacity>
        {!enableEditing && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleDeletePress}
            accessibilityLabel="delete"
          >
            <Icon
              name="delete"
              size={30}
              color={
                isCatType
                  ? theme.colors.error
                  : contrastColor === appColors.white
                  ? appColors.brightRed
                  : appColors.red
              }
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "88%",
    minHeight: 62,
    borderRadius: 16,
    alignSelf: "center",
    marginBottom: 12,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  inputWrapper: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  editInput: {
    minHeight: 44,
  },
  itemLabel: {
    fontWeight: "600",
    fontSize: 17,
    marginLeft: 16,
    flex: 1,
    paddingRight: 8,
  },
  paletteWrapper: {
    marginRight: 8,
  },
  paletteButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  iconButton: {
    borderColor: appColors.mainGreen,
    borderWidth: 2,
    borderStyle: "solid",
    borderRadius: 8,
    marginRight: 4,
  },
  iconImage: {
    width: 30,
    height: 30,
    borderRadius: 6,
  },
  actionsRow: {
    flexDirection: "row",
  },
  actionButton: {
    width: 52,
    minHeight: 56,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
});
