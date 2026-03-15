import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getCurrencySymbol } from '../utils/currency';
import { RootStackParamList, SplitEntry, SplitType } from '../types';
import { useGroupStore } from '../store/groupStore';
import { Colors } from '../constants/colors';
import { validateSplits, buildEqualSplits } from '../utils/split';
import { formatCurrency } from '../utils/currency';
import InitialIcon from '../components/common/InitialIcon';
import { rs, rp } from '../utils/responsive';

type Props = NativeStackScreenProps<RootStackParamList, 'SplitConfig'>;

export default function SplitConfigScreen({ route, navigation }: Props) {
  const { groupId, splits: initialSplits, totalAmount, currency, onSave } = route.params;
  const group = useGroupStore((s) => s.groups.find((g) => g.id === groupId));
  const [splits, setSplits] = useState<SplitEntry[]>(initialSplits);
  const [splitType, setSplitType] = useState<SplitType>(initialSplits[0]?.type ?? 'percent');

  if (!group) return null;

  const handleTypeChange = (type: SplitType) => {
    if (group.members.length === 0) return;
    setSplitType(type);
    if (type === 'equal') {
      setSplits(buildEqualSplits(group.members.map((m) => m.id)));
    } else if (type === 'percent') {
      const equal = 100 / group.members.length;
      setSplits(group.members.map((m) => ({ memberId: m.id, type: 'percent', value: Math.round(equal * 10) / 10 })));
    } else {
      const each = group.members.length > 0 ? totalAmount / group.members.length : 0;
      setSplits(group.members.map((m) => ({ memberId: m.id, type: 'amount', value: Math.round(each * 100) / 100 })));
    }
  };

  const updateValue = (memberId: string, raw: string) => {
    const value = parseFloat(raw) || 0;
    setSplits((prev) => prev.map((s) => s.memberId === memberId ? { ...s, value } : s));
  };

  const handleSave = () => {
    const validation = validateSplits(splits, totalAmount);
    if (!validation.valid) { Alert.alert('入力エラー', validation.message); return; }
    onSave(splits);
    navigation.goBack();
  };

  const getMember = (id: string) => group.members.find((m) => m.id === id);
  const total = splits.reduce((s, e) => s + e.value, 0);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* タイプ選択 */}
      <View style={styles.typeRow}>
        {([['equal', '均等'], ['percent', '%'], ['amount', '金額']] as [SplitType, string][]).map(([type, label]) => (
          <TouchableOpacity
            key={type}
            style={[styles.typeChip, splitType === type && styles.typeChipActive]}
            onPress={() => handleTypeChange(type)}
          >
            <Text style={[styles.typeLabel, splitType === type && styles.typeLabelActive]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 合計表示 */}
      {splitType !== 'equal' && (
        <View style={styles.totalBar}>
          <Text style={styles.totalLabel}>合計</Text>
          <Text style={[styles.totalValue, Math.abs(total - (splitType === 'percent' ? 100 : totalAmount)) > 0.1 && styles.totalError]}>
            {splitType === 'percent' ? `${total.toFixed(1)}%` : formatCurrency(total, currency)}
          </Text>
          <Text style={styles.totalTarget}>
            / {splitType === 'percent' ? '100%' : formatCurrency(totalAmount, currency)}
          </Text>
        </View>
      )}

      {/* メンバーごとの入力 */}
      {splits.map((split) => {
        const member = getMember(split.memberId);
        if (!member) return null;
        return (
          <View key={split.memberId} style={styles.splitRow}>
            <InitialIcon name={member.name} color={member.color} size={rp(38)} />
            <Text style={styles.memberName}>{member.name}</Text>
            {splitType === 'equal' ? (
              <Text style={styles.equalValue}>
                {formatCurrency(totalAmount / splits.length, currency)}
              </Text>
            ) : (
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.valueInput}
                  keyboardType="decimal-pad"
                  value={split.value > 0 ? split.value.toString() : ''}
                  onChangeText={(v) => updateValue(split.memberId, v)}
                  placeholder="0"
                  placeholderTextColor={Colors.textDisabled}
                />
                <Text style={styles.unit}>{splitType === 'percent' ? '%' : getCurrencySymbol(currency)}</Text>
              </View>
            )}
          </View>
        );
      })}

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveBtnText}>配分を確定</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: rp(20), gap: rp(12), paddingBottom: rp(40) },
  typeRow: { flexDirection: 'row', gap: rp(8) },
  typeChip: {
    flex: 1, padding: rp(10), borderRadius: rp(10),
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, alignItems: 'center',
  },
  typeChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  typeLabel: { fontSize: rs(15), fontWeight: '600', color: Colors.textSecondary },
  typeLabelActive: { color: '#FFF' },
  totalBar: {
    flexDirection: 'row', alignItems: 'center', gap: rp(6),
    backgroundColor: Colors.surface, borderRadius: rp(10), padding: rp(12),
  },
  totalLabel: { fontSize: rs(13), color: Colors.textSecondary, flex: 1 },
  totalValue: { fontSize: rs(16), fontWeight: '700', color: Colors.success },
  totalError: { color: Colors.danger },
  totalTarget: { fontSize: rs(13), color: Colors.textSecondary },
  splitRow: {
    flexDirection: 'row', alignItems: 'center', gap: rp(12),
    backgroundColor: Colors.surface, borderRadius: rp(12), padding: rp(14),
  },
  memberName: { fontSize: rs(15), color: Colors.text, flex: 1 },
  equalValue: { fontSize: rs(15), fontWeight: '600', color: Colors.primary },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', gap: rp(4) },
  valueInput: {
    backgroundColor: Colors.background, borderRadius: rp(8), padding: rp(8),
    fontSize: rs(16), color: Colors.text, minWidth: rp(80), textAlign: 'right',
    borderWidth: 1, borderColor: Colors.border,
  },
  unit: { fontSize: rs(14), color: Colors.textSecondary, width: rp(24) },
  saveBtn: {
    backgroundColor: Colors.primary, borderRadius: rp(14), padding: rp(16),
    alignItems: 'center', marginTop: rp(8),
  },
  saveBtnText: { fontSize: rs(17), fontWeight: '700', color: '#FFF' },
});
