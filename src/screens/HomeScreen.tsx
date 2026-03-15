import React from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useGroupStore } from '../store/groupStore';
import { useExpenseStore } from '../store/expenseStore';
import { Colors } from '../constants/colors';
import EmptyState from '../components/common/EmptyState';
import InitialIcon from '../components/common/InitialIcon';
import { formatCurrency } from '../utils/currency';
import { rs, rp } from '../utils/responsive';

export default function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const groups = useGroupStore((s) => s.groups);
  const deleteGroup = useGroupStore((s) => s.deleteGroup);
  const deleteExpensesByGroupId = useExpenseStore((s) => s.deleteExpensesByGroupId);
  const expenses = useExpenseStore((s) => s.expenses);

  const handleDelete = (id: string, name: string) => {
    Alert.alert(
      'グループを削除',
      `「${name}」と関連する支出をすべて削除します。`,
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '削除', style: 'destructive', onPress: () => {
            deleteExpensesByGroupId(id);
            deleteGroup(id);
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={groups}
        keyExtractor={(g) => g.id}
        contentContainerStyle={groups.length === 0 ? styles.flex : styles.list}
        ListEmptyComponent={
          <EmptyState
            emoji="✈️"
            title="グループがありません"
            subtitle="右下のボタンからグループを作成しましょう"
          />
        }
        renderItem={({ item: group }) => {
          const groupExpenses = expenses.filter((e) => e.groupId === group.id);
          const total = groupExpenses.reduce((s, e) => s + e.amount, 0);
          return (
            <TouchableOpacity
              style={styles.card}
              onPress={() => navigation.navigate('GroupDetail', { groupId: group.id })}
              onLongPress={() => handleDelete(group.id, group.name)}
            >
              <View style={styles.cardLeft}>
                <InitialIcon name={group.name} color={Colors.primary} size={rp(46)} />
                <View style={styles.cardInfo}>
                  <Text style={styles.groupName}>{group.name}</Text>
                  <Text style={styles.meta}>
                    {group.members.length}人 · {groupExpenses.length}件
                  </Text>
                </View>
              </View>
              <Text style={styles.total}>{formatCurrency(total, group.baseCurrency)}</Text>
            </TouchableOpacity>
          );
        }}
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('GroupCreate')}
      >
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  list: { padding: rp(16), gap: rp(12) },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: rp(14),
    padding: rp(16),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: rp(12) },
  cardInfo: { gap: rp(3) },
  groupName: { fontSize: rs(16), fontWeight: '700', color: Colors.text },
  meta: { fontSize: rs(13), color: Colors.textSecondary },
  total: { fontSize: rs(16), fontWeight: '700', color: Colors.primary },
  fab: {
    position: 'absolute', bottom: rp(28), right: rp(24),
    width: rp(56), height: rp(56), borderRadius: rp(56) / 2,
    backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: Colors.primary, shadowOpacity: 0.4, shadowRadius: 12, shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  fabText: { fontSize: rs(28), color: '#FFF', lineHeight: rp(32) },
});
