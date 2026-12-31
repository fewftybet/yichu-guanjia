import React, { useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { useDispatch, useSelector } from "react-redux";
import { Button, Checkbox, Chip, useTheme } from "react-native-paper";
import { ThemeView } from "../../components/ThemeView";
import { BackButton } from "../../components/BackButton";
import { ThemeText } from "../../components/ThemeText";
import { CustomInput } from "../../components/CustomInput";
import { SelectionItemBox } from "../../components/SelectionItemBox";
import { addOutfit, updateOutfit } from "../../redux/itemsSlice";
import { RootState } from "../../redux/store";
import { colors } from "../../utils/colors";
import { localization } from "../../utils/localization";
import {
  MAX_OUTFIT_TAGS,
  MAX_OUTFIT_TAG_LENGTH,
  normalizeOutfitTags,
} from "../../utils/outfits";

export const OutfitForm = ({
  navigation,
  route,
}: {
  navigation: any;
  route: any;
}) => {
  const dispatch = useDispatch();
  const storedSettings = useSelector((state: RootState) => state.settings);
  const language = storedSettings.language ?? 0;
  const theme = useTheme();
  const items = useSelector((state: RootState) => state.itemsList.items);
  const outfits = useSelector(
    (state: RootState) => state.itemsList.outfits ?? [],
  );

  const outfitId: string | undefined = route.params?.outfitId;
  const editingOutfit = outfitId
    ? outfits.find(outfit => outfit.id === outfitId)
    : undefined;

  const [name, setName] = useState(editingOutfit?.name ?? "");
  const [notes, setNotes] = useState(editingOutfit?.notes ?? "");
  const [tags, setTags] = useState<string[]>(() =>
    normalizeOutfitTags(editingOutfit?.tags ?? []),
  );
  const [isFavorite, setIsFavorite] = useState(
    editingOutfit?.isFavorite ?? false,
  );
  const [tagInput, setTagInput] = useState("");
  const [tagError, setTagError] = useState<string | null>(null);
  const [selectedIDs, setSelectedIDs] = useState<string[]>(() => {
    const initialIds = editingOutfit?.itemIds ?? [];
    return initialIds.filter(id => items.some(it => it.id === id));
  });
  const [errorsList, setErrorsList] = useState<string[]>([]);

  const selectedItems = useMemo(
    () => items.filter(it => selectedIDs.includes(it.id)),
    [items, selectedIDs],
  );

  const addTagHandler = () => {
    const tag = tagInput.trim();
    if (tag.length === 0) {
      return;
    }
    if (tag.length > MAX_OUTFIT_TAG_LENGTH) {
      setTagError(localization.Outfit_Tag_Too_Long[language]);
      return;
    }
    if (tags.length >= MAX_OUTFIT_TAGS) {
      setTagError(localization.Outfit_Too_Many_Tags[language]);
      return;
    }
    if (tags.some(existing => existing.toLowerCase() === tag.toLowerCase())) {
      setTagError(localization.Outfit_Tag_Exists[language]);
      return;
    }
    setTagError(null);
    setTags(prev => [...prev, tag]);
    setTagInput("");
  };

  const removeTagHandler = (tag: string) => {
    setTags(prev => prev.filter(existing => existing !== tag));
    setTagError(null);
  };

  const saveHandler = () => {
    const errors: string[] = [];
    if (name.trim().length === 0) {
      errors.push(localization.Outfit_Name_Required[language]);
    }
    if (name.length > 20) {
      errors.push(localization.Outfit_Name_Too_Long[language]);
    }
    if (selectedIDs.length === 0) {
      errors.push(localization.Outfit_No_Items[language]);
    }
    if (errors.length > 0) {
      setErrorsList(errors);
      return;
    }
    setErrorsList([]);

    const payload = {
      name: name.trim(),
      notes: notes,
      itemIds: selectedItems.map(it => it.id),
      tags: tags,
      isFavorite: isFavorite,
    };

    if (outfitId) {
      if (!editingOutfit) {
        // The outfit was deleted while this form was open.
        navigation.goBack();
        return;
      }
      dispatch(updateOutfit({ id: outfitId, ...payload }));
    } else {
      dispatch(addOutfit(payload));
    }
    navigation.goBack();
  };

  const inputTheme = {
    outlineColor: theme.colors.outlineVariant,
    activeOutlineColor: theme.colors.primary,
    selectionColor: theme.colors.primary,
  };

  return (
    <ThemeView>
      <BackButton
        pageTitle={
          outfitId
            ? localization.Edit_Outfit[language]
            : localization.New_Outfit[language]
        }
      />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.formColumn}>
          <CustomInput
            mode="outlined"
            {...inputTheme}
            textContentType="name"
            style={styles.input}
            label={localization.Outfit_Name[language]}
            value={name}
            onChange={(text: any) => setName(text.nativeEvent.text)}
          />
          <CustomInput
            mode="outlined"
            {...inputTheme}
            textContentType="none"
            textArea={true}
            style={styles.input}
            label={localization.Outfit_Notes[language]}
            value={notes}
            onChange={(text: any) => setNotes(text.nativeEvent.text)}
          />
        </View>

        <Checkbox.Item
          label={localization.Outfit_Favorite[language]}
          status={isFavorite ? "checked" : "unchecked"}
          onPress={() => setIsFavorite(prev => !prev)}
          color={theme.colors.primary}
          position="leading"
          labelStyle={[
            styles.favoriteLabel,
            { color: theme.colors.onSurface },
          ]}
          style={styles.favoriteItem}
        />

        <View style={styles.tagsSection}>
          <ThemeText
            lightColor={theme.colors.onSurface}
            darkColor={theme.colors.onSurface}
            customStyle={styles.sectionTitle}
          >
            {localization.Outfit_Tags[language]} ({tags.length}/
            {MAX_OUTFIT_TAGS})
          </ThemeText>
          <View style={styles.tagInputRow}>
            <CustomInput
              mode="outlined"
              {...inputTheme}
              style={styles.tagInput}
              label={localization.Outfit_Tag[language]}
              placeholder={localization.Outfit_Tag_Placeholder[language]}
              value={tagInput}
              onChange={(text: any) => {
                setTagInput(text.nativeEvent.text);
                if (tagError) {
                  setTagError(null);
                }
              }}
            />
            <Button
              mode="contained-tonal"
              icon="plus"
              onPress={addTagHandler}
              style={styles.addTagButton}
              contentStyle={styles.addTagButtonContent}
              labelStyle={styles.addTagButtonLabel}
            >
              {localization.Outfit_Add_Tag[language]}
            </Button>
          </View>
          {tagError ? (
            <Text style={[styles.tagErrorText, { color: theme.colors.error }]}>
              {tagError}
            </Text>
          ) : null}
          {tags.length > 0 && (
            <Animated.View entering={FadeIn.duration(180)}>
              <View style={styles.tagsWrap}>
                {tags.map(tag => (
                  <Chip
                    key={tag}
                    onClose={() => removeTagHandler(tag)}
                    style={styles.tagChip}
                    textStyle={styles.tagChipText}
                  >
                    {tag}
                  </Chip>
                ))}
              </View>
              <ThemeText
                lightColor={theme.colors.onSurfaceVariant}
                darkColor={theme.colors.onSurfaceVariant}
                customStyle={styles.tagsHint}
              >
                {localization.Outfit_Tags_Hint[language]}
              </ThemeText>
            </Animated.View>
          )}
        </View>

        <View style={styles.itemsHeader}>
          <ThemeText
            lightColor={theme.colors.onSurface}
            darkColor={theme.colors.onSurface}
            customStyle={styles.sectionTitle}
          >
            {localization.Items[language]} ({selectedItems.length}/
            {items.length})
          </ThemeText>
          {selectedIDs.length > 0 && (
            <Button
              mode="text"
              textColor={theme.colors.error}
              compact
              onPress={() => setSelectedIDs([])}
            >
              {localization.Reset[language]}
            </Button>
          )}
        </View>

        <View style={styles.gridRow}>
          {items.map(it => (
            <View key={it.id} style={styles.gridItem}>
              <SelectionItemBox
                primary={it.primaryColor || colors.white}
                secondary={it.secondaryColor || colors.white}
                tertiary={it.tertiaryColor || colors.white}
                image={it.image}
                name={it.name}
                type={it.type}
                id={it.id}
                setSelectedIdCollector={setSelectedIDs}
                selectedIdCollector={selectedIDs}
              />
            </View>
          ))}
        </View>

        {errorsList.length > 0 && (
          <View style={styles.errorsWrap}>
            {errorsList.map((error, index) => (
              <Text
                key={index}
                style={[styles.errorText, { color: theme.colors.error }]}
              >
                {error}
              </Text>
            ))}
          </View>
        )}

        <Button
          mode="contained"
          icon="check"
          onPress={saveHandler}
          style={styles.saveButton}
          contentStyle={styles.saveButtonContent}
          labelStyle={styles.saveButtonLabel}
        >
          {localization.Save[language]}
        </Button>
      </ScrollView>
    </ThemeView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 40,
  },
  formColumn: {
    alignItems: "center",
    rowGap: 4,
    marginTop: 6,
  },
  input: {
    width: "88%",
  },
  favoriteItem: {
    width: "88%",
    alignSelf: "center",
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  favoriteLabel: {
    fontSize: 16,
  },
  tagsSection: {
    width: "88%",
    alignSelf: "center",
    marginTop: 4,
  },
  tagInputRow: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 8,
  },
  tagInput: {
    flex: 1,
  },
  addTagButton: {
    borderRadius: 12,
  },
  addTagButtonContent: {
    minHeight: 44,
    paddingVertical: 8,
  },
  addTagButtonLabel: {
    fontSize: 15,
    letterSpacing: 0,
  },
  tagErrorText: {
    fontSize: 15,
    marginTop: 4,
  },
  tagsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 10,
    rowGap: 4,
    columnGap: 4,
  },
  tagChip: {
    backgroundColor: "#E8DEF8",
  },
  tagChipText: {
    fontSize: 15,
    color: "#1D192B",
  },
  tagsHint: {
    fontSize: 13,
    marginTop: 4,
  },
  itemsHeader: {
    width: "88%",
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 14,
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  gridRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 10,
  },
  gridItem: {
    width: "25%",
    alignItems: "center",
    paddingVertical: 5,
  },
  errorsWrap: {
    alignItems: "center",
    marginTop: 8,
  },
  errorText: {
    fontSize: 15,
    marginBottom: 2,
  },
  saveButton: {
    marginHorizontal: 28,
    marginTop: 20,
    borderRadius: 24,
  },
  saveButtonContent: {
    minHeight: 52,
    paddingVertical: 10,
  },
  saveButtonLabel: {
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 0,
  },
});
