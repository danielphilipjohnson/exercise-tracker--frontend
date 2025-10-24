// src/tokens/typography.ts
export const typography = {
  smallReg: "t-small-reg",
  small: "t-small",
  regular: "t-regular",
  medium: "t-medium",
  mediumReg: "t-medium-reg",
  large: "t-large",
  largeReg: "t-large-reg",
  titleSmall: "t-title-sm",
  titleMedium: "t-title-md",
  titleMediumCap: "t-title-mdcap",
  titleLarge: "t-title-lg",
  h2: "t-h2",
  h4: "t-h4",
} as const;
export type TypographyVariant = keyof typeof typography;
