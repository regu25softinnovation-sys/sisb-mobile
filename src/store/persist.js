import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'sisb.persisted.v1';

export async function loadPersisted() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function savePersisted(data) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}
