import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from './src/store';
import { hydrateApp } from './src/store/actions';
import { loadPersisted } from './src/store/persist';
import RootNavigator from './src/navigation/RootNavigator';

export default function App() {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    (async () => {
      const saved = await loadPersisted();
      if (saved) store.dispatch(hydrateApp(saved));
      setHydrated(true);
    })();
  }, []);

  if (!hydrated) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0F766E' }}>
        <ActivityIndicator color="#FFFFFF" />
      </View>
    );
  }

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <RootNavigator />
      </SafeAreaProvider>
    </Provider>
  );
}
