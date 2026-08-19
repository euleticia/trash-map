import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fonts, radius, spacing } from '../theme';

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'navy' | 'white';
};

export function PrimaryButton({
  label,
  onPress,
  disabled = false,
  variant = 'navy',
}: PrimaryButtonProps) {
  const isWhite = variant === 'white';

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isWhite ? styles.white : styles.navy,
        pressed && !disabled ? styles.pressed : null,
        disabled ? styles.disabled : null,
      ]}
    >
      <Text style={[styles.label, isWhite ? styles.whiteLabel : styles.navyLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  navy: {
    backgroundColor: colors.navy,
  },
  white: {
    backgroundColor: colors.white,
  },
  pressed: {
    opacity: 0.88,
  },
  disabled: {
    opacity: 0.45,
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 16,
  },
  navyLabel: {
    color: colors.white,
  },
  whiteLabel: {
    color: colors.navy,
  },
});
