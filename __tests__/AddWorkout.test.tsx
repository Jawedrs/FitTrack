import { fireEvent, render, screen } from '@testing-library/react-native';
import AddWorkout from '../src/app/add-workout';
import { useFitStore } from '../src/store/useFitStore';

jest.mock('expo-router', () => ({ router: { back: jest.fn() } }));

beforeEach(() => useFitStore.getState().reset());

describe('<AddWorkout />', () => {
  it('saves the chosen type and duration', async () => {
    await render(<AddWorkout />);
    await fireEvent.press(screen.getByText('Cycling'));
    await fireEvent.changeText(screen.getByLabelText('Minutes'), '45');
    expect(screen.getByText('≈ 360 kcal')).toBeTruthy();
    await fireEvent.press(screen.getByText('Save workout'));
    expect(useFitStore.getState().workouts[0]).toMatchObject({ type: 'Cycling', minutes: 45 });
  });

  it('does not save an empty duration', async () => {
    await render(<AddWorkout />);
    await fireEvent.changeText(screen.getByLabelText('Minutes'), '');
    await fireEvent.press(screen.getByText('Save workout'));
    expect(useFitStore.getState().workouts).toHaveLength(0);
  });
});
