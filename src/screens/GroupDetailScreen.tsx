import React, { useLayoutEffect } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useGroupStore } from '../store/groupStore';
import { useExpenseStore } from '../store/expenseStore';
import { Colors } from '../constants/colors';
import { formatCurrency } from '../utils/currency';
import { getCategoryInfo } from '../constants/categories';
import InitialIcon from '../components/common/InitialIcon';
import EmptyState from '../components/common/EmptyState';
import { rs, rp } from '../utils/responsive';

type Props = NativeStackScreenProps<RootStackParamList, 'GroupDetail'>;

export default function GroupDetailScreen({ route, navigation }: Props) {
  const { groupId } = route.params;
  const group = useGroupStore((s) => s.groups.find((g) => g.id === groupId));
  const allExpenses = useExpenseStore((s) => s.expenses);
  const expenses = allExpenses.filter((e) => e.groupId === groupId);
  const deleteExpense = useExpenseStore((s) => s.deleteExpense);

  useLayoutEffect(() => {
    if (group) navigation.setOptions({ title: group.name });
  }, [group?.name]);

  if (!group) return null;

  const total = expenses.reduce((s, e) => s + e.amount, 0);

  const getMember = (id: string) => group.members.find((m) => m.id === id);

  const handleDeleteExpense = (id: string, title: string) => {
    Alert.alert('支出を削除', `「${title}」を削除しますか？`, [
      { text: 'キャンセル', style: 'cancel' },
      { text: '削除', style: 'destructive', onPress: () => deleteExpense(id) },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* サマリー */}
      <View style={styles.summary}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>合計</Text>
          <Text style={styles.summaryValue}>{formatCurrency(total, group.baseCurrency)}</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>メンバー</Text>
          <Text style={styles.summaryValue}>{group.members.length}人</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>支出</Text>
          <Text style={styles.summaryValue}>{expenses.length}件</Text>
        </View>
      </View>

      {/* アクションボタン */}
      <View style={styles.actions}>
        {[
          { label: '精算', emoji: '💳', screen: 'Settlement' as const },
          { label: 'メンバー', emoji: '👥', screen: 'MemberManage' as const },
          { label: '通貨', emoji: '💱', screen: 'CurrencySetting' as const },
        ].map((a) => (
          <TouchableOpacity
            key={a.screen}
            style={styles.actionBtn}
            onPress={() => navigation.navigate(a.screen, { groupId })}
          >
            <Text style={styles.actionEmoji}>{a.emoji}</Text>
            <Text style={styles.actionLabel}>{a.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 支出一覧 */}
      <FlatList
        data={[...expenses].sort((a, b) => b.createdAt.localeCompare(a.createdAt))}
        keyExtractor={(e) => e.id}
        contentContainerStyle={expenses.length === 0 ? styles.flex : styles.list}
        ListEmptyComponent={
          <EmptyState emoji="🧾" title="支出がありません" subtitle="右下から支出を追加しましょう" />
        }
        renderItem={({ item: expense }) => {
          const paidByMember = getMember(expense.paidBy);
          const catInfo = getCategoryInfo(expense.category);
          return (
            <TouchableOpacity
              style={styles.expenseCard}
              onPress={() => navigation.navigate('ExpenseForm', { groupId, expenseId: expense.id })}
              onLongPress={() => handleDeleteExpense(expense.id, expense.title)}
            >
              <View style={styles.expenseLeft}>
                <Text style={styles.catEmoji}>{catInfo.emoji}</Text>
                <View>
                  <Text style={styles.expenseTitle}>{expense.title}</Text>
                  {paidByMember && (
                    <View style={styles.paidByRow}>
                      <InitialIcon name={paidByMember.name} color={paidByMember.color} size={rp(18)} />
                      <Text style={styles.paidByName}>{paidByMember.name}が支払い</Text>
                    </View>
                  )}
                </View>
              </View>
              <Text style={styles.expenseAmount}>
                {formatCurrency(expense.amount, expense.currency)}
              </Text>
            </TouchableOpacity>
          );
        }}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('ExpenseForm', { groupId })}
      >
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  summary: {
    flexDirection: 'row', backgroundColor: Colors.surface,
    padding: rp(16), borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryLabel: { fontSize: rs(11), color: Colors.textSecondary },
  summaryValue: { fontSize: rs(17), fontWeight: '700', color: Colors.text, marginTop: rp(2) },
  actions: {
    flexDirection: 'row', padding: rp(12), gap: rp(8),
    backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  actionBtn: {
    flex: 1, alignItems: 'center', padding: rp(10),
    backgroundColor: Colors.primaryLight, borderRadius: rp(10),
  },
  actionEmoji: { fontSize: rs(20) },
  actionLabel: { fontSize: rs(12), color: Colors.primary, fontWeight: '600', marginTop: rp(2) },
  list: { padding: rp(16), gap: rp(10), paddingBottom: rp(100) },
  expenseCard: {
    backgroundColor: Colors.surface, borderRadius: rp(12), padding: rp(14),
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  expenseLeft: { flexDirection: 'row', alignItems: 'center', gap: rp(12), flex: 1 },
  catEmoji: { fontSize: rs(24) },
  expenseTitle: { fontSize: rs(15), fontWeight: '600', color: Colors.text },
  paidByRow: { flexDirection: 'row', alignItems: 'center', gap: rp(4), marginTop: rp(3) },
  paidByName: { fontSize: rs(12), color: Colors.textSecondary },
  expenseAmount: { fontSize: rs(16), fontWeight: '700', color: Colors.text },
  fab: {
    position: 'absolute', bottom: rp(28), right: rp(24),
    width: rp(56), height: rp(56), borderRadius: rp(56) / 2, backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: Colors.primary, shadowOpacity: 0.4, shadowRadius: 12, shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  fabText: { fontSize: rs(28), color: '#FFF', lineHeight: rp(32) },
});
