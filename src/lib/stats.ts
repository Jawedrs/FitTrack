import { addDays, dayKey, fromKey, lastNDays } from './dates';

export type WorkoutType = 'Running' | 'Walking' | 'Cycling' | 'Strength' | 'Yoga' | 'HIIT';

export interface Workout {
  id: string;
  type: WorkoutType;
  minutes: number;
  calories: number;
  date: string; // dayKey
  createdAt: number;
}

/** Rough calories per minute, used to pre-fill the add-workout form. */
export const CALORIES_PER_MIN: Record<WorkoutType, number> = {
  Running: 11,
  Walking: 4,
  Cycling: 8,
  Strength: 6,
  Yoga: 3,
  HIIT: 12,
};

export function minutesOnDay(workouts: Workout[], day: string): number {
  return workouts.filter((w) => w.date === day).reduce((sum, w) => sum + w.minutes, 0);
}

/**
 * Current streak: consecutive days with at least one workout, counting back from today.
 * If today has no workout yet the streak isn't broken, so we start counting from yesterday.
 */
export function currentStreak(workouts: Workout[], today: Date = new Date()): number {
  const active = new Set(workouts.map((w) => w.date));
  let cursor = active.has(dayKey(today)) ? today : addDays(today, -1);
  let streak = 0;
  while (active.has(dayKey(cursor))) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

/** Longest run of consecutive active days ever. */
export function bestStreak(workouts: Workout[]): number {
  const days = [...new Set(workouts.map((w) => w.date))].sort();
  let best = 0;
  let run = 0;
  days.forEach((day, i) => {
    const followsPrevious = i > 0 && dayKey(addDays(fromKey(days[i - 1]), 1)) === day;
    run = followsPrevious ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
}

export interface DayPoint {
  date: Date;
  key: string;
  minutes: number;
  waterMl: number;
}

/** One point per day for the last `days` days: workout minutes and water. Feeds the charts. */
export function dailySeries(
  workouts: Workout[],
  water: Record<string, number>,
  days: number,
  today: Date = new Date(),
): DayPoint[] {
  return lastNDays(days, today).map((date) => {
    const key = dayKey(date);
    return { date, key, minutes: minutesOnDay(workouts, key), waterMl: water[key] ?? 0 };
  });
}

/** Groups a 28-day series into 4 weekly totals, for the monthly view. */
export function weeklyTotals(series: DayPoint[]): { label: string; minutes: number; waterMl: number }[] {
  const weeks: { label: string; minutes: number; waterMl: number }[] = [];
  for (let i = 0; i < series.length; i += 7) {
    const chunk = series.slice(i, i + 7);
    weeks.push({
      label: `W${weeks.length + 1}`,
      minutes: chunk.reduce((s, p) => s + p.minutes, 0),
      waterMl: chunk.reduce((s, p) => s + p.waterMl, 0),
    });
  }
  return weeks;
}

/** 0..1, never above 1, safe when the goal is 0. */
export const progress = (value: number, goal: number) => (goal > 0 ? Math.min(1, value / goal) : 0);
