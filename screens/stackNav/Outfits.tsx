import React, { useMemo, useState } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  Image,
  ScrollView,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useDispatch, useSelector } from "react-redux";
import { Button, Chip, FAB, IconButton, useTheme } from "react-native-paper";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { ThemeView } from "../../components/ThemeView";
import { BackButton } from "../../components/BackButton";
import { ThemeText } from "../../components/ThemeText";
import { ConfirmationDialog } from "../../components/ConfirmationDialog";
import {
  deleteOutfit,
  item,
  outfitType,
  updateOutfit,
} from "../../redux/itemsSlice";
import { RootState } from "../../redux/store";
import { colors } from "../../utils/colors";
import { localization } from "../../utils/localization";
import { getSurfaceTones } from "../../utils/theme";
import { getImageDataUri } from "../../utils/imageUri";

const Thumb = ({ wardrobeItem }: { wardrobeItem: item }) => {
  if (wardrobeItem.image !== "") {
    return (
      <Image
        source={{ uri: getImageDataUri(wardrobeItem.image) }}
        style={styles.thumb}
      />
    );
  }
  return (
    <View style={[styles.thumb, styles.thumbStrip]}>
      <View
        style={[
          styles.thumbStripPart,
          { backgroundColor: wardrobeItem.primaryColor || colors.lightGray },
        ]}
      />
      <View
        style={[
          styles.thumbStripPart,
          { backgroundColor: wardrobeItem.secondaryColor || colors.lightGray },
        ]}
      />
      <View
        style={[
          styles.thumbStripPart,
          { backgroundColor: wardrobeItem.tertiaryColor || colors.lightGray },
        ]}
      />
    </View>
  );
};

export const Outfits = ({ navigation }: { navigation: any }) => {
  const dispatch = useDispatch();
  const outfits = useSelector(
    (state: RootState) => state.itemsList.outfits ?? [],
  );
  const items = useSelector((state: RootState) => state.itemsList.items);
  const storedSettings = useSelector((state: RootState) => state.settings);
  const language = storedSettings.language ?? 0;
  const theme = useTheme();
  const tones = getSurfaceTones(theme.dark);

  const [deleteVisible, setDeleteVisible] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const itemsById = useMemo(() => {
    const map: Record<string, item> = {};
    items.forEach(it => {
      map[it.id] = it;
    });
    return map;
  }, [items]);

  const sortedOutfits = useMemo(
    () =>
      [...outfits].sort((a, b) =>
        a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0,
      ),
    [outfits],
  );

  const allTags = useMemo(() => {
    const seen = new Set<string>();
    const tags: string[] = [];
    outfits.forEach(outfit => {
      (outfit.tags ?? []).forEach(tag => {
        const key = tag.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          tags.push(tag);
        }
      });
    });
    return tags;
  }, [outfits]);

  const filteredOutfits = useMemo(
    () =>
      sortedOutfits.filter(outfit => {
        const matchesFavorite = !favoritesOnly || outfit.isFavorite;
        const matchesTag =
          !activeTag ||
          (outfit.tags ?? []).some(
            tag => tag.toLowerCase() === activeTag.toLowerCase(),
          );
        return matchesFavorite && matchesTag;
      }),
    [sortedOutfits, favoritesOnly, activeTag],
  );

  const toggleFavorite = (outfit: outfitType) => {
    dispatch(
      updateOutfit({
        id: outfit.id,
        name: outfit.name,
        notes: outfit.notes ?? "",
        itemIds: outfit.itemIds,
        tags: outfit.tags ?? [],
        isFavorite: !outfit.isFavorite,
      }),
    );
  };

  const confirmDelete = () => {
    if (pendingDeleteId) {
      dispatch(deleteOutfit({ outfitId: pendingDeleteId }));
    }
    setPendingDeleteId(null);
  };

  const isTagActive = (tag: string) =>
    activeTag !== null && activeTag.toLowerCase() === tag.toLowerCase();

  const chipColors = (selected: boolean) => ({
    backgroundColor: selected ? theme.colors.secondaryContainer : tones.high,
  });

  return (
    <ThemeView>
      <BackButton pageTitle={localization.Outfits[language]} />
      <FlatList
        data={filteredOutfits}
        keyExtractor={outfit => outfit.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          outfits.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filtersRow}
            >
              <Chip
                icon="star"
                selected={favoritesOnly}
                showSelectedOverlay
                onPress={() => setFavoritesOnly(prev => !prev)}
                style={chipColors(favoritesOnly)}
                selectedColor={theme.colors.onSecondaryContainer}
                textStyle={styles.chipText}
              >
                {localization.Outfit_Favorite[language]}
              </Chip>
              <Chip
                selected={activeTag === null}
                showSelectedOverlay
                onPress={() => setActiveTag(null)}
                style={chipColors(activeTag === null)}
                selectedColor={theme.colors.onSecondaryContainer}
                textStyle={styles.chipText}
              >
                {localization.Outfit_All_Tags[language]}
              </Chip>
              {allTags.map(tag => (
                <Chip
                  key={tag}
                  selected={isTagActive(tag)}
                  showSelectedOverlay
                  onPress={() => setActiveTag(isTagActive(tag) ? null : tag)}
                  style={chipColors(isTagActive(tag))}
                  selectedColor={theme.colors.onSecondaryContainer}
                  textStyle={styles.chipText}
                >
                  {tag}
                </Chip>
              ))}
            </ScrollView>
          ) : null
        }
        ListEmptyComponent={
          <Animated.View entering={FadeInDown.duration(320)} style={styles.emptyWrap}>
            <View
              style={[
                styles.emptyIconWrap,
                { backgroundColor: theme.colors.secondaryContainer },
              ]}
            >
              <Icon
                name="hanger"
                size={44}
                color={theme.colors.onSecondaryContainer}
              />
            </View>
            <ThemeText
              lightColor={theme.colors.onSurfaceVariant}
              darkColor={theme.colors.onSurfaceVariant}
              customStyle={styles.emptyText}
            >
              {outfits.length === 0
                ? localization.Outfits_empty[language]
                : localization.Outfits_no_match[language]}
            </ThemeText>
          </Animated.View>
        }
        renderItem={({ item: outfit, index }) => {
          const outfitItems = outfit.itemIds
            .map(id => itemsById[id])
            .filter(Boolean) as item[];
          const outfitTags = outfit.tags ?? [];
          return (
            <Animated.View
              entering={FadeInDown.duration(260).delay(Math.min(index, 8) * 40)}
              style={[
                styles.card,
                {
                  backgroundColor: theme.dark ? tones.low : tones.container,
                },
              ]}
            >
              <View style={styles.cardHeader}>
                <View style={styles.cardTitleWrap}>
                  <ThemeText
                    lightColor={theme.colors.onSurface}
                    darkColor={theme.colors.onSurface}
                    customStyle={styles.cardTitle}
                  >
                    {outfit.name}
                  </ThemeText>
                  <ThemeText
                    lightColor={theme.colors.onSurfaceVariant}
                    darkColor={theme.colors.onSurfaceVariant}
                    customStyle={styles.cardMeta}
                  >
                    {outfitItems.length} {localization.Items[language]}
                  </ThemeText>
                </View>
                <IconButton
                  icon={outfit.isFavorite ? "star" : "star-outline"}
                  mode="contained-tonal"
                  size={22}
                  containerColor={
                    outfit.isFavorite
                      ? theme.colors.tertiaryContainer
                      : tones.high
                  }
                  iconColor={
                    outfit.isFavorite
                      ? theme.colors.onTertiaryContainer
                      : theme.colors.onSurfaceVariant
                  }
                  onPress={() => toggleFavorite(outfit)}
                  style={styles.cardIconBtn}
                  accessibilityLabel={localization.Outfit_Favorite[language]}
                />
                <IconButton
                  icon="pencil-outline"
                  mode="contained-tonal"
                  size={22}
                  containerColor={tones.high}
                  iconColor={theme.colors.onSurfaceVariant}
                  onPress={() =>
                    navigation.navigate("OutfitForm", { outfitId: outfit.id })
                  }
                  style={styles.cardIconBtn}
                  accessibilityLabel={localization.Edit_Outfit[language]}
                />
                <IconButton
                  icon="delete-outline"
                  mode="contained-tonal"
                  size={22}
                  containerColor={tones.high}
                  iconColor={theme.colors.error}
                  onPress={() => {
                    setPendingDeleteId(outfit.id);
                    setDeleteVisible(true);
                  }}
                  style={styles.cardIconBtn}
                  accessibilityLabel={localization.Delete[language]}
                />
              </View>

              {outfit.notes ? (
                <ThemeText
                  lightColor={theme.colors.onSurfaceVariant}
                  darkColor={theme.colors.onSurfaceVariant}
                  customStyle={styles.notes}
                >
                  {outfit.notes}
                </ThemeText>
              ) : null}

              {outfitTags.length > 0 && (
                <View style={styles.tagsRow}>
                  {outfitTags.map(tag => (
                    <View
                      key={tag}
                      style={[
                        styles.tagChip,
                        {
                          backgroundColor: tones.high,
                          borderColor: theme.colors.outlineVariant,
                        },
                      ]}
                    >
                      <ThemeText
                        lightColor={theme.colors.onSurfaceVariant}
                        darkColor={theme.colors.onSurfaceVariant}
                        customStyle={styles.tagChipText}
                      >
                        {tag}
                      </ThemeText>
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.thumbsRow}>
                {outfitItems.slice(0, 6).map(it => (
                  <Thumb key={it.id} wardrobeItem={it} />
                ))}
                {outfitItems.length > 6 && (
                  <ThemeText
                    lightColor={theme.colors.onSurfaceVariant}
                    darkColor={theme.colors.onSurfaceVariant}
                    customStyle={styles.moreText}
                  >
                    +{outfitItems.length - 6}
                  </ThemeText>
                )}
              </View>

              <Button
                mode="contained"
                icon="hanger"
                disabled={outfitItems.length === 0}
                style={styles.wearButton}
                contentStyle={styles.wearButtonContent}
                labelStyle={styles.wearButtonLabel}
                onPress={() =>
                  navigation.navigate("EventLogForm", {
                    selectedIDs: outfitItems.map(it => it.id),
                    prefillEventName: outfit.name,
                  })
                }
              >
                {localization.Wear_Outfit[language]}
              </Button>
            </Animated.View>
          );
        }}
      />
      <FAB
        icon="plus"
        label={localization.New_Outfit[language]}
        color={theme.colors.onPrimaryContainer}
        style={[styles.fab, { backgroundColor: theme.colors.primaryContainer }]}
        onPress={() => navigation.navigate("OutfitForm", {})}
      />
      <ConfirmationDialog
        visible={deleteVisible}
        setVisible={setDeleteVisible}
        title={localization.Delete[language]}
        message={localization.Outfit_Delete_Confirm[language]}
        onConfirm={confirmDelete}
      />
    </ThemeView>
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 120,
    flexGrow: 1,
  },
  filtersRow: {
    paddingTop: 4,
    paddingBottom: 10,
    columnGap: 8,
  },
  chipText: {
    fontSize: 14,
    fontWeight: "500",
  },
  emptyWrap: {
    alignItems: "center",
    paddingVertical: 64,
    paddingHorizontal: 20,
  },
  emptyIconWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    marginTop: 16,
    fontSize: 18,
    textAlign: "center",
    lineHeight: 26,
  },
  card: {
    borderRadius: 24,
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  cardTitleWrap: {
    flex: 1,
    paddingRight: 6,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: "600",
    letterSpacing: 0,
  },
  cardMeta: {
    fontSize: 15,
    marginTop: 2,
  },
  cardIconBtn: {
    margin: 0,
    marginLeft: 6,
  },
  notes: {
    fontSize: 16,
    marginTop: 10,
    lineHeight: 20,
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 10,
    rowGap: 6,
    columnGap: 6,
  },
  tagChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },
  tagChipText: {
    fontSize: 14,
    fontWeight: "500",
  },
  thumbsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    marginTop: 12,
  },
  thumb: {
    width: 60,
    height: 60,
    borderRadius: 14,
    marginRight: 8,
    marginBottom: 8,
  },
  thumbStrip: {
    flexDirection: "row",
    overflow: "hidden",
  },
  thumbStripPart: {
    flex: 1,
  },
  moreText: {
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 4,
  },
  wearButton: {
    marginTop: 8,
    borderRadius: 20,
  },
  wearButtonContent: {
    minHeight: 46,
    paddingVertical: 8,
  },
  wearButtonLabel: {
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 0,
  },
  fab: {
    position: "absolute",
    right: 18,
    bottom: 22,
    borderRadius: 20,
  },
});
