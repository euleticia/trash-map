import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useEffect, useMemo, useRef } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline, type Region } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chip } from '../../components/Chip';
import { PrimaryButton } from '../../components/PrimaryButton';
import { DEFAULT_MAP_REGION } from '../../constants/map';
import { useAddress } from '../../context/AddressContext';
import { useTracking } from '../../context/TrackingContext';
import type { TabParamList } from '../../navigation/types';
import { colors, fonts, radius, shadow, spacing } from '../../theme';
import { formatDistance, formatEta } from '../../utils/geo';
import { proximityCopy } from '../../utils/statusCopy';

export function MapaScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<BottomTabNavigationProp<TabParamList>>();
  const { address } = useAddress();
  const { snapshot, restart, runId } = useTracking();
  const mapRef = useRef<MapView>(null);
  const didFitRef = useRef(false);

  const region: Region = useMemo(() => {
    if (!address) {
      return DEFAULT_MAP_REGION;
    }
    return {
      latitude: address.latitude,
      longitude: address.longitude,
      latitudeDelta: 0.038,
      longitudeDelta: 0.038,
    };
  }, [address]);

  useEffect(() => {
    didFitRef.current = false;
  }, [address?.id, runId]);

  useEffect(() => {
    if (!snapshot || didFitRef.current || !mapRef.current) {
      return;
    }
    didFitRef.current = true;
    mapRef.current.fitToCoordinates(
      [
        snapshot.truck.currentPosition,
        { latitude: snapshot.address.latitude, longitude: snapshot.address.longitude },
      ],
      { edgePadding: { top: 100, right: 60, bottom: 300, left: 60 }, animated: true },
    );
  }, [snapshot, runId]);

  const recenter = () => {
    if (!snapshot || !mapRef.current) {
      return;
    }
    mapRef.current.fitToCoordinates(
      [
        snapshot.truck.currentPosition,
        { latitude: snapshot.address.latitude, longitude: snapshot.address.longitude },
      ],
      { edgePadding: { top: 80, right: 60, bottom: 280, left: 60 }, animated: true },
    );
  };

  if (!address) {
    return (
      <View style={[styles.empty, { paddingTop: insets.top + spacing.xl }]}>
        <View style={styles.emptyIcon}>
          <MaterialCommunityIcons name="map-marker-question" size={32} color={colors.indigo} />
        </View>
        <Text style={styles.emptyTitle}>Cadastre sua rua</Text>
        <Text style={styles.emptyText}>
          O mapa centraliza no endereço salvo e mostra o caminhão mockado em movimento.
        </Text>
        <PrimaryButton label="Cadastrar endereço" onPress={() => navigation.navigate('Cadastro')} />
      </View>
    );
  }

  const status = snapshot?.proximityStatus ?? 'far';
  const eta = snapshot?.etaMinutes ?? 0;

  return (
    <View style={styles.screen}>
      {Platform.OS === 'web' ? (
        <View style={styles.webFallback}>
          <Text style={styles.webFallbackText}>Abra no Expo Go para ver o mapa em tempo real.</Text>
        </View>
      ) : (
        <MapView ref={mapRef} style={StyleSheet.absoluteFill} initialRegion={region}>
          {snapshot ? (
            <Polyline
              coordinates={snapshot.route.waypoints}
              strokeColor={colors.indigo}
              strokeWidth={4}
            />
          ) : null}

          <Marker
            coordinate={{ latitude: address.latitude, longitude: address.longitude }}
            title="Sua rua"
            description={address.street}
            anchor={{ x: 0.5, y: 0.5 }}
          >
            <View style={styles.homePin}>
              <MaterialCommunityIcons name="home" size={16} color={colors.white} />
            </View>
          </Marker>

          {snapshot ? (
            <Marker
              coordinate={snapshot.truck.currentPosition}
              title={snapshot.truck.name}
              description={snapshot.truck.plate}
              rotation={snapshot.truck.heading}
              anchor={{ x: 0.5, y: 0.5 }}
              flat
            >
              <View style={styles.truckPin}>
                <MaterialCommunityIcons name="dump-truck" size={20} color={colors.white} />
              </View>
            </Marker>
          ) : null}
        </MapView>
      )}

      <View style={[styles.topBar, { top: insets.top + 8 }]}>
        <View style={styles.topCard}>
          <Text style={styles.topKicker}>Acompanhamento</Text>
          <Text style={styles.topTitle} numberOfLines={1}>
            {address.street}
          </Text>
        </View>
        <Pressable style={styles.iconButton} onPress={recenter}>
          <MaterialCommunityIcons name="image-filter-center-focus" size={20} color={colors.navy} />
        </Pressable>
      </View>

      <View style={[styles.sheet, shadow.floating]}>
        <View style={styles.handle} />
        <View style={styles.sheetHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.truckName}>{snapshot?.truck.name ?? 'Caminhão'} · {snapshot?.truck.sector ?? 'Setor'}</Text>
            <Text style={styles.statusLine}>{proximityCopy(status, eta)}</Text>
          </View>
          <View style={styles.priceTag}>
            <Text style={styles.priceText}>{formatEta(eta)}</Text>
          </View>
        </View>

        <View style={styles.chips}>
          <Chip
            label={formatDistance(snapshot?.distanceToAddressMeters ?? 0)}
            tone="indigo"
          />
          <Chip label={snapshot?.truck.plate ?? '—'} />
          <Chip
            label={`${snapshot?.truck.speedKmh ?? 0} km/h`}
            tone={status === 'passed' ? 'success' : 'warning'}
          />
        </View>

        <Text style={styles.description}>
          {status === 'passed'
            ? 'O caminhão já passou pelo pin da sua rua nesta simulação. Reinicie a rota para testar de novo.'
            : `Simulação mockada: o caminhão percorre uma rota até a sua rua a ${snapshot?.truck.speedKmh ?? 50} km/h (velocidade média assumida).`}
        </Text>

        <View style={styles.sheetFooter}>
          <Pressable style={styles.ghost} onPress={restart}>
            <MaterialCommunityIcons name="refresh" size={18} color={colors.white} />
            <Text style={styles.ghostLabel}>Reiniciar rota</Text>
          </Pressable>
          <View style={{ flex: 1 }}>
            <PrimaryButton
              variant="white"
              label="Ver status"
              onPress={() => navigation.navigate('Status')}
            />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  empty: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xl,
    justifyContent: 'center',
    gap: spacing.md,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.indigoSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontFamily: fonts.bold,
    fontSize: 26,
    color: colors.text,
  },
  emptyText: {
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  webFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  webFallbackText: {
    fontFamily: fonts.regular,
    color: colors.textSecondary,
  },
  homePin: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.white,
  },
  truckPin: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.indigo,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.white,
  },
  topBar: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  topCard: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    ...shadow.card,
  },
  topKicker: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.textMuted,
  },
  topTitle: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    color: colors.text,
  },
  iconButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.card,
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
    gap: spacing.sm,
  },
  handle: {
    alignSelf: 'center',
    width: 42,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.border,
    marginBottom: 6,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  truckName: {
    fontFamily: fonts.bold,
    fontSize: 20,
    color: colors.text,
  },
  statusLine: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 2,
  },
  priceTag: {
    backgroundColor: colors.indigo,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  priceText: {
    fontFamily: fonts.bold,
    color: colors.white,
    fontSize: 13,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  description: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  sheetFooter: {
    backgroundColor: colors.navy,
    borderRadius: radius.lg,
    padding: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: 4,
  },
  ghost: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
  },
  ghostLabel: {
    fontFamily: fonts.medium,
    color: colors.white,
    fontSize: 13,
  },
});
