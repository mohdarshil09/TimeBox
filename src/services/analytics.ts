/**
 * Analytics Service - Uses AsyncStorage to log auth events
 * (Assignment: external SDK - AsyncStorage with docs reading)
 * Docs: https://react-native-async-storage.github.io/async-storage/
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const EVENTS_KEY = '@timebox_events';

export type LogEvent =
  | { type: 'otp_generated'; email: string }
  | { type: 'otp_validation_success'; email: string }
  | { type: 'otp_validation_failure'; email: string; reason: string }
  | { type: 'logout'; email: string };

/**
 * Log an event and persist to AsyncStorage
 */
export async function logEvent(event: LogEvent): Promise<void> {
  const entry = { ...event, timestamp: new Date().toISOString() };
  try {
    const existing = await AsyncStorage.getItem(EVENTS_KEY);
    const events: object[] = existing ? JSON.parse(existing) : [];
    events.push(entry);
    await AsyncStorage.setItem(EVENTS_KEY, JSON.stringify(events));
  } catch (e) {
    console.warn('Analytics log failed:', e);
  }
}
