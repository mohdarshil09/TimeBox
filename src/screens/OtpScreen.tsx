/**
 * OtpScreen - User enters 6-digit OTP to log in
 * Handles: expired, invalid, exceeded attempts, resend
 */

import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

import {
  generateOtp,
  getOtpForEmail,
  getOtpRemainingSeconds,
  getRemainingAttempts,
  hasValidOtp,
  validateOtp,
} from '@/src/services/otpManager';
import { logEvent } from '@/src/services/analytics';

export function OtpScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const c = Colors[colorScheme ?? 'light'];
  const [otp, setOtp] = useState('');
  const [remainingSec, setRemainingSec] = useState(60);
  const [message, setMessage] = useState('');
  const [isExpired, setIsExpired] = useState(false);

  const refreshRemaining = useCallback(() => {
    if (!email) return;
    const sec = getOtpRemainingSeconds(email);
    setRemainingSec(sec);
    if (sec <= 0) setIsExpired(true);
  }, [email]);

  useEffect(() => {
    refreshRemaining();
    const interval = setInterval(refreshRemaining, 1000);
    return () => clearInterval(interval);
  }, [refreshRemaining]);

  const handleVerify = () => {
    if (!email) return;
    setMessage('');

    const result = validateOtp(email, otp);

    if (result.status === 'success') {
      logEvent({ type: 'otp_validation_success', email });
      router.replace({ pathname: '/session', params: { email } });
      return;
    }

    if (result.status === 'expired') {
      logEvent({ type: 'otp_validation_failure', email, reason: 'expired' });
      setMessage('OTP expired. Please request a new one.');
      setIsExpired(true);
      return;
    }

    if (result.status === 'exceeded') {
      logEvent({ type: 'otp_validation_failure', email, reason: 'exceeded' });
      setMessage('Too many attempts. Please request a new OTP.');
      return;
    }

    if (result.status === 'invalid') {
      logEvent({ type: 'otp_validation_failure', email, reason: 'invalid' });
      const left = getRemainingAttempts(email);
      setMessage(`Wrong OTP. ${left} attempt(s) left.`);
    }
  };

  const handleResend = () => {
    if (!email) return;
    setMessage('');
    setOtp('');
    setIsExpired(false);
    generateOtp(email);
    logEvent({ type: 'otp_generated', email });
    setRemainingSec(60);
  };

  if (!email) {
    router.replace('/');
    return null;
  }

  const canResend = isExpired || !hasValidOtp(email);
  const devOtp = __DEV__ ? getOtpForEmail(email) : null;

  return (
    <View style={[styles.wrapper, { backgroundColor: c.background }]}>
      {devOtp ? (
        <View style={[styles.otpPopup, { top: insets.top + 12, backgroundColor: c.primary }]}>
          <Text style={styles.otpPopupLabel}>Dev only - Your OTP</Text>
          <Text style={styles.otpPopupCode}>{devOtp}</Text>
        </View>
      ) : null}

      <View style={[styles.container, devOtp && { paddingTop: 100 }, { backgroundColor: c.background }]}>
        <Text style={[styles.title, { color: c.text }]}>Enter OTP</Text>
      <Text style={[styles.subtitle, { color: c.textMuted }]}>Sent to {email}</Text>

      <TextInput
        style={[styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.surface }]}
        placeholder="000000"
        placeholderTextColor={c.textMuted}
        value={otp}
        onChangeText={setOtp}
        keyboardType="number-pad"
        maxLength={6}
      />

      <Text style={[styles.timer, { color: c.textMuted }]}>
        {remainingSec > 0 ? `${remainingSec}s remaining` : 'Expired'}
      </Text>

      {message ? <Text style={[styles.error, { color: c.error }]}>{message}</Text> : null}

      <TouchableOpacity
        style={[
          styles.button,
          { backgroundColor: c.primary },
          (otp.length !== 6 || isExpired) && styles.buttonDisabled,
        ]}
        onPress={handleVerify}
        disabled={otp.length !== 6 || isExpired}>
        <Text style={styles.buttonText}>Verify</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.resend, !canResend && styles.resendDisabled]}
        onPress={handleResend}
        disabled={!canResend}>
        <Text style={[styles.resendText, { color: c.primary }]}>Resend OTP</Text>
      </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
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
  otpPopup: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 10,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  otpPopupLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 4,
  },
  otpPopupCode: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 6,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 24,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 24,
    letterSpacing: 8,
    marginBottom: 8,
  },
  timer: {
    fontSize: 14,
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
    marginBottom: 16,
  },
  buttonDisabled: {
    backgroundColor: '#94a3b8',
    opacity: 0.7,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  resend: {
    alignItems: 'center',
    padding: 12,
  },
  resendDisabled: {
    opacity: 0.5,
  },
  resendText: {
    fontSize: 14,
    fontWeight: '500',
  },
});