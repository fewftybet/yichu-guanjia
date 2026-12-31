import { DarkTheme, DefaultTheme, Theme as NavTheme } from "@react-navigation/native";
import { MD3DarkTheme, MD3LightTheme, MD3Theme } from "react-native-paper";

/**
 * Material 3 baseline palette (light). Values follow the Material 3 baseline
 * colour scheme used by Jetpack Compose's MaterialTheme / compose-samples.
 */
const lightColors = {
  primary: "#6750A4",
  onPrimary: "#FFFFFF",
  primaryContainer: "#EADDFF",
  onPrimaryContainer: "#21005D",
  secondary: "#625B71",
  onSecondary: "#FFFFFF",
  secondaryContainer: "#E8DEF8",
  onSecondaryContainer: "#1D192B",
  tertiary: "#7D5260",
  onTertiary: "#FFFFFF",
  tertiaryContainer: "#FFD8E4",
  onTertiaryContainer: "#31111D",
  error: "#B3261E",
  onError: "#FFFFFF",
  errorContainer: "#F9DEDC",
  onErrorContainer: "#410E0B",
  background: "#FEF7FF",
  onBackground: "#1D1B20",
  surface: "#FEF7FF",
  onSurface: "#1D1B20",
  surfaceVariant: "#E7E0EC",
  onSurfaceVariant: "#49454F",
  outline: "#79747E",
  outlineVariant: "#CAC4D0",
  shadow: "#000000",
  scrim: "#000000",
  inverseSurface: "#322F35",
  inverseOnSurface: "#F5EFF7",
  inversePrimary: "#D0BCFF",
  surfaceDisabled: "rgba(29, 27, 32, 0.12)",
  onSurfaceDisabled: "rgba(29, 27, 32, 0.38)",
  backdrop: "rgba(50, 47, 53, 0.40)",
};

/** Material 3 baseline palette (dark). */
const darkColors = {
  primary: "#D0BCFF",
  onPrimary: "#381E72",
  primaryContainer: "#4F378B",
  onPrimaryContainer: "#EADDFF",
  secondary: "#CCC2DC",
  onSecondary: "#332D41",
  secondaryContainer: "#4A4458",
  onSecondaryContainer: "#E8DEF8",
  tertiary: "#EFB8C8",
  onTertiary: "#492532",
  tertiaryContainer: "#633B48",
  onTertiaryContainer: "#FFD8E4",
  error: "#F2B8B5",
  onError: "#601410",
  errorContainer: "#8C1D18",
  onErrorContainer: "#F9DEDC",
  background: "#141218",
  onBackground: "#E6E0E9",
  surface: "#141218",
  onSurface: "#E6E0E9",
  surfaceVariant: "#49454F",
  onSurfaceVariant: "#CAC4D0",
  outline: "#938F99",
  outlineVariant: "#49454F",
  shadow: "#000000",
  scrim: "#000000",
  inverseSurface: "#E6E0E9",
  inverseOnSurface: "#322F35",
  inversePrimary: "#6750A4",
  surfaceDisabled: "rgba(230, 224, 233, 0.12)",
  onSurfaceDisabled: "rgba(230, 224, 233, 0.38)",
  backdrop: "rgba(0, 0, 0, 0.50)",
};

/**
 * Scales every Material 3 type-scale variant so Paper components (buttons,
 * inputs, dialogs, chips...) start from a larger, easier-to-read size. RN's
 * Text elements still multiply this by the system font scale automatically.
 */
const scaleTypography = (
  fonts: MD3Theme["fonts"],
  factor: number,
): MD3Theme["fonts"] => {
  const scaled: Record<string, any> = {};
  (Object.keys(fonts) as Array<keyof MD3Theme["fonts"]>).forEach(key => {
    const variant: any = fonts[key];
    scaled[key as string] = {
      ...variant,
      fontSize: Math.round(variant.fontSize * factor),
      lineHeight: Math.round(
        (variant.lineHeight || variant.fontSize * 1.45) * factor,
      ),
    };
  });
  return scaled as MD3Theme["fonts"];
};

export const TYPOGRAPHY_SCALE = 1.15;

export const lightTheme: MD3Theme = {
  ...MD3LightTheme,
  roundness: 16,
  fonts: scaleTypography(MD3LightTheme.fonts, TYPOGRAPHY_SCALE),
  colors: { ...MD3LightTheme.colors, ...lightColors } as MD3Theme["colors"],
};

export const darkTheme: MD3Theme = {
  ...MD3DarkTheme,
  roundness: 16,
  fonts: scaleTypography(MD3DarkTheme.fonts, TYPOGRAPHY_SCALE),
  colors: { ...MD3DarkTheme.colors, ...darkColors } as MD3Theme["colors"],
};

export const getPaperTheme = (isDark: boolean): MD3Theme =>
  isDark ? darkTheme : lightTheme;

/**
 * Material 3 "surface container" tones. Paper's MD3Theme only ships a subset
 * of the M3 tokens, so we keep the additional container tones here.
 */
export type SurfaceTones = {
  lowest: string;
  low: string;
  container: string;
  high: string;
  highest: string;
};

export const getSurfaceTones = (isDark: boolean): SurfaceTones =>
  isDark
    ? {
        lowest: "#0F0D13",
        low: "#1D1B20",
        container: "#211F26",
        high: "#2B2930",
        highest: "#36343B",
      }
    : {
        lowest: "#FFFFFF",
        low: "#F7F2FA",
        container: "#F3EDF7",
        high: "#ECE6F0",
        highest: "#E6E0E9",
      };

/** Maps the Paper MD3 theme onto React Navigation's theme. */
export const getNavigationTheme = (isDark: boolean, paper: MD3Theme): NavTheme => {
  const base = isDark ? DarkTheme : DefaultTheme;
  return {
    ...base,
    dark: isDark,
    colors: {
      ...base.colors,
      primary: paper.colors.primary,
      background: paper.colors.surface,
      card: paper.colors.surface,
      text: paper.colors.onSurface,
      border: paper.colors.outlineVariant,
      notification: paper.colors.error,
    },
  };
};
