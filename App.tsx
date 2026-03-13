import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useGroupStore } from './src/store/groupStore';
import { useExpenseStore } from './src/store/expenseStore';
import { useSettingsStore } from './src/store/settingsStore';
import RootNavigator from './src/navigation/RootNavigator';
import { Colors } from './src/constants/colors';

export default function App() {
  const [ready, setReady] = useState(false);
  const loadGroups = useGroupStore((s) => s.loadGroups);
  const loadData = useExpenseStore((s) => s.loadData);
  const loadSettings = useSettingsStore((s) => s.loadSettings);

  useEffect(() => {
    Promise.all([loadGroups(), loadData(), loadSettings()])
      .finally(() => setReady(true));
  }, []);

  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <RootNavigator />
    </>
  );
}
