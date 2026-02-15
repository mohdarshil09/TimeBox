/**
 * LoginScreen - User enters email and taps "Send OTP"
 * Simple UI, no logic in JSX
 */

import { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { generateOtp } from '@/src/services/otpManager';
import { logEvent } from '@/src/services/analytics';

export function LoginScreen() {
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme ?? 'light'];
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleSendOtp = () => {
    setError('');
    const trimmed = email.trim();
    if (!trimmed) {
      setError('Please enter your email');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email');
      return;
    }

    generateOtp(trimmed);
    logEvent({ type: 'otp_generated', email: trimmed });

    router.push({
      pathname: '/otp',
      params: { email: trimmed },
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <TextInput
        style={[styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.surface }]}
        placeholder="Enter your email"
        placeholderTextColor={c.textMuted}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      {error ? <Text style={[styles.error, { color: c.error }]}>{error}</Text> : null}
      <TouchableOpacity style={[styles.button, { backgroundColor: c.primary }]} onPress={handleSendOtp}>
        <Text style={styles.buttonText}>Send OTP</Text>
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
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    marginBottom: 16,
  },
  error: {
    fontSize: 14,
    marginBottom: 16,
  },
  button: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
