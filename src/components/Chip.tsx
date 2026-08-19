import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing } from '../theme';

type ChipProps = {
  label: string;
  tone?: 'default' | 'indigo' | 'warning' | 'success';
};

const TONES = {
  default: { bg: '#F1F1F6', color: colors.textSecondary },
  indigo: { bg: colors.indigoSoft, color: colors.indigo },
  warning: { bg: '#FFF4E0', color: '#C47B12' },
  success: { bg: '#E7F8EE', color: '#17803D' },
} as const;

export function Chip({ label, tone = 'default' }: ChipProps) {
  const palette = TONES[tone];

  return (
    <View style={[styles.chip, { backgroundColor: palette.bg }]}>
      <Text style={[styles.label, { color: palette.color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 6,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 12,
  },
});
