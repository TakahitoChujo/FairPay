import React from 'react';
import { View, Text, Switch, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { useSettingsStore } from '../store/settingsStore';
import { Colors } from '../constants/colors';

export default function SettingsScreen() {
  const hapticEnabled = useSettingsStore((s) => s.hapticEnabled);
  const toggleHaptic = useSettingsStore((s) => s.toggleHaptic);

  return (
    <View style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>操作</Text>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>触覚フィードバック</Text>
          <Switch
            value={hapticEnabled}
            onValueChange={toggleHaptic}
            trackColor={{ true: Colors.primary }}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>情報</Text>
        <TouchableOpacity
          style={styles.row}
          onPress={() => Linking.openURL('https://apps.apple.com/jp/')}
        >
          <Text style={styles.rowLabel}>レビューを書く</Text>
          <Text style={styles.rowArrow}>›</Text>
        </TouchableOpacity>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>バージョン</Text>
          <Text style={styles.rowValue}>1.0.0</Text>
        </View>
      </View>

      <Text style={styles.footer}>データはすべてこの端末内に保存されます。</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, padding: 16 },
  section: {
    backgroundColor: Colors.surface, borderRadius: 14, marginBottom: 16,
    overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  sectionTitle: {
    fontSize: 12, fontWeight: '700', color: Colors.textSecondary,
    paddingHorizontal: 16, paddingTop: 14, paddingBottom: 6, letterSpacing: 0.5,
  },
  row: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14,
    borderTopWidth: 1, borderTopColor: Colors.border,
  },
  rowLabel: { fontSize: 16, color: Colors.text },
  rowValue: { fontSize: 15, color: Colors.textSecondary },
  rowArrow: { fontSize: 20, color: Colors.textSecondary },
  footer: { fontSize: 13, color: Colors.textSecondary, textAlign: 'center', marginTop: 8 },
});
