import React, { useState } from 'react';
import {
  View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useGroupStore } from '../store/groupStore';
import { useExpenseStore } from '../store/expenseStore';
import { Colors } from '../constants/colors';
import InitialIcon from '../components/common/InitialIcon';
import { rs, rp } from '../utils/responsive';

type Props = NativeStackScreenProps<RootStackParamList, 'MemberManage'>;

export default function MemberManageScreen({ route }: Props) {
  const { groupId } = route.params;
  const group = useGroupStore((s) => s.groups.find((g) => g.id === groupId));
  const allExpenses = useExpenseStore((s) => s.expenses);
  const expenses = allExpenses.filter((e) => e.groupId === groupId);
  const addMember = useGroupStore((s) => s.addMember);
  const removeMember = useGroupStore((s) => s.removeMember);
  const updateMember = useGroupStore((s) => s.updateMember);
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  if (!group) return null;

  const isMemberUsed = (memberId: string) =>
    expenses.some((e) => e.paidBy === memberId || e.splits.some((s) => s.memberId === memberId));

  const handleAdd = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    addMember(groupId, trimmed);
    setNewName('');
  };

  const handleRemove = (memberId: string, name: string) => {
    if (isMemberUsed(memberId)) {
      Alert.alert('削除できません', `${name}さんが含まれる支出があります。先に支出を削除してください。`);
      return;
    }
    Alert.alert('メンバーを削除', `${name}を削除しますか？`, [
      { text: 'キャンセル', style: 'cancel' },
      { text: '削除', style: 'destructive', onPress: () => removeMember(groupId, memberId) },
    ]);
  };

  const handleEditSave = (memberId: string) => {
    const trimmed = editingName.trim();
    if (trimmed) updateMember(groupId, memberId, { name: trimmed });
    setEditingId(null);
  };

  return (
    <View style={styles.container}>
      {/* 追加フォーム */}
      <View style={styles.addRow}>
        <TextInput
          style={styles.input}
          placeholder="新しいメンバー名"
          placeholderTextColor={Colors.textDisabled}
          value={newName}
          onChangeText={setNewName}
          returnKeyType="done"
          onSubmitEditing={handleAdd}
          maxLength={30}
        />
        <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
          <Text style={styles.addBtnText}>追加</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={group.members}
        keyExtractor={(m) => m.id}
        contentContainerStyle={styles.list}
        renderItem={({ item: member }) => (
          <View style={styles.memberCard}>
            <InitialIcon name={member.name} color={member.color} size={rp(42)} />
            {editingId === member.id ? (
              <TextInput
                style={styles.editInput}
                value={editingName}
                onChangeText={setEditingName}
                onBlur={() => handleEditSave(member.id)}
                onSubmitEditing={() => handleEditSave(member.id)}
                autoFocus
                maxLength={30}
              />
            ) : (
              <TouchableOpacity
                style={styles.nameArea}
                onPress={() => { setEditingId(member.id); setEditingName(member.name); }}
              >
                <Text style={styles.memberName}>{member.name}</Text>
                <Text style={styles.editHint}>タップで編集</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.removeBtn, isMemberUsed(member.id) && styles.removeBtnDisabled]}
              onPress={() => handleRemove(member.id, member.name)}
            >
              <Text style={styles.removeBtnText}>削除</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  addRow: { flexDirection: 'row', gap: rp(8), padding: rp(16), backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  input: {
    flex: 1, backgroundColor: Colors.background, borderRadius: rp(10), padding: rp(12),
    fontSize: rs(15), color: Colors.text, borderWidth: 1, borderColor: Colors.border,
  },
  addBtn: {
    backgroundColor: Colors.primary, borderRadius: rp(10), paddingHorizontal: rp(16), justifyContent: 'center',
  },
  addBtnText: { color: '#FFF', fontWeight: '700', fontSize: rs(15) },
  list: { padding: rp(16), gap: rp(10) },
  memberCard: {
    backgroundColor: Colors.surface, borderRadius: rp(12), padding: rp(14),
    flexDirection: 'row', alignItems: 'center', gap: rp(12),
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  nameArea: { flex: 1 },
  memberName: { fontSize: rs(16), fontWeight: '600', color: Colors.text },
  editHint: { fontSize: rs(11), color: Colors.textDisabled, marginTop: rp(2) },
  editInput: {
    flex: 1, fontSize: rs(16), color: Colors.text, borderBottomWidth: 1.5, borderBottomColor: Colors.primary, paddingVertical: rp(2),
  },
  removeBtn: {
    backgroundColor: Colors.dangerLight, borderRadius: rp(8), paddingHorizontal: rp(12), paddingVertical: rp(6),
  },
  removeBtnDisabled: { opacity: 0.4 },
  removeBtnText: { color: Colors.danger, fontWeight: '600', fontSize: rs(13) },
});
