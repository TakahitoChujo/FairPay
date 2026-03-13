import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { Colors } from '../constants/colors';
import MainTabNavigator from './MainTabNavigator';
import GroupCreateScreen from '../screens/GroupCreateScreen';
import GroupDetailScreen from '../screens/GroupDetailScreen';
import ExpenseFormScreen from '../screens/ExpenseFormScreen';
import SplitConfigScreen from '../screens/SplitConfigScreen';
import SettlementScreen from '../screens/SettlementScreen';
import CurrencySettingScreen from '../screens/CurrencySettingScreen';
import MemberManageScreen from '../screens/MemberManageScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: Colors.surface },
          headerTintColor: Colors.primary,
          headerTitleStyle: { color: Colors.text, fontWeight: '600' },
          contentStyle: { backgroundColor: Colors.background },
        }}
      >
        <Stack.Screen name="MainTabs" component={MainTabNavigator} options={{ headerShown: false }} />
        <Stack.Screen name="GroupCreate" component={GroupCreateScreen} options={{ title: 'グループ作成' }} />
        <Stack.Screen name="GroupDetail" component={GroupDetailScreen} options={{ title: '' }} />
        <Stack.Screen name="ExpenseForm" component={ExpenseFormScreen} options={{ title: '支出を追加' }} />
        <Stack.Screen name="SplitConfig" component={SplitConfigScreen} options={{ title: '配分設定' }} />
        <Stack.Screen name="Settlement" component={SettlementScreen} options={{ title: '精算' }} />
        <Stack.Screen name="CurrencySetting" component={CurrencySettingScreen} options={{ title: '通貨・レート設定' }} />
        <Stack.Screen name="MemberManage" component={MemberManageScreen} options={{ title: 'メンバー管理' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
