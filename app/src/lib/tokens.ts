/* Design token constants — mirrors globals.css @theme values */

export const colors = {
  forestDark:    "#2D3630",
  forestMid:     "#4a5e52",
  forestDeep:    "#3a5040",
  tealMuted:     "#576660",
  whiteOff:      "#FDFEFD",
  surfaceLight:  "#F4F5F4",
  borderLight:   "#EDEFEE",
  borderMid:     "#CCD0CE",
  textSecondary: "#868B86",
  textTertiary:  "#A0A6A3",
} as const;

export const avatarBgs = [
  colors.forestDark,
  colors.forestMid,
  colors.textSecondary,
  "#3d4e44",
  colors.tealMuted,
] as const;

export const thumbnailBgs = [
  colors.forestDark,
  colors.forestMid,
  colors.forestDeep,
  colors.tealMuted,
  colors.textSecondary,
] as const;
