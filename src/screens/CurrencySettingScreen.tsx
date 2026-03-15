import React, { useState } from 'react';
import {
  View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useGroupStore } from '../store/groupStore';
import { useExpenseStore } from '../store/expenseStore';
import { Colors } from '../constants/colors';
import { getCurrencyInfo } from '../constants/currencies';
import { rs, rp } from '../utils/responsive';

type Props = NativeStackScreenProps<RootStackParamList, 'CurrencySetting'>;

export default function CurrencySettingScreen({ route }: Props) {
  const { groupId } = route.params;
  const group = useGroupStore((s) => s.groups.find((g) => g.id === groupId));
  const allExpenses = useExpenseStore((s) => s.expenses);
  const expenses = allExpenses.filter((e) => e.groupId === groupId);
  const allRates = useExpenseStore((s) => s.exchangeRates);
  const rates = allRates.filter((r) => r.groupId === groupId);
  const setExchangeRate = useExpenseStore((s) => s.setExchangeRate);
  const [rateInputs, setRateInputs] = useState<Record<string, string>>({});

  if (!group) return null;

  // グループ内で使われている通貨（基軸通貨以外）を抽出
  const foreignCurrencies = [...new Set(
    expenses.map((e) => e.currency).filter((c) => c !== group.baseCurrency)
  )];

  if (foreignCurrencies.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>💱</Text>
          <Text style={styles.emptyTitle}>外貨の支出がありません</Text>
          <Text style={styles.emptySub}>支出に{group.baseCurrency}以外の通貨を使うと、ここでレートを設定できます</Text>
        </View>
      </View>
    );
  }

  const handleSave = (from: string) => {
    const key = `${from}_${group.baseCurrency}`;
    const value = parseFloat(rateInputs[key] ?? '');
    if (isNaN(value) || !isFinite(value) || value <= 0 || value < 0.0001 || value > 100_000) {
      Alert.alert('有効なレートを入力してください（0.0001〜100000）');
      return;
    }
    const normalizedRate = Math.round(value * 1_000_000) / 1_000_000;
    setExchangeRate(groupId, from, group.baseCurrency, normalizedRate);
    Alert.alert('保存しました');
  };

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={foreignCurrencies}
      keyExtractor={(c) => c}
      ListHeaderComponent={
        <Text style={styles.hint}>基軸通貨: {group.baseCurrency}</Text>
      }
      renderItem={({ item: fromCurrency }) => {
        const info = getCurrencyInfo(fromCurrency);
        const key = `${fromCurrency}_${group.baseCurrency}`;
        const existing = rates.find((r) => r.from === fromCurrency && r.to === group.baseCurrency);
        const placeholder = existing ? String(existing.rate) : '例: 0.0067';

        return (
          <View style={styles.rateCard}>
            <View style={styles.rateHeader}>
              <Text style={styles.fromCurrency}>{info.symbol} {fromCurrency}</Text>
              <Text style={styles.arrow}>→</Text>
              <Text style={styles.toCurrency}>{group.baseCurrency}</Text>
            </View>
            <Text style={styles.rateLabel}>1 {fromCurrency} = ? {group.baseCurrency}</Text>
            <View style={styles.rateInputRow}>
              <TextInput
                style={styles.rateInput}
                keyboardType="decimal-pad"
                placeholder={placeholder}
                placeholderTextColor={Colors.textDisabled}
                value={rateInputs[key] ?? ''}
                onChangeText={(v) => setRateInputs((prev) => ({ ...prev, [key]: v }))}
              />
              <TouchableOpacity style={styles.saveBtn} onPress={() => handleSave(fromCurrency)}>
                <Text style={styles.saveBtnText}>保存</Text>
              </TouchableOpacity>
            </View>
            {existing && (
              <Text style={styles.savedRate}>現在: 1 {fromCurrency} = {existing.rate} {group.baseCurrency}</Text>
            )}
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: rp(16), gap: rp(12) },
  hint: { fontSize: rs(13), color: Colors.textSecondary, marginBottom: rp(4) },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: rp(40) },
  emptyEmoji: { fontSize: rs(48), marginBottom: rp(16) },
  emptyTitle: { fontSize: rs(18), fontWeight: '600', color: Colors.text },
  emptySub: { fontSize: rs(14), color: Colors.textSecondary, textAlign: 'center', marginTop: rp(8) },
  rateCard: {
    backgroundColor: Colors.surface, borderRadius: rp(14), padding: rp(16),
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  rateHeader: { flexDirection: 'row', alignItems: 'center', gap: rp(8), marginBottom: rp(8) },
  fromCurrency: { fontSize: rs(18), fontWeight: '700', color: Colors.text },
  arrow: { fontSize: rs(16), color: Colors.textSecondary },
  toCurrency: { fontSize: rs(18), fontWeight: '700', color: Colors.primary },
  rateLabel: { fontSize: rs(13), color: Colors.textSecondary, marginBottom: rp(10) },
  rateInputRow: { flexDirection: 'row', gap: rp(8) },
  rateInput: {
    flex: 1, backgroundColor: Colors.background, borderRadius: rp(10), padding: rp(12),
    fontSize: rs(16), color: Colors.text, borderWidth: 1, borderColor: Colors.border,
  },
  saveBtn: {
    backgroundColor: Colors.primary, borderRadius: rp(10), paddingHorizontal: rp(20), justifyContent: 'center',
  },
  saveBtnText: { color: '#FFF', fontWeight: '700', fontSize: rs(15) },
  savedRate: { fontSize: rs(12), color: Colors.success, marginTop: rp(8) },
});
