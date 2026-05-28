/**
 * Messages+ design tokens.
 * Swiss / high-contrast monochrome with category accent colors.
 */
export const theme = {
  color: {
    bg: '#0A0A0A',
    surface: '#141414',
    surfaceAlt: '#1C1C1C',
    border: '#2A2A2A',
    borderSoft: '#1F1F1F',
    text: '#F5F5F5',
    textMuted: '#9A9A9A',
    textDim: '#6B6B6B',
    accent: '#F5F5F5',
    onAccent: '#0A0A0A',
    danger: '#FF453A',
    success: '#30D158',
    warning: '#FFD60A',
    // Category accents
    otp: '#FFD60A',
    transaction: '#30D158',
    marketing: '#FF9F0A',
    personal: '#64D2FF',
    // Notification-panel surface
    notif: '#202020',
    notifText: '#FFFFFF',
  },
  radius: { sm: 8, md: 14, lg: 20, pill: 999 },
  space: (n: number) => n * 4,
  font: {
    h1: { fontSize: 28, fontWeight: '700' as const, letterSpacing: -0.5 },
    h2: { fontSize: 22, fontWeight: '700' as const, letterSpacing: -0.3 },
    h3: { fontSize: 17, fontWeight: '600' as const },
    body: { fontSize: 15, fontWeight: '400' as const },
    bodyStrong: { fontSize: 15, fontWeight: '600' as const },
    small: { fontSize: 13, fontWeight: '400' as const },
    micro: { fontSize: 11, fontWeight: '600' as const, letterSpacing: 0.6 },
  },
} as const;

export type CategoryKey = 'all' | 'otp' | 'transaction' | 'marketing' | 'personal';

export const categoryAccent: Record<CategoryKey, string> = {
  all: theme.color.text,
  otp: theme.color.otp,
  transaction: theme.color.transaction,
  marketing: theme.color.marketing,
  personal: theme.color.personal,
};

export const categoryLabel: Record<CategoryKey, string> = {
  all: 'All',
  otp: 'OTP',
  transaction: 'Transactions',
  marketing: 'Marketing',
  personal: 'Personal',
};
