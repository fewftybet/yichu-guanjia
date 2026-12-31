import { Keyboard, StyleSheet, Text, View, FlatList } from "react-native";
import { ThemeView } from "../../components/ThemeView";
import { localization } from "../../utils/localization";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../redux/store";
import { BackButton } from "../../components/BackButton";
import { useMemo, useState } from "react";
import { CustomInput } from "../../components/CustomInput";
import { Button, useTheme } from "react-native-paper";
import { addTypeToCategory } from "../../redux/categoriesSlice";
import { EditItemList } from "../../components/EditItemList";
import {
  getCategoryTypeOptions,
  type CategoryTypeOption,
} from "../../utils/categoryTypes";

export const EditCategory = ({ route }: { navigation: any; route: any }) => {
  const { categoryIndex } = route.params;
  const storedSettings = useSelector((state: RootState) => state.settings);
  const language = storedSettings.language ?? 0;
  const theme = useTheme();
  const [refresh, setRefresh] = useState(false);
  const [errorsList, setErrorsList] = useState<string[]>([]);
  const [newType, setNewType] = useState("");
  const dispatch = useDispatch();

  const storedCatTypes = useSelector(
    (state: RootState) => state.CategoryList?.CategoryCustomTypes ?? [],
  );

  const catData: CategoryTypeOption[] = useMemo(
    () =>
      getCategoryTypeOptions(
        categoryIndex,
        language,
        storedCatTypes?.[categoryIndex],
      ),
    [categoryIndex, language, storedCatTypes],
  );

  const builtInCount = catData.filter(x => x.isBuiltIn).length;

  function addTypeHandler() {
    const errors: string[] = [];
    const trimmed = newType.trim();

    if (trimmed.length <= 0) {
      errors.push(localization.Error_Name_Required[language]);
    }
    if (trimmed.length > 20) {
      errors.push(localization.Error_Name_Too_Long[language]);
    }
    if (
      catData.some(x => x.label.toLowerCase() === trimmed.toLowerCase()) ||
      (storedCatTypes?.[categoryIndex]?.customTypes ?? []).some(
        x => x.label.toLowerCase() === trimmed.toLowerCase(),
      )
    ) {
      errors.push(localization.Error_Name_Different[language]);
    }
    if (errors.length > 0) {
      setErrorsList(errors);
      return;
    }
    setErrorsList([]);
    dispatch(
      addTypeToCategory({
        index: categoryIndex,
        typeName: trimmed,
      }),
    );
    setNewType("");
  }

  return (
    <ThemeView>
      <BackButton pageTitle={localization.Edit_Category[language]} />
      <View style={styles.addSection}>
        <CustomInput
          mode="outlined"
          outlineColor={theme.colors.outlineVariant}
          selectionColor={theme.colors.primary}
          activeOutlineColor={theme.colors.primary}
          textContentType="name"
          style={styles.customWidth}
          label={localization.Add_Type[language]}
          value={newType}
          onChange={(text: any) => setNewType(text.nativeEvent.text)}
        />
        {errorsList.length > 0 && (
          <View>
            {errorsList.map((error, index) => {
              return (
                <Text
                  key={index}
                  style={[styles.errorText, { color: theme.colors.error }]}
                >
                  {error}
                </Text>
              );
            })}
          </View>
        )}
        <Button
          mode="contained"
          icon="plus"
          onPress={() => {
            addTypeHandler();
            Keyboard.dismiss();
          }}
          contentStyle={styles.addButtonContent}
          labelStyle={styles.addButtonLabel}
          style={styles.addButton}
        >
          {localization.Add_Type[language]}
        </Button>
      </View>
      <FlatList
        numColumns={1}
        extraData={refresh}
        data={catData}
        keyExtractor={(item, index) => `${item.value}-${index}`}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item, index }) => (
          <View style={styles.rowWrap}>
            <EditItemList
              item={item}
              setRefresh={setRefresh}
              CollectionsState={catData}
              isCatType={true}
              catIndex={categoryIndex}
              isBuiltInType={item.isBuiltIn}
              typeValue={item.value}
              customTypeIndex={item.isBuiltIn ? undefined : index - builtInCount}
              currentIndex={index}
              key={`${item.value}-${index}`}
            />
          </View>
        )}
      />
    </ThemeView>
  );
};

const styles = StyleSheet.create({
  addSection: {
    alignItems: "center",
    rowGap: 8,
    marginTop: 10,
    marginBottom: 6,
  },
  customWidth: { width: "88%" },
  errorText: { fontSize: 15 },
  addButton: { borderRadius: 24, marginTop: 4 },
  addButtonContent: { minHeight: 46, paddingVertical: 8, paddingHorizontal: 20 },
  addButtonLabel: { fontSize: 16, fontWeight: "600", letterSpacing: 0 },
  listContent: { paddingBottom: 40 },
  rowWrap: { alignItems: "center" },
});
