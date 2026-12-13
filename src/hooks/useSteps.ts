import { useQuery } from '@tanstack/react-query';
import { Pedometer } from 'expo-sensors';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { lastNDays, startOfDay, addDays, dayKey } from '../lib/dates';

/**
 * Step data comes from the phone's motion sensor, which is async and can fail,
 * so it goes through React Query: caching, loading/error state, and refetch when the app comes back.
 *
 * iOS can read step history (getStepCountAsync). Android can't, so there we count live
 * steps while the app is open (watchStepCount).
 */
async function fetchWeekSteps(): Promise<Record<string, number> | null> {
  if (!(await Pedometer.isAvailableAsync())) return null;
  const { granted } = await Pedometer.requestPermissionsAsync();
  if (!granted || Platform.OS !== 'ios') return null;
  const entries = await Promise.all(
    lastNDays(7).map(async (day) => {
      const start = startOfDay(day);
      const end = day.toDateString() === new Date().toDateString() ? new Date() : addDays(start, 1);
      const { steps } = await Pedometer.getStepCountAsync(start, end);
      return [dayKey(day), steps] as const;
    }),
  );
  return Object.fromEntries(entries);
}

export function useWeekSteps() {
  return useQuery({
    queryKey: ['steps', 'week', dayKey()],
    queryFn: fetchWeekSteps,
    staleTime: 60_000, // treat as fresh for a minute
    refetchInterval: 60_000,
  });
}

/** Today's steps: history (iOS) plus anything counted live since the screen opened. */
export function useTodaySteps() {
  const { data, isLoading } = useWeekSteps();
  const [live, setLive] = useState(0);

  useEffect(() => {
    if (Platform.OS === 'ios') return; // iOS history already includes live steps on refetch
    let sub: { remove: () => void } | undefined;
    Pedometer.isAvailableAsync().then(async (ok) => {
      if (ok && (await Pedometer.requestPermissionsAsync()).granted) {
        sub = Pedometer.watchStepCount((r) => setLive(r.steps));
      }
    });
    return () => sub?.remove();
  }, []);

  const history = data?.[dayKey()] ?? 0;
  return { steps: history + live, isLoading, hasHistory: !!data };
}
