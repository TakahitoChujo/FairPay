import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ExpenseCategory } from '../../types';
import { getCategoryInfo } from '../../constants/categories';
import { Colors } from '../../constants/colors';
import { rs, rp } from '../../utils/responsive';

interface Props {
  category: ExpenseCategory;
}

export default function CategoryBadge({ category }: Props) {
  const info = getCategoryInfo(category);
  return (
    <View style={styles.badge}>
      <Text style={styles.emoji}>{info.emoji}</Text>
      <Text style={styles.label}>{info.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryLight,
    borderRadius: rp(12),
    paddingHorizontal: rp(8),
    paddingVertical: rp(3),
    gap: rp(3),
  },
  emoji: { fontSize: rs(12) },
  label: { fontSize: rs(11), color: Colors.primary, fontWeight: '600' },
});
