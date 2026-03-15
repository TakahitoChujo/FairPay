import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { extractInitials, getContrastTextColor } from '../../utils/initialIcon';
import { rp } from '../../utils/responsive';

interface Props {
  name: string;
  color: string;
  size?: number;
}

export default function InitialIcon({ name, color, size = rp(40) }: Props) {
  const initials = extractInitials(name);
  const textColor = getContrastTextColor(color);
  const fontSize = size * 0.38;

  return (
    <View style={[styles.container, { width: size, height: size, borderRadius: size / 2, backgroundColor: color }]}>
      <Text style={[styles.text, { fontSize, color: textColor }]}>{initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center' },
  text: { fontWeight: '700' },
});
