import { NativeModules, Platform } from "react-native";

/**
 * Offline background removal backed by the native ONNX Runtime module
 * (U2NetP model bundled in the APK). Returns the original base64 when the
 * module is unavailable or processing fails, so saving is never blocked.
 */
export const isBackgroundRemovalAvailable = (): boolean =>
  Platform.OS === "android" &&
  typeof NativeModules.BackgroundRemoval?.removeBackground === "function";

export const removeImageBackground = async (
  base64Image: string,
): Promise<string> => {
  if (!base64Image || !isBackgroundRemovalAvailable()) {
    return base64Image;
  }
  try {
    const clean = base64Image.replace(/^data:image\/[a-z0-9.+-]+;base64,/i, "");
    const result: unknown = await NativeModules.BackgroundRemoval.removeBackground(
      clean,
    );
    if (typeof result === "string" && result.length > 0) {
      return result;
    }
    return base64Image;
  } catch (error) {
    console.warn("Background removal failed, keeping original image:", error);
    return base64Image;
  }
};
