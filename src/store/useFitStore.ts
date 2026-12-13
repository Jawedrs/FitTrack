import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { dayKey } from '../lib/dates';
import { CALORIES_PER_MIN, type Workout, type WorkoutType } from '../lib/stats';

export type ThemePreference = 'system' | 'light' | 'dark';

export interface Goals {
  steps: number;
  waterMl: number;
  workoutMinutes: number;
}

interface FitState {
  workouts: Workout[];
  water: Record<string, number>; // dayKey -> ml
  goals: Goals;
  theme: ThemePreference;

  addWorkout: (input: { type: WorkoutType; minutes: number; calories?: number; date?: string }) => void;
  removeWorkout: (id: string) => void;
  addWater: (ml: number, date?: string) => void;
  setGoals: (goals: Partial<Goals>) => void;
  setTheme: (theme: ThemePreference) => void;
  reset: () => void;
}

const initial = {
  workouts: [] as Workout[],
  water: {} as Record<string, number>,
  goals: { steps: 8000, waterMl: 2500, workoutMinutes: 30 },
  theme: 'system' as ThemePreference,
};

let counter = 0;
const newId = () => `${Date.now().toString(36)}-${(counter++).toString(36)}`;

/**
 * All app data lives in one Zustand store, saved to AsyncStorage by the persist middleware.
 * Offline-first: there is no server, so the app works the same with or without a connection.
 * Components subscribe to slices, e.g. useFitStore((s) => s.goals), and only re-render when that slice changes.
 */
export const useFitStore = create<FitState>()(
  persist(
    (set) => ({
      ...initial,

      addWorkout: ({ type, minutes, calories, date }) =>
        set((s) => ({
          workouts: [
            {
              id: newId(),
              type,
              minutes,
              calories: calories ?? Math.round(minutes * CALORIES_PER_MIN[type]),
              date: date ?? dayKey(),
              createdAt: Date.now(),
            },
            ...s.workouts,
          ],
        })),

      removeWorkout: (id) => set((s) => ({ workouts: s.workouts.filter((w) => w.id !== id) })),

      addWater: (ml, date = dayKey()) =>
        set((s) => ({ water: { ...s.water, [date]: Math.max(0, (s.water[date] ?? 0) + ml) } })),

      setGoals: (goals) => set((s) => ({ goals: { ...s.goals, ...goals } })),

      setTheme: (theme) => set({ theme }),

      reset: () => set(initial),
    }),
    {
      name: 'fittrack-store',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      // Only data is saved; functions are recreated on start.
      partialize: ({ workouts, water, goals, theme }) => ({ workouts, water, goals, theme }),
    },
  ),
);
