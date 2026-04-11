import { Dimensions } from "react-native";

const { width } = Dimensions.get("window");

const isSmallScreen = width < 768;

export const fonts = {
  heading: isSmallScreen ? 20 : 26,
  subheading: isSmallScreen ? 16 : 20,
  body: isSmallScreen ? 14 : 16,
  caption: isSmallScreen ? 12 : 14,
};

export const microphoneIconSize = isSmallScreen ? 26 : 33;
export const pausePlayIconSize = isSmallScreen ? 26 : 33;
export const stopCircleIconSize = isSmallScreen ? 33 : 39;