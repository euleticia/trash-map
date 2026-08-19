import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Address } from '../types/entities';

const ADDRESS_KEY = '@trashmap/saved-address';

export async function loadAddress(): Promise<Address | null> {
  const raw = await AsyncStorage.getItem(ADDRESS_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as Address;
  } catch {
    return null;
  }
}

export async function saveAddress(address: Address): Promise<void> {
  await AsyncStorage.setItem(ADDRESS_KEY, JSON.stringify(address));
}

export async function clearAddress(): Promise<void> {
  await AsyncStorage.removeItem(ADDRESS_KEY);
}
