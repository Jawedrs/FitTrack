import { dayKey } from '../src/lib/dates';
import { useFitStore } from '../src/store/useFitStore';

beforeEach(() => useFitStore.getState().reset());

describe('useFitStore', () => {
  it('adds a workout with estimated calories', () => {
    useFitStore.getState().addWorkout({ type: 'Running', minutes: 30 });
    const [w] = useFitStore.getState().workouts;
    expect(w).toMatchObject({ type: 'Running', minutes: 30, calories: 330, date: dayKey() });
  });

  it('removes a workout by id', () => {
    const { addWorkout } = useFitStore.getState();
    addWorkout({ type: 'Yoga', minutes: 20 });
    addWorkout({ type: 'HIIT', minutes: 15 });
    const id = useFitStore.getState().workouts[0].id;
    useFitStore.getState().removeWorkout(id);
    expect(useFitStore.getState().workouts.map((w) => w.type)).toEqual(['Yoga']);
  });

  it('adds water per day and never goes below zero', () => {
    const { addWater } = useFitStore.getState();
    addWater(500, '2026-12-13');
    addWater(250, '2026-12-13');
    addWater(-1000, '2026-12-12');
    expect(useFitStore.getState().water).toEqual({ '2026-12-13': 750, '2026-12-12': 0 });
  });

  it('updates only the goals that are passed', () => {
    useFitStore.getState().setGoals({ steps: 10000 });
    expect(useFitStore.getState().goals).toEqual({ steps: 10000, waterMl: 2500, workoutMinutes: 30 });
  });
});
