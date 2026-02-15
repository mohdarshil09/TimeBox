/**
 * SessionScreen - Shows session start time, live duration, Logout
 */

import { useRef } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useSessionTimer } from '@/src/hooks/useSessionTimer';
import { logEvent } from '@/src/services/analytics';

export function SessionScreen() {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme ?? 'light'];
  const { email } = useLocalSearchParams<{ email: string }>();
  const startTimeRef = useRef(Date.now());
  const startTime = startTimeRef.current;
  const { formatted } = useSessionTimer(startTime);

  const handleLogout = () => {
    if (email) logEvent({ type: 'logout', email });
    router.replace('/');
  };

  if (!email) {
    router.replace('/');
    return null;
  }

  const startDate = new Date(startTime);

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <Text style={[styles.title, { color: c.text }]}>Session</Text>
      <Text style={[styles.subtitle, { color: c.textMuted }]}>Logged in as {email}</Text>

      <View style={[styles.card, { backgroundColor: c.cardBg }]}>
        <Text style={[styles.label, { color: c.textMuted }]}>Session started</Text>
        <Text style={[styles.value, { color: c.text }]}>
          {startDate.toLocaleTimeString()}
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: c.cardBg }]}>
        <Text style={[styles.label, { color: c.textMuted }]}>Duration</Text>
        <Text style={[styles.duration, { color: c.primary }]}>{formatted}</Text>
      </View>

      <TouchableOpacity style={[styles.logout, { backgroundColor: c.error }]} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 24,
  },
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
  },
  duration: {
    fontSize: 32,
    fontWeight: '700',
  },
  logout: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  logoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
