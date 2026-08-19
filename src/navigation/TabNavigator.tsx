import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { CadastroEnderecoScreen } from '../features/cadastro-endereco/CadastroEnderecoScreen';
import { MapaScreen } from '../features/mapa/MapaScreen';
import { StatusScreen } from '../features/notificacoes/StatusScreen';
import { TabBar } from './TabBar';
import type { TabParamList } from './types';

const Tab = createBottomTabNavigator<TabParamList>();

type Props = {
  hasAddress: boolean;
};

export function TabNavigator({ hasAddress }: Props) {
  return (
    <Tab.Navigator
      initialRouteName={hasAddress ? 'Mapa' : 'Cadastro'}
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen name="Cadastro" component={CadastroEnderecoScreen} />
      <Tab.Screen name="Mapa" component={MapaScreen} />
      <Tab.Screen name="Status" component={StatusScreen} />
    </Tab.Navigator>
  );
}
