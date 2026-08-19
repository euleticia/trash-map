import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chip } from '../../components/Chip';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useAddress } from '../../context/AddressContext';
import { useTracking } from '../../context/TrackingContext';
import type { TabParamList } from '../../navigation/types';
import { ensureNotificationPermissions, notifyThresholdLabel } from '../../services/notifications';
import { TRACKING_CONSTANTS } from '../../services/truckTracking';
import { colors, fonts, radius, shadow, spacing } from '../../theme';
import type { ProximityStatus } from '../../types/entities';
import { formatDistance, formatEta } from '../../utils/geo';
import { proximityCopy } from '../../utils/statusCopy';

const STATUS_META: Record<
  ProximityStatus,
  { icon: keyof typeof MaterialCommunityIcons.glyphMap; tone: 'indigo' | 'warning' | 'success'; hint: string }
> = {
  far: {
    icon: 'truck-outline',
    tone: 'indigo',
    hint: 'Ainda não vale a pena deixar o lixo na calçada.',
  },
  approaching: {
    icon: 'truck-fast-outline',
    tone: 'warning',
    hint: 'Deixe os sacos prontos. Você será avisado perto da coleta.',
  },
  passed: {
    icon: 'check-circle-outline',
    tone: 'success',
    hint: 'A coleta já passou pela sua rua nesta rota simulada.',
  },
};

export function StatusScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<BottomTabNavigationProp<TabParamList>>();
  const { address } = useAddress();
  const { snapshot, restart } = useTracking();
  const [notificationsOn, setNotificationsOn] = useState(false);

  useEffect(() => {
    void ensureNotificationPermissions().then(setNotificationsOn);
  }, []);

  const onToggleNotifications = async (value: boolean) => {
    if (!value) {
      setNotificationsOn(false);
      return;
    }
    const granted = await ensureNotificationPermissions();
    setNotificationsOn(granted);
  };

  if (!address) {
    return (
      <View style={[styles.empty, { paddingTop: insets.top + spacing.xl }]}>
        <Text style={styles.title}>Status da coleta</Text>
        <Text style={styles.emptyText}>Cadastre um endereço para acompanhar o caminhão.</Text>
        <PrimaryButton label="Cadastrar endereço" onPress={() => navigation.navigate('Cadastro')} />
      </View>
    );
  }

  const status = snapshot?.proximityStatus ?? 'far';
  const meta = STATUS_META[status];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{
        paddingTop: insets.top + spacing.md,
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.xxl,
        gap: spacing.md,
      }}
    >
      <Text style={styles.kicker}>Notificações</Text>
      <Text style={styles.title}>Status da coleta</Text>

      <View style={[styles.hero, shadow.card]}>
        <View style={styles.heroIcon}>
          <MaterialCommunityIcons name={meta.icon} size={28} color={colors.indigo} />
        </View>
        <Text style={styles.heroStatus}>{proximityCopy(status, snapshot?.etaMinutes ?? 0)}</Text>
        <Text style={styles.heroHint}>{meta.hint}</Text>
        <View style={styles.chips}>
          <Chip label={`ETA ${formatEta(snapshot?.etaMinutes ?? 0)}`} tone={meta.tone} />
          <Chip label={formatDistance(snapshot?.distanceToAddressMeters ?? 0)} />
          <Chip label={address.street} />
        </View>
      </View>

      <View style={[styles.card, shadow.card]}>
        <Text style={styles.cardTitle}>Linha do tempo</Text>
        <TimelineItem
          active={status === 'far'}
          done={status !== 'far'}
          title="Caminhão longe"
          subtitle={`ETA acima de ${TRACKING_CONSTANTS.farThresholdMinutes} min`}
        />
        <TimelineItem
          active={status === 'approaching'}
          done={status === 'passed'}
          title="Caminhão se aproximando"
          subtitle={`Aviso local a menos de ${notifyThresholdLabel()}`}
        />
        <TimelineItem active={status === 'passed'} done={false} title="Caminhão passou" subtitle="Rota simulada concluída na sua rua" last />
      </View>

      <View style={[styles.card, shadow.card]}>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Alerta local</Text>
            <Text style={styles.cardBody}>
              Notificação quando o caminhão estiver a menos de {notifyThresholdLabel()}.
            </Text>
          </View>
          <Switch
            value={notificationsOn}
            onValueChange={(value) => void onToggleNotifications(value)}
            trackColor={{ false: '#D9D9E3', true: colors.indigo }}
            thumbColor={colors.white}
          />
        </View>
      </View>

      <Pressable style={styles.link} onPress={restart}>
        <MaterialCommunityIcons name="refresh" size={18} color={colors.indigo} />
        <Text style={styles.linkLabel}>Reiniciar simulação</Text>
      </Pressable>
    </ScrollView>
  );
}

function TimelineItem({
  title,
  subtitle,
  active,
  done,
  last = false,
}: {
  title: string;
  subtitle: string;
  active: boolean;
  done: boolean;
  last?: boolean;
}) {
  return (
    <View style={styles.timelineRow}>
      <View style={styles.timelineRail}>
        <View
          style={[
            styles.dot,
            done ? styles.dotDone : null,
            active ? styles.dotActive : null,
          ]}
        />
        {last ? null : <View style={styles.rail} />}
      </View>
      <View style={styles.timelineCopy}>
        <Text style={[styles.timelineTitle, active ? styles.timelineTitleActive : null]}>{title}</Text>
        <Text style={styles.timelineSub}>{subtitle}</Text>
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
  kicker: {
    fontFamily: fonts.medium,
    color: colors.textMuted,
    fontSize: 13,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 28,
    color: colors.text,
  },
  emptyText: {
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.textSecondary,
  },
  hero: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.indigoSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroStatus: {
    fontFamily: fonts.bold,
    fontSize: 22,
    color: colors.text,
  },
  heroHint: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 21,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardTitle: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    color: colors.text,
  },
  cardBody: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  timelineRail: {
    width: 16,
    alignItems: 'center',
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.border,
  },
  dotActive: {
    backgroundColor: colors.indigo,
  },
  dotDone: {
    backgroundColor: colors.success,
  },
  rail: {
    width: 2,
    flex: 1,
    minHeight: 28,
    backgroundColor: colors.border,
    marginTop: 4,
  },
  timelineCopy: {
    flex: 1,
    paddingBottom: spacing.md,
  },
  timelineTitle: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.textSecondary,
  },
  timelineTitleActive: {
    color: colors.text,
    fontFamily: fonts.semibold,
  },
  timelineSub: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: spacing.sm,
  },
  linkLabel: {
    fontFamily: fonts.medium,
    color: colors.indigo,
    fontSize: 14,
  },
});
