import { addDays, dayKey } from '../src/lib/dates';
import { bestStreak, currentStreak, dailySeries, progress, weeklyTotals, type Workout } from '../src/lib/stats';

const today = new Date(2026, 11, 13); // 13 Dec 2026
const workoutOn = (offset: number, minutes = 30): Workout => ({
  id: `w${offset}-${minutes}`,
  type: 'Running',
  minutes,
  calories: minutes * 11,
  date: dayKey(addDays(today, offset)),
  createdAt: 0,
});

describe('currentStreak', () => {
  it('is 0 with no workouts', () => {
    expect(currentStreak([], today)).toBe(0);
  });

  it('counts consecutive days ending today', () => {
    expect(currentStreak([workoutOn(0), workoutOn(-1), workoutOn(-2)], today)).toBe(3);
  });

  it('is not broken just because today has no workout yet', () => {
    expect(currentStreak([workoutOn(-1), workoutOn(-2)], today)).toBe(2);
  });

  it('stops at a gap', () => {
    expect(currentStreak([workoutOn(0), workoutOn(-2), workoutOn(-3)], today)).toBe(1);
  });

  it('counts several workouts on one day once', () => {
    expect(currentStreak([workoutOn(0, 10), workoutOn(0, 20)], today)).toBe(1);
  });
});

describe('bestStreak', () => {
  it('finds the longest run, across month boundaries', () => {
    const w = [workoutOn(-20), workoutOn(-14), workoutOn(-13), workoutOn(-12), workoutOn(-11), workoutOn(0)];
    expect(bestStreak(w)).toBe(4);
  });
});

describe('dailySeries and weeklyTotals', () => {
  it('sums minutes and water per day, oldest first', () => {
    const water = { [dayKey(today)]: 1500 };
    const series = dailySeries([workoutOn(0, 20), workoutOn(0, 10), workoutOn(-6, 45)], water, 7, today);
    expect(series).toHaveLength(7);
    expect(series[0].minutes).toBe(45);
    expect(series[6]).toMatchObject({ minutes: 30, waterMl: 1500 });
  });

  it('groups 28 days into 4 weeks', () => {
    const series = dailySeries([workoutOn(0, 30), workoutOn(-27, 15)], {}, 28, today);
    const weeks = weeklyTotals(series);
    expect(weeks.map((w) => w.minutes)).toEqual([15, 0, 0, 30]);
  });
});

describe('progress', () => {
  it('caps at 1 and handles a zero goal', () => {
    expect(progress(50, 100)).toBe(0.5);
    expect(progress(500, 100)).toBe(1);
    expect(progress(10, 0)).toBe(0);
  });
});
