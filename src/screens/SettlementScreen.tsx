import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Share } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useGroupStore } from '../store/groupStore';
import { useSettlement } from '../hooks/useSettlement';
import { usePaymentDeepLink } from '../hooks/usePaymentDeepLink';
import { Colors } from '../constants/colors';
import { formatCurrency } from '../utils/currency';
import { buildLineShareText } from '../utils/deeplink';
import InitialIcon from '../components/common/InitialIcon';
import EmptyState from '../components/common/EmptyState';
import { rs, rp } from '../utils/responsive';

type Props = NativeStackScreenProps<RootStackParamList, 'Settlement'>;

export default function SettlementScreen({ route }: Props) {
  const { groupId } = route.params;
  const group = useGroupStore((s) => s.groups.find((g) => g.id === groupId));
  const transfers = useSettlement(groupId);
  const { openPayPay, openMerpay, openLinePay } = usePaymentDeepLink(
    group?.members ?? [],
    group?.baseCurrency ?? 'JPY'
  );

  if (!group) return null;

  const getMember = (id: string) => group.members.find((m) => m.id === id);

  const handleLineShare = () => {
    const text = buildLineShareText(transfers, group.members, group.baseCurrency);
    Share.share({ message: text });
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={transfers}
        keyExtractor={(_, i) => String(i)}
        contentContainerStyle={transfers.length === 0 ? styles.flex : styles.list}
        ListHeaderComponent={
          transfers.length > 0 ? (
            <TouchableOpacity style={styles.shareBtn} onPress={handleLineShare}>
              <Text style={styles.shareBtnText}>📤 LINEで共有</Text>
            </TouchableOpacity>
          ) : null
        }
        ListEmptyComponent={
          <EmptyState emoji="🎉" title="精算完了！" subtitle="全員の支払いが均等です" />
        }
        renderItem={({ item: transfer }) => {
          const fromMember = getMember(transfer.from);
          const toMember = getMember(transfer.to);
          if (!fromMember || !toMember) return null;
          const amount = formatCurrency(transfer.amount, transfer.currency);
          const note = `${fromMember.name}→${toMember.name} ${amount}`;

          return (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.memberBox}>
                  <InitialIcon name={fromMember.name} color={fromMember.color} size={rp(44)} />
                  <Text style={styles.memberName}>{fromMember.name}</Text>
                </View>
                <View style={styles.arrowBox}>
                  <Text style={styles.arrow}>→</Text>
                  <Text style={styles.amount}>{amount}</Text>
                </View>
                <View style={styles.memberBox}>
                  <InitialIcon name={toMember.name} color={toMember.color} size={rp(44)} />
                  <Text style={styles.memberName}>{toMember.name}</Text>
                </View>
              </View>

              <View style={styles.payBtns}>
                {[
                  { label: 'PayPay', emoji: '🟡', onPress: () => openPayPay(transfer.amount, note) },
                  { label: 'メルペイ', emoji: '🔴', onPress: () => openMerpay(transfer.amount) },
                  { label: 'LINE Pay', emoji: '🟢', onPress: () => openLinePay(transfer.amount) },
                ].map((btn) => (
                  <TouchableOpacity key={btn.label} style={styles.payBtn} onPress={btn.onPress}>
                    <Text style={styles.payBtnEmoji}>{btn.emoji}</Text>
                    <Text style={styles.payBtnLabel}>{btn.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  list: { padding: rp(16), gap: rp(12), paddingBottom: rp(40) },
  shareBtn: {
    backgroundColor: Colors.success, borderRadius: rp(12), padding: rp(14),
    alignItems: 'center', marginBottom: rp(12),
  },
  shareBtnText: { fontSize: rs(16), fontWeight: '700', color: '#FFF' },
  card: {
    backgroundColor: Colors.surface, borderRadius: rp(14), padding: rp(16),
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: rp(14),
  },
  memberBox: { alignItems: 'center', gap: rp(6), minWidth: rp(70) },
  memberName: { fontSize: rs(13), color: Colors.text, fontWeight: '600', textAlign: 'center' },
  arrowBox: { alignItems: 'center', flex: 1 },
  arrow: { fontSize: rs(24), color: Colors.textSecondary },
  amount: { fontSize: rs(18), fontWeight: '800', color: Colors.primary, marginTop: rp(2) },
  payBtns: { flexDirection: 'row', gap: rp(8) },
  payBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: rp(4), backgroundColor: Colors.background, borderRadius: rp(10), padding: rp(10),
    borderWidth: 1, borderColor: Colors.border,
  },
  payBtnEmoji: { fontSize: rs(16) },
  payBtnLabel: { fontSize: rs(13), fontWeight: '600', color: Colors.text },
});
