import { View, Image, Text, Pressable } from "react-native";
import { layoutFinder } from "../utils/data";
import { getImageDataUri } from "../utils/imageUri";
import { Dispatch, SetStateAction } from "react";
import { colors } from "../utils/colors";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store";
import { useTheme } from "react-native-paper";
import { getSurfaceTones } from "../utils/theme";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";

export const SelectionItemBox = ({
  image,
  primary,
  secondary,
  tertiary,
  name,
  type,
  id,
  setSelectedIdCollector,
  selectedIdCollector,
}: {
  image: string;
  name: string;
  primary: string;
  secondary: string;
  tertiary: string;
  type: string;
  id: string;
  setSelectedIdCollector: Dispatch<SetStateAction<string[]>>;
  selectedIdCollector: string[];
}) => {
  const boxStyle = "w-[74px] h-[74px]";
  // Derived from the parent collector so the selection stays in sync when it
  // is changed from outside (e.g. "pick from an outfit").
  const isSelected = selectedIdCollector.includes(id);
  const toggleSelected = () => {
    setSelectedIdCollector(prevArray =>
      prevArray.includes(id)
        ? prevArray.filter(item => item !== id)
        : [...prevArray, id],
    );
  };

  const storedCatTypes = useSelector(
    (state: RootState) => state.CategoryList.CategoryCustomTypes,
  );
  const combinedCustomTypes = storedCatTypes
    ? storedCatTypes.flatMap(x => x?.customTypes ?? [])
    : [];
  const theme = useTheme();
  const tones = getSurfaceTones(theme.dark);

  return (
    <Pressable
      onPress={toggleSelected}
      className={`my-1 relative overflow-hidden rounded-2xl ${boxStyle}`}
      style={{ backgroundColor: tones.high }}
      android_ripple={{ color: theme.colors.onSurface + "14" }}
    >
      <Image
        style={{ resizeMode: "contain" }}
        className="w-full h-full absolute z-20 rounded-2xl"
        source={
          isSelected
            ? require("../assets/images/layoutSelection.png")
            : layoutFinder(type, combinedCustomTypes)
        }
      />
      <Text
        style={{
          textShadowColor: colors.black,
          textShadowRadius: 15,
        }}
        className="absolute z-10 rounded-2xl text-center font-medium text-[12px] text-white self-center w-full mt-1 px-1"
        numberOfLines={1}
      >
        {name}
      </Text>
      {image !== "" ? (
        <Image
          style={{ resizeMode: "cover" }}
          className="w-full h-full rounded-2xl"
          source={{ uri: getImageDataUri(image) }}
        />
      ) : (
        <View className={`flex flex-row rounded-2xl overflow-hidden ${boxStyle}`}>
          <View
            style={{
              flex: 1,
              backgroundColor: primary || colors.lightGray,
            }}
          />
          <View
            style={{
              flex: 1,
              backgroundColor: secondary || colors.lightGray,
            }}
          />
          <View
            style={{
              flex: 1,
              backgroundColor: tertiary || colors.lightGray,
            }}
          />
        </View>
      )}
      {isSelected && (
        <View
          style={{
            position: "absolute",
            top: 3,
            right: 3,
            width: 22,
            height: 22,
            borderRadius: 11,
            backgroundColor: theme.colors.primary,
            alignItems: "center",
            justifyContent: "center",
            zIndex: 30,
          }}
        >
          <Icon name="check" size={16} color={theme.colors.onPrimary} />
        </View>
      )}
    </Pressable>
  );
};
