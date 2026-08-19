import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

import { TRACKING_CONSTANTS } from './truckTracking';

const CHANNEL_ID = 'truck-alerts';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function setupNotificationChannel(): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }

  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Coleta de lixo',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 180, 120, 180],
    lightColor: '#5B4DFF',
  });
}

export async function ensureNotificationPermissions(): Promise<boolean> {
  await setupNotificationChannel();

  const existing = await Notifications.getPermissionsAsync();
  let status = existing.status;

  if (status !== 'granted') {
    const requested = await Notifications.requestPermissionsAsync();
    status = requested.status;
  }

  return status === 'granted';
}

export async function notifyTruckApproaching(
  etaMinutes: number,
  street: string,
): Promise<void> {
  const granted = await ensureNotificationPermissions();
  if (!granted) {
    return;
  }

  const minutes = Math.max(1, Math.round(etaMinutes));
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Caminhão se aproximando',
      body: `A coleta passa em ${street} em cerca de ${minutes} min.`,
      data: { type: 'truck-approaching' },
      sound: true,
    },
    trigger: null,
    identifier: 'truck-approaching',
  });
}

export function notifyThresholdLabel(): string {
  return `${TRACKING_CONSTANTS.notifyThresholdMinutes} minutos`;
}
