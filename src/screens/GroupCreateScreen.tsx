import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useGroupStore } from '../store/groupStore';
import { Colors } from '../constants/colors';
import { CURRENCIES } from '../constants/currencies';
import { rs, rp } from '../utils/responsive';

type Props = NativeStackScreenProps<RootStackParamList, 'GroupCreate'>;

export default function GroupCreateScreen({ navigation }: Props) {
  const [name, setName] = useState('');
  const [currency, setCurrency] = useState('JPY');
  const [members, setMembers] = useState<string[]>(['', '']);
  const addGroup = useGroupStore((s) => s.addGroup);
  const addMember = useGroupStore((s) => s.addMember);

  const handleCreate = () => {
    const trimmedName = name.trim();
    if (!trimmedName) { Alert.alert('グループ名を入力してください'); return; }
    const validMembers = members.map((m) => m.trim()).filter(Boolean);
    if (validMembers.length < 2) { Alert.alert('メンバーを2人以上入力してください'); return; }

    const groupId = addGroup(trimmedName, currency);
    validMembers.forEach((m) => addMember(groupId, m));
    navigation.replace('GroupDetail', { groupId });
  };

  const updateMember = (index: number, value: string) => {
    setMembers((prev) => prev.map((m, i) => (i === index ? value : m)));
  };

  const addMemberField = () => setMembers((prev) => [...prev, '']);
  const removeMemberField = (index: number) => {
    if (members.length <= 2) return;
    setMembers((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.label}>グループ名</Text>
      <TextInput
        style={styles.input}
        placeholder="例: 沖縄旅行2025"
        placeholderTextColor={Colors.textDisabled}
        value={name}
        onChangeText={setName}
        returnKeyType="next"
        maxLength={50}
      />

      <Text style={styles.label}>基軸通貨</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.currencyRow}>
        {CURRENCIES.map((c) => (
          <TouchableOpacity
            key={c.code}
            style={[styles.currencyChip, currency === c.code && styles.currencyChipActive]}
            onPress={() => setCurrency(c.code)}
          >
            <Text style={[styles.currencyText, currency === c.code && styles.currencyTextActive]}>
              {c.symbol} {c.code}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.label}>メンバー</Text>
      {members.map((m, i) => (
        <View key={i} style={styles.memberRow}>
          <TextInput
            style={[styles.input, styles.memberInput]}
            placeholder={`メンバー ${i + 1}`}
            placeholderTextColor={Colors.textDisabled}
            value={m}
            onChangeText={(v) => updateMember(i, v)}
            maxLength={30}
          />
          {members.length > 2 && (
            <TouchableOpacity onPress={() => removeMemberField(i)} style={styles.removeBtn}>
              <Text style={styles.removeBtnText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}
      <TouchableOpacity style={styles.addMemberBtn} onPress={addMemberField}>
        <Text style={styles.addMemberText}>＋ メンバーを追加</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.createBtn} onPress={handleCreate}>
        <Text style={styles.createBtnText}>グループを作成</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: rp(20), gap: rp(8), paddingBottom: rp(40) },
  label: { fontSize: rs(13), fontWeight: '600', color: Colors.textSecondary, marginTop: rp(12), marginBottom: rp(4) },
  input: {
    backgroundColor: Colors.surface, borderRadius: rp(10), padding: rp(14),
    fontSize: rs(16), color: Colors.text, borderWidth: 1, borderColor: Colors.border,
  },
  currencyRow: { marginBottom: rp(4) },
  currencyChip: {
    borderRadius: rp(20), paddingHorizontal: rp(14), paddingVertical: rp(8),
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
    marginRight: rp(8),
  },
  currencyChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  currencyText: { fontSize: rs(14), color: Colors.textSecondary, fontWeight: '600' },
  currencyTextActive: { color: '#FFF' },
  memberRow: { flexDirection: 'row', alignItems: 'center', gap: rp(8) },
  memberInput: { flex: 1 },
  removeBtn: { padding: rp(8) },
  removeBtnText: { fontSize: rs(16), color: Colors.danger },
  addMemberBtn: { padding: rp(12), alignItems: 'center' },
  addMemberText: { fontSize: rs(15), color: Colors.primary, fontWeight: '600' },
  createBtn: {
    backgroundColor: Colors.primary, borderRadius: rp(14), padding: rp(16),
    alignItems: 'center', marginTop: rp(16),
  },
  createBtnText: { fontSize: rs(17), fontWeight: '700', color: '#FFF' },
});
