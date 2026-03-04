// BloomPT Design System Theme
// Extracted from https://bloompt-design-system.vercel.app/design-system

const colors = {
  // Brand Core
  bloomPink: '#E8A0B5',
  bloomMint: '#7DC5AF',
  bloomLavender: '#B8A0CC',
  bloomNavy: '#1B2D3E',

  // Pink Scale
  pink: {
    50: '#FDF2F6',
    100: '#FAE5ED',
    200: '#F5C7D8',
    300: '#E8A0B5',
    400: '#D9789A',
    500: '#C25A7E',
    600: '#9E4565',
    700: '#7D3650',
    800: '#5E2A3D',
    900: '#3F1C29',
  },

  // Mint Scale
  mint: {
    50: '#EFF9F5',
    100: '#DFF3EB',
    200: '#B8E5D5',
    300: '#7DC5AF',
    400: '#52AD8E',
    500: '#3B9177',
    600: '#2E7460',
    700: '#245C4C',
    800: '#1B4539',
    900: '#122E26',
  },

  // Lavender Scale
  lavender: {
    50: '#F5F1F9',
    100: '#EBE3F3',
    200: '#D6C6E5',
    300: '#B8A0CC',
    400: '#9A7AB3',
    500: '#7E5E98',
    600: '#654B7A',
    700: '#4F3B61',
    800: '#3B2C49',
    900: '#271E31',
  },

  // Navy Scale
  navy: {
    50: '#F0F3F5',
    100: '#D8E0E6',
    200: '#B0C0CC',
    300: '#7A95A8',
    400: '#4F6E82',
    500: '#2D4A5E',
    600: '#1B2D3E',
    700: '#152434',
    800: '#101B27',
    900: '#0A111A',
  },

  // Warm Neutrals
  neutral: {
    50: '#FAF8F6',
    100: '#F4F1ED',
    200: '#E8E3DD',
    300: '#D4CCC3',
    400: '#B5ABA0',
    500: '#938880',
    600: '#706660',
    700: '#524A45',
    800: '#36312D',
    900: '#1E1B18',
  },

  // Semantic
  success: '#3B9177',
  warning: '#B07D1A',
  error: '#C25A5A',
  info: '#5A8EC2',

  // Common aliases
  white: '#FFFFFF',
  black: '#000000',
  background: '#FAF8F6',
  surface: '#FFFFFF',
  textPrimary: '#1B2D3E',
  textSecondary: '#706660',
  textMuted: '#938880',
  border: '#E8E3DD',
  borderFocus: '#E8A0B5',
};

const typography = {
  // Font families
  display: 'Recoleta, "DM Serif Display", Georgia, serif',
  body: '"SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',

  // Type scale
  sizes: {
    '5xl': 48,
    '4xl': 36,
    '3xl': 30,
    '2xl': 24,
    xl: 20,
    lg: 18,
    base: 16,
    sm: 14,
    xs: 12,
  },

  // Font weights
  weights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },

  // Line heights
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};

const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 24,
  6: 32,
  7: 48,
  8: 64,
};

const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

const shadows = {
  xs: {
    shadowColor: '#1B2D3E',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  sm: {
    shadowColor: '#1B2D3E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#1B2D3E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#1B2D3E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  xl: {
    shadowColor: '#1B2D3E',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 12,
  },
};

// Button styles
const buttonVariants = {
  primary: {
    backgroundColor: colors.bloomNavy,
    textColor: colors.white,
  },
  secondary: {
    backgroundColor: colors.bloomPink,
    textColor: colors.white,
  },
  accent: {
    backgroundColor: colors.bloomMint,
    textColor: colors.white,
  },
  ghost: {
    backgroundColor: 'transparent',
    textColor: colors.bloomNavy,
  },
  soft: {
    backgroundColor: colors.pink[100],
    textColor: colors.pink[600],
  },
};

// Common component styles
const components = {
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    ...shadows.sm,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    padding: spacing[3],
    fontSize: typography.sizes.base,
    fontFamily: typography.body,
  },
  badge: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: borderRadius.full,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
};

export const theme = {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  buttonVariants,
  components,
};

export default theme;
