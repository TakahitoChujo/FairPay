import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ExpenseCategory } from '../../types';
import { getCategoryInfo } from '../../constants/categories';
import { Colors } from '../../constants/colors';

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
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    gap: 3,
  },
  emoji: { fontSize: 12 },
  label: { fontSize: 11, color: Colors.primary, fontWeight: '600' },
});
