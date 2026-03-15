import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { rs, rp } from '../../utils/responsive';

interface Props {
  emoji?: string;
  title: string;
  subtitle?: string;
}

export default function EmptyState({ emoji = '📭', title, subtitle }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={styles.title}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: rp(32) },
  emoji: { fontSize: rs(48), marginBottom: rp(16) },
  title: { fontSize: rs(18), fontWeight: '600', color: Colors.text, textAlign: 'center' },
  subtitle: { fontSize: rs(14), color: Colors.textSecondary, textAlign: 'center', marginTop: rp(8) },
});
