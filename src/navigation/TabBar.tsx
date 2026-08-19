import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts, shadow, spacing } from '../theme';

const ICONS = {
  Cadastro: { focused: 'map-marker', idle: 'map-marker-outline', label: 'Endereço' },
  Mapa: { focused: 'dump-truck', idle: 'dump-truck', label: 'Mapa' },
  Status: { focused: 'bell', idle: 'bell-outline', label: 'Status' },
} as const;

export function TabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const meta = ICONS[route.name as keyof typeof ICONS];
          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          if (route.name === 'Mapa') {
            return (
              <Pressable
                key={route.key}
                accessibilityRole="button"
                accessibilityState={{ selected: focused }}
                onPress={onPress}
                style={styles.centerSlot}
              >
                <View style={[styles.centerButton, shadow.floating]}>
                  <MaterialCommunityIcons name="dump-truck" size={26} color={colors.indigo} />
                </View>
              </Pressable>
            );
          }

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={{ selected: focused }}
              onPress={onPress}
              style={styles.item}
            >
              <MaterialCommunityIcons
                name={focused ? meta.focused : meta.idle}
                size={22}
                color={focused ? colors.white : 'rgba(255,255,255,0.55)'}
              />
              <Text style={[styles.label, focused ? styles.labelActive : null]}>{meta.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.background,
    paddingTop: 22,
  },
  bar: {
    backgroundColor: colors.navy,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    paddingHorizontal: spacing.lg,
    paddingTop: 14,
    minHeight: 72,
    ...shadow.nav,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingBottom: 6,
  },
  centerSlot: {
    flex: 1,
    alignItems: 'center',
    marginTop: -28,
  },
  centerButton: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: 'rgba(255,255,255,0.55)',
  },
  labelActive: {
    color: colors.white,
  },
});
