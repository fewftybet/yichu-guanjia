import { useSelector } from "react-redux";
import { ThemeView } from "../../components/ThemeView";
import {
  ScrollView,
  View,
  StyleSheet,
} from "react-native";
import React, { useState, useMemo } from "react";
import { CollectionContainer } from "../../components/CollectionContainer";
import {
  filterCollectionsBySearch,
  filterItemsBySearch,
} from "../../utils/filters";
import {
  getCollectionSortValue,
  getOrderedCollectionTags,
} from "../../utils/collectionOrder";
import { Button, Chip, Searchbar, Snackbar, useTheme } from "react-native-paper";
import { RootState } from "../../redux/store";
import { item } from "../../redux/itemsSlice";
import { SelectionItemBox } from "../../components/SelectionItemBox";
import { useNavigation } from "@react-navigation/native";
import { BackButton } from "../../components/BackButton";
import { colors } from "../../utils/colors";
import { localization } from "../../utils/localization";
import { ThemeText } from "../../components/ThemeText";
import { getSurfaceTones } from "../../utils/theme";

export const ItemSelector = () => {
  const itemsState = useSelector((state: RootState) => state.itemsList);
  const storedSettings = useSelector((state: RootState) => state.settings);
  const [search, setSearch] = useState("");
  const [selectedIdCollector, setSelectedIdCollector] = useState<string[]>([]);
  const navigation = useNavigation<any>();
  const [visible, setVisible] = useState(false);
  const theme = useTheme();
  const tones = getSurfaceTones(theme.dark);
  const language = storedSettings.language ?? 0;

  const onToggleSnackBar = () => setVisible(!visible);
  const onDismissSnackBar = () => setVisible(false);

  const outfitChips = useMemo(() => {
    const existingIds = new Set(itemsState.items.map(x => x.id));
    return (itemsState.outfits ?? [])
      .map(outfit => ({
        outfit,
        validIds: outfit.itemIds.filter(id => existingIds.has(id)),
      }))
      .filter(entry => entry.validIds.length > 0);
  }, [itemsState.outfits, itemsState.items]);

  const toggleOutfitSelection = (ids: string[]) => {
    if (ids.length === 0) return;
    setSelectedIdCollector(prev => {
      const allSelected = ids.every(id => prev.includes(id));
      if (allSelected) {
        return prev.filter(id => !ids.includes(id));
      }
      return Array.from(new Set([...prev, ...ids]));
    });
  };

  const groupedData = useMemo(() => {
    let collections: item[][] = [];
    let tags = getOrderedCollectionTags(
      itemsState.collectionTags,
      getCollectionSortValue(storedSettings.collectionSortValue),
    );
    let items = itemsState.items;

    if (tags.length > 0) {
      for (let i = 0; i < tags.length; i++) {
        const col = items.filter(x => x.collection?.includes(tags[i].value));
        collections.push(col);
      }
    }

    const nonCollected = items.filter(
      x => !x.collection || x.collection.length === 0,
    );

    return {
      tags,
      collections: filterCollectionsBySearch(collections, search),
      nonCollected: filterItemsBySearch(nonCollected, search),
    };
  }, [
    itemsState.items,
    itemsState.collectionTags,
    search,
    storedSettings.collectionSortValue,
  ]);

  const isRTL = language === 1;

  return (
    <ThemeView>
      <BackButton pageTitle={localization.SelectItems[language]} />

      <View style={styles.searchContainer}>
        <Searchbar
          theme={{
            roundness: 28,
            colors: {
              onSurfaceVariant: theme.colors.onSurfaceVariant,
              elevation: { level3: tones.high },
            },
          }}
          style={[
            styles.searchBar,
            {
              backgroundColor: tones.high,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
          inputStyle={{
            textAlign: isRTL ? "right" : "left",
            minHeight: 0,
            paddingVertical: 0,
            fontSize: 17,
          }}
          value={search}
          selectionColor={theme.colors.primary}
          placeholder={
            localization.SearchPlaceholder?.[language] || "Search"
          }
          onChangeText={text => setSearch(text)}
          onClearIconPress={() => setSearch("")}
          elevation={0}
        />
      </View>

      {outfitChips.length > 0 && (
        <View style={styles.outfitPicker}>
          <ThemeText
            lightColor={theme.colors.onSurfaceVariant}
            darkColor={theme.colors.onSurfaceVariant}
            customStyle={styles.outfitPickerLabel}
          >
            {localization.Pick_From_Outfit[language]}
          </ThemeText>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.outfitChipsRow}
          >
            {outfitChips.map(({ outfit, validIds }) => {
              const allSelected = validIds.every(id =>
                selectedIdCollector.includes(id),
              );
              return (
                <Chip
                  key={outfit.id}
                  icon={outfit.isFavorite ? "star" : "hanger"}
                  selected={allSelected}
                  showSelectedOverlay
                  onPress={() => toggleOutfitSelection(validIds)}
                  style={{
                    backgroundColor: allSelected
                      ? theme.colors.secondaryContainer
                      : tones.high,
                  }}
                  selectedColor={theme.colors.onSecondaryContainer}
                  textStyle={styles.outfitChipText}
                >
                  {outfit.name} · {validIds.length}
                </Chip>
              );
            })}
          </ScrollView>
        </View>
      )}

      <View style={styles.listContainer}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {groupedData.tags.map((collection, index) => {
            const collectionItems = groupedData.collections[index];
            if (!collectionItems || collectionItems.length === 0) return null;

            return (
              <CollectionContainer
                key={`col-${collection.value}`}
                color={collection.color ?? theme.colors.primary}
                label={collection.label}
              >
                <View style={styles.gridRow}>
                  {collectionItems.map(collectionItem => (
                    <View key={collectionItem.id} style={styles.gridItem}>
                      <SelectionItemBox
                        primary={collectionItem.primaryColor || colors.white}
                        secondary={
                          collectionItem.secondaryColor || colors.white
                        }
                        tertiary={collectionItem.tertiaryColor || colors.white}
                        image={collectionItem.image}
                        name={collectionItem.name}
                        type={collectionItem.type}
                        id={collectionItem.id}
                        setSelectedIdCollector={setSelectedIdCollector}
                        selectedIdCollector={selectedIdCollector}
                      />
                    </View>
                  ))}
                </View>
              </CollectionContainer>
            );
          })}

          {groupedData.nonCollected.length > 0 && (
            <View style={styles.gridRow}>
              {groupedData.nonCollected.map(nonCollectedItem => (
                <View key={nonCollectedItem.id} style={styles.gridItem}>
                  <SelectionItemBox
                    primary={nonCollectedItem.primaryColor || colors.white}
                    secondary={
                      nonCollectedItem.secondaryColor || colors.white
                    }
                    tertiary={nonCollectedItem.tertiaryColor || colors.white}
                    image={nonCollectedItem.image}
                    name={nonCollectedItem.name}
                    type={nonCollectedItem.type}
                    id={nonCollectedItem.id}
                    setSelectedIdCollector={setSelectedIdCollector}
                    selectedIdCollector={selectedIdCollector}
                  />
                </View>
              ))}
            </View>
          )}
          <View style={styles.bottomSpacer} />
        </ScrollView>
      </View>

      <View style={styles.footer}>
        <Button
          style={styles.nextButton}
          mode="contained"
          icon="arrow-right"
          contentStyle={styles.nextButtonContent}
          labelStyle={styles.nextButtonLabel}
          onPress={() => {
            if (selectedIdCollector.length > 0) {
              navigation.navigate("EventLogForm", {
                selectedIDs: selectedIdCollector,
              });
            } else {
              onToggleSnackBar();
            }
          }}
        >
          {localization.Next[language]}
        </Button>
        <Snackbar
          visible={visible}
          onDismiss={onDismissSnackBar}
          style={styles.snackbar}
        >
          {localization.SelectAtLeastOneItem[language]}
        </Snackbar>
      </View>
    </ThemeView>
  );
};

const styles = StyleSheet.create({
  nextButton: {
    borderRadius: 24,
    elevation: 3,
  },
  nextButtonContent: {
    minHeight: 48,
    paddingVertical: 10,
    flexDirection: "row-reverse",
  },
  nextButtonLabel: {
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 0,
  },
  searchContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: 16,
    marginTop: 4,
  },
  searchBar: {
    width: "100%",
    minHeight: 50,
  },
  outfitPicker: {
    marginTop: 8,
    paddingLeft: 16,
  },
  outfitPickerLabel: {
    fontSize: 14,
    marginBottom: 2,
  },
  outfitChipsRow: {
    paddingBottom: 4,
    paddingRight: 16,
    columnGap: 8,
  },
  outfitChipText: {
    fontSize: 14,
    fontWeight: "500",
  },
  listContainer: {
    flex: 1,
    marginTop: 6,
    paddingHorizontal: 12,
    paddingTop: 6,
  },
  scrollContent: {
    flexGrow: 1,
  },
  gridRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 4,
  },
  gridItem: {
    width: "25%",
    alignItems: "center",
    paddingVertical: 5,
  },
  bottomSpacer: {
    height: 96,
  },
  footer: {
    position: "absolute",
    bottom: 16,
    width: "100%",
    alignItems: "center",
  },
  snackbar: {
    marginBottom: 70,
  },
});
