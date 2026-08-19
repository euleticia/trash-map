import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useAddress } from '../context/AddressContext';
import { ProximityNotifier } from '../features/notificacoes/ProximityNotifier';
import { colors } from '../theme';
import { TabNavigator } from './TabNavigator';

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
  },
};

export function RootNavigator() {
  const { address, loading } = useAddress();

  if (loading) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator color={colors.white} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      <ProximityNotifier />
      <TabNavigator hasAddress={Boolean(address)} />
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
