import React, { useState, useLayoutEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList, SplitEntry, ExpenseCategory } from '../types';
import { useGroupStore } from '../store/groupStore';
import { useExpenseStore } from '../store/expenseStore';
import { Colors } from '../constants/colors';
import { CURRENCIES } from '../constants/currencies';
import { CATEGORIES } from '../constants/categories';
import { buildEqualSplits, convertSplitsToAmounts } from '../utils/split';
import InitialIcon from '../components/common/InitialIcon';

type Props = NativeStackScreenProps<RootStackParamList, 'ExpenseForm'>;

export default function ExpenseFormScreen({ route, navigation }: Props) {
  const { groupId, expenseId } = route.params;
  const group = useGroupStore((s) => s.groups.find((g) => g.id === groupId));
  const existingExpense = useExpenseStore((s) => s.expenses.find((e) => e.id === expenseId));
  const addExpense = useExpenseStore((s) => s.addExpense);
  const updateExpense = useExpenseStore((s) => s.updateExpense);

  const [title, setTitle] = useState(existingExpense?.title ?? '');
  const [amount, setAmount] = useState(existingExpense?.amount.toString() ?? '');
  const [currency, setCurrency] = useState(existingExpense?.currency ?? group?.baseCurrency ?? 'JPY');
  const [paidBy, setPaidBy] = useState(existingExpense?.paidBy ?? group?.members[0]?.id ?? '');
  const [category, setCategory] = useState<ExpenseCategory>(existingExpense?.category ?? 'other');
  const [splits, setSplits] = useState<SplitEntry[]>(
    existingExpense?.splits ?? buildEqualSplits(group?.members.map((m) => m.id) ?? [])
  );

  useLayoutEffect(() => {
    navigation.setOptions({ title: expenseId ? '支出を編集' : '支出を追加' });
  }, [expenseId]);

  if (!group) return null;

  const handleSave = () => {
    const parsedAmount = parseFloat(amount);
    if (!title.trim()) { Alert.alert('タイトルを入力してください'); return; }
    if (isNaN(parsedAmount) || !isFinite(parsedAmount) || parsedAmount <= 0) { Alert.alert('金額を正しく入力してください'); return; }
    if (parsedAmount > 10_000_000) { Alert.alert('金額は1,000万円以下にしてください'); return; }
    if (!paidBy) { Alert.alert('支払者を選択してください'); return; }
    if (splits.length === 0) { Alert.alert('メンバーを選択してください'); return; }

    // splitsをamount型に変換して保存
    const finalSplits = convertSplitsToAmounts(splits, parsedAmount);

    if (expenseId) {
      updateExpense(expenseId, { title: title.trim(), amount: parsedAmount, currency, paidBy, category, splits: finalSplits });
    } else {
      addExpense({ groupId, title: title.trim(), amount: parsedAmount, currency, paidBy, category, splits: finalSplits });
    }
    navigation.goBack();
  };

  const handleSplitConfig = () => {
    navigation.navigate('SplitConfig', {
      groupId,
      expenseId,
      splits,
      totalAmount: parseFloat(amount) || 0,
      currency,
      onSave: setSplits,
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.label}>タイトル</Text>
      <TextInput
        style={styles.input}
        placeholder="例: 夕食@居酒屋"
        placeholderTextColor={Colors.textDisabled}
        value={title}
        onChangeText={setTitle}
      />

      <Text style={styles.label}>金額</Text>
      <View style={styles.amountRow}>
        <TextInput
          style={[styles.input, styles.amountInput]}
          placeholder="0"
          placeholderTextColor={Colors.textDisabled}
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.currencyScroll}>
          {CURRENCIES.slice(0, 6).map((c) => (
            <TouchableOpacity
              key={c.code}
              style={[styles.chip, currency === c.code && styles.chipActive]}
              onPress={() => setCurrency(c.code)}
            >
              <Text style={[styles.chipText, currency === c.code && styles.chipTextActive]}>{c.code}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <Text style={styles.label}>カテゴリ</Text>
      <View style={styles.categoryGrid}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={[styles.catChip, category === cat.id && styles.catChipActive]}
            onPress={() => setCategory(cat.id)}
          >
            <Text style={styles.catEmoji}>{cat.emoji}</Text>
            <Text style={[styles.catLabel, category === cat.id && styles.catLabelActive]}>{cat.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>支払者</Text>
      <View style={styles.memberRow}>
        {group.members.map((m) => (
          <TouchableOpacity
            key={m.id}
            style={[styles.memberChip, paidBy === m.id && styles.memberChipActive]}
            onPress={() => setPaidBy(m.id)}
          >
            <InitialIcon name={m.name} color={m.color} size={32} />
            <Text style={[styles.memberName, paidBy === m.id && styles.memberNameActive]}>{m.name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.splitBtn} onPress={handleSplitConfig}>
        <Text style={styles.splitBtnText}>⚖️ 配分を設定</Text>
        <Text style={styles.splitBtnSub}>
          {splits[0]?.type === 'equal' || splits[0]?.type === 'percent' ? '均等分割' : 'カスタム'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveBtnText}>{expenseId ? '更新する' : '追加する'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 20, gap: 8, paddingBottom: 40 },
  label: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary, marginTop: 12, marginBottom: 4 },
  input: {
    backgroundColor: Colors.surface, borderRadius: 10, padding: 14,
    fontSize: 16, color: Colors.text, borderWidth: 1, borderColor: Colors.border,
  },
  amountRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  amountInput: { flex: 1 },
  currencyScroll: { maxHeight: 44 },
  chip: {
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8,
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, marginRight: 6,
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { fontSize: 13, color: Colors.textSecondary, fontWeight: '600' },
  chipTextActive: { color: '#FFF' },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8,
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
  },
  catChipActive: { backgroundColor: Colors.primaryLight, borderColor: Colors.primary },
  catEmoji: { fontSize: 16 },
  catLabel: { fontSize: 13, color: Colors.textSecondary },
  catLabelActive: { color: Colors.primary, fontWeight: '600' },
  memberRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  memberChip: {
    alignItems: 'center', padding: 10, borderRadius: 12,
    backgroundColor: Colors.surface, borderWidth: 2, borderColor: 'transparent',
  },
  memberChipActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryLight },
  memberName: { fontSize: 12, color: Colors.textSecondary, marginTop: 4 },
  memberNameActive: { color: Colors.primary, fontWeight: '600' },
  splitBtn: {
    backgroundColor: Colors.surface, borderRadius: 12, padding: 14,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 1, borderColor: Colors.border, marginTop: 8,
  },
  splitBtnText: { fontSize: 15, fontWeight: '600', color: Colors.text },
  splitBtnSub: { fontSize: 13, color: Colors.textSecondary },
  saveBtn: {
    backgroundColor: Colors.primary, borderRadius: 14, padding: 16,
    alignItems: 'center', marginTop: 16,
  },
  saveBtnText: { fontSize: 17, fontWeight: '700', color: '#FFF' },
});
