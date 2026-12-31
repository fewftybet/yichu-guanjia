import React from "react";
import { View, TouchableOpacity, StyleSheet, Text } from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { Button, IconButton, Searchbar, useTheme } from "react-native-paper";
import { ThemeText } from "../../components/ThemeText";
import { localization } from "../../utils/localization";
import { getSurfaceTones } from "../../utils/theme";

type Props = {
  navigation: any;
  storedSettings: any;
  isDarkMode: boolean;
  settingsIcon: any;
  settingsIconDark: any;
  handleOpenDrawer: () => void;
  setOpenColorFilter: (v: boolean) => void;
  setIsSearchVisible: (v: boolean) => void;
  isSearchVisible: boolean;
  searchFocus: any;
  setSearch: (v: string) => void;
  search: string;
};

/**
 * Material 3 large-top-app-bar style header: welcome eyebrow, headline, tonal
 * action buttons, circular tonal icon buttons and an M3 search bar.
 */
const HomeHeader = ({
  navigation,
  storedSettings,
  handleOpenDrawer,
  setOpenColorFilter,
  setIsSearchVisible,
  isSearchVisible,
  searchFocus,
  setSearch,
  search,
}: Props) => {
  const theme = useTheme();
  const tones = getSurfaceTones(theme.dark);
  if (!storedSettings) return null;
  const language = storedSettings.language ?? 0;
  const rtl = language === 1;

  return (
    <View>
      <View style={[styles.topRow, rtl && styles.rowReverse]}>
        <View style={styles.titleBlock}>
          <ThemeText
            customStyle={[
              styles.eyebrow,
              { color: theme.colors.onSurfaceVariant },
            ]}
          >
            {localization.Welcome[language] + storedSettings.name}
          </ThemeText>
          <ThemeText
            customStyle={[
              styles.headline,
              { color: theme.colors.onSurface },
            ]}
          >
            {localization.My_closet[language]}
          </ThemeText>
        </View>
        <IconButton
          icon="cog-outline"
          mode="contained-tonal"
          size={26}
          containerColor={tones.high}
          iconColor={theme.colors.onSurfaceVariant}
          onPress={() => navigation.navigate("Settings")}
          style={styles.iconBtn}
        />
      </View>

      <View style={[styles.actionRow, rtl && styles.rowReverse]}>
        <Button
          mode="contained-tonal"
          icon="folder-plus-outline"
          onPress={() => navigation.navigate("CollectionForm")}
          style={styles.tonalButton}
          contentStyle={styles.tonalButtonContent}
          labelStyle={styles.tonalButtonLabel}
          buttonColor={theme.colors.secondaryContainer}
          textColor={theme.colors.onSecondaryContainer}
        >
          {localization.Collection[language]}
        </Button>
        <Button
          mode="contained-tonal"
          icon="hanger"
          onPress={() => navigation.navigate("Outfits")}
          style={styles.tonalButton}
          contentStyle={styles.tonalButtonContent}
          labelStyle={styles.tonalButtonLabel}
          buttonColor={theme.colors.tertiaryContainer}
          textColor={theme.colors.onTertiaryContainer}
        >
          {localization.Outfits[language]}
        </Button>
      </View>

      <View style={[styles.iconRow, rtl && styles.rowReverse]}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => navigation.navigate("ClosetInfo")}
          style={[styles.statsButton, { backgroundColor: tones.high }]}
        >
          <Icon
            name="chart-box-outline"
            size={22}
            color={theme.colors.primary}
          />
          <Text
            style={[styles.statsText, { color: theme.colors.onSurface }]}
          >
            {localization.ClosetInfo[language]}
          </Text>
        </TouchableOpacity>
        <IconButton
          icon="palette-outline"
          mode="contained-tonal"
          size={24}
          containerColor={tones.high}
          iconColor={theme.colors.onSurfaceVariant}
          onPress={() => {
            handleOpenDrawer();
            setOpenColorFilter(true);
          }}
          style={styles.iconBtn}
        />
        <IconButton
          icon="tune-variant"
          mode="contained-tonal"
          size={24}
          containerColor={tones.high}
          iconColor={theme.colors.onSurfaceVariant}
          onPress={() => {
            handleOpenDrawer();
            setOpenColorFilter(false);
          }}
          style={styles.iconBtn}
        />
        <IconButton
          icon="magnify"
          mode="contained-tonal"
          size={26}
          containerColor={
            isSearchVisible ? theme.colors.primaryContainer : tones.high
          }
          iconColor={
            isSearchVisible
              ? theme.colors.onPrimaryContainer
              : theme.colors.onSurfaceVariant
          }
          onPress={() => {
            const willShow = !isSearchVisible;
            setIsSearchVisible(willShow);
            setSearch("");
            if (willShow) {
              setTimeout(() => {
                try {
                  searchFocus.current?.focus?.();
                  // eslint-disable-next-line @typescript-eslint/no-unused-vars
                } catch (_) {}
              }, 100);
            }
          }}
          style={styles.iconBtn}
        />
      </View>

      {isSearchVisible && (
        <Searchbar
          placeholder={
            localization.SearchPlaceholder
              ? localization.SearchPlaceholder[language]
              : "Search"
          }
          value={search}
          ref={r => {
            searchFocus.current = r;
          }}
          onChangeText={v => setSearch(v)}
          style={[styles.searchBar, { backgroundColor: tones.high }]}
          inputStyle={styles.searchInput}
          elevation={0}
          theme={{
            colors: {
              onSurfaceVariant: theme.colors.onSurfaceVariant,
              elevation: { level3: tones.high },
            },
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
  },
  rowReverse: {
    flexDirection: "row-reverse",
  },
  titleBlock: {
    flex: 1,
    paddingRight: 8,
  },
  eyebrow: {
    fontSize: 15,
    letterSpacing: 0.2,
    marginBottom: 2,
  },
  headline: {
    fontSize: 32,
    fontWeight: "700",
    letterSpacing: 0,
  },
  iconBtn: {
    marginVertical: 0,
    marginHorizontal: 0,
  },
  actionRow: {
    flexDirection: "row",
    marginTop: 14,
    columnGap: 10,
  },
  tonalButton: {
    flex: 1,
    borderRadius: 20,
  },
  tonalButtonContent: {
    minHeight: 46,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  tonalButtonLabel: {
    fontSize: 15,
    fontWeight: "600",
    letterSpacing: 0,
  },
  iconRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    columnGap: 8,
  },
  statsButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 24,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 14,
    columnGap: 6,
  },
  statsText: {
    fontSize: 15,
    fontWeight: "600",
    flexShrink: 1,
  },
  searchBar: {
    marginTop: 12,
    borderRadius: 28,
    minHeight: 50,
  },
  searchInput: {
    minHeight: 0,
    paddingVertical: 0,
    fontSize: 17,
  },
});

export default HomeHeader;
