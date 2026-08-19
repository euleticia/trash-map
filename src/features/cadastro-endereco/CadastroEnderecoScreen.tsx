import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import MapView, { Marker, type MapPressEvent } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chip } from '../../components/Chip';
import { PrimaryButton } from '../../components/PrimaryButton';
import { DEFAULT_MAP_REGION } from '../../constants/map';
import { useAddress } from '../../context/AddressContext';
import type { TabParamList } from '../../navigation/types';
import { colors, fonts, radius, shadow, spacing } from '../../theme';
import type { Coordinates } from '../../types/entities';

export function CadastroEnderecoScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<BottomTabNavigationProp<TabParamList>>();
  const { address, save } = useAddress();

  const [street, setStreet] = useState(address?.street ?? '');
  const [complement, setComplement] = useState(address?.complement ?? '');
  const [pin, setPin] = useState<Coordinates | null>(
    address ? { latitude: address.latitude, longitude: address.longitude } : null,
  );
  const [saving, setSaving] = useState(false);
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    if (!address) {
      return;
    }
    setStreet(address.street);
    setComplement(address.complement ?? '');
    setPin({ latitude: address.latitude, longitude: address.longitude });
  }, [address]);

  const focusCoordinate = (coordinate: Coordinates) => {
    mapRef.current?.animateToRegion({
      latitude: coordinate.latitude,
      longitude: coordinate.longitude,
      latitudeDelta: 0.012,
      longitudeDelta: 0.012,
    });
  };

  const onMapPress = (event: MapPressEvent) => {
    setPin(event.nativeEvent.coordinate);
  };

  const useCurrentLocation = async () => {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted') {
      Alert.alert(
        'Localização',
        'Permita o acesso à localização para marcar o pin automaticamente.',
      );
      return;
    }

    const current = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    const coordinate = {
      latitude: current.coords.latitude,
      longitude: current.coords.longitude,
    };
    setPin(coordinate);
    focusCoordinate(coordinate);
  };

  const onSave = async () => {
    if (!street.trim()) {
      Alert.alert('Endereço', 'Informe o nome da sua rua.');
      return;
    }
    if (!pin) {
      Alert.alert('Mapa', 'Toque no mapa para marcar a localização da coleta.');
      return;
    }

    setSaving(true);
    try {
      await save({
        street: street.trim(),
        complement: complement.trim() || undefined,
        latitude: pin.latitude,
        longitude: pin.longitude,
      });
      navigation.navigate('Mapa');
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.content, { paddingTop: insets.top + spacing.md }]}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.kicker}>TrashMap</Text>
            <Text style={styles.title}>Cadastre sua rua</Text>
            <View style={styles.locationRow}>
              <MaterialCommunityIcons name="map-marker" size={14} color={colors.indigo} />
              <Text style={styles.locationText}>Coleta no endereço salvo</Text>
            </View>
          </View>
          <View style={styles.avatar}>
            <MaterialCommunityIcons name="recycle" size={22} color={colors.indigo} />
          </View>
        </View>

        <View style={[styles.search, shadow.card]}>
          <MaterialCommunityIcons name="magnify" size={20} color={colors.textMuted} />
          <TextInput
            value={street}
            onChangeText={setStreet}
            placeholder="Rua, número e bairro"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />
        </View>

        <TextInput
          value={complement}
          onChangeText={setComplement}
          placeholder="Complemento (apto, bloco…)"
          placeholderTextColor={colors.textMuted}
          style={styles.complement}
        />

        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Marcar no mapa</Text>
          <Chip label="Toque para o pin" tone="indigo" />
        </View>

        <View style={[styles.mapCard, shadow.card]}>
          {Platform.OS === 'web' ? (
            <View style={styles.webFallback}>
              <Text style={styles.webFallbackText}>
                Abra o app no Expo Go para escolher o pin no mapa.
              </Text>
            </View>
          ) : (
            <MapView
              ref={mapRef}
              style={StyleSheet.absoluteFill}
              initialRegion={
                pin
                  ? {
                      latitude: pin.latitude,
                      longitude: pin.longitude,
                      latitudeDelta: 0.012,
                      longitudeDelta: 0.012,
                    }
                  : DEFAULT_MAP_REGION
              }
              onPress={onMapPress}
            >
              {pin ? (
                <Marker coordinate={pin} title="Sua rua" description={street || 'Endereço'}>
                  <View style={styles.userPin}>
                    <MaterialCommunityIcons name="home" size={18} color={colors.white} />
                  </View>
                </Marker>
              ) : null}
            </MapView>
          )}
        </View>

        <Pressable style={styles.gpsButton} onPress={() => void useCurrentLocation()}>
          <MaterialCommunityIcons name="crosshairs-gps" size={18} color={colors.indigo} />
          <Text style={styles.gpsLabel}>Usar minha localização atual</Text>
        </Pressable>

        <PrimaryButton
          label={saving ? 'Salvando…' : 'Salvar endereço'}
          onPress={() => void onSave()}
          disabled={saving}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  kicker: {
    fontFamily: fonts.medium,
    color: colors.textMuted,
    fontSize: 13,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 28,
    color: colors.text,
    marginTop: 2,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  locationText: {
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    fontSize: 13,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.indigoSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    minHeight: 56,
    borderWidth: 1,
    borderColor: colors.border,
  },
  input: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.text,
    paddingVertical: 12,
  },
  complement: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    minHeight: 48,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  sectionTitle: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    color: colors.text,
  },
  mapCard: {
    flex: 1,
    minHeight: 180,
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.white,
  },
  webFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  webFallbackText: {
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  userPin: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.white,
  },
  gpsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  gpsLabel: {
    fontFamily: fonts.medium,
    color: colors.indigo,
    fontSize: 14,
  },
});
