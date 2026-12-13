import { useColorScheme } from 'react-native';
import { useFitStore } from './store/useFitStore';

const light = {
  dark: false,
  background: '#F8FAFC',
  card: '#FFFFFF',
  text: '#0F172A',
  muted: '#64748B',
  border: '#E2E8F0',
  track: '#E2E8F0',
  primary: '#10B981',
  steps: '#10B981',
  water: '#3B82F6',
  workout: '#F97316',
  danger: '#EF4444',
};

const dark: typeof light = {
  dark: true,
  background: '#0B1120',
  card: '#151E31',
  text: '#F1F5F9',
  muted: '#94A3B8',
  border: '#1E293B',
  track: '#1E293B',
  primary: '#34D399',
  steps: '#34D399',
  water: '#60A5FA',
  workout: '#FB923C',
  danger: '#F87171',
};

export type Theme = typeof light;

/** Dark mode: follow the phone's setting unless the user picked light or dark in Settings. */
export function useTheme(): Theme {
  const system = useColorScheme();
  const pref = useFitStore((s) => s.theme);
  const mode = pref === 'system' ? (system ?? 'light') : pref;
  return mode === 'dark' ? dark : light;
}
