import { fireEvent, render, screen } from '@testing-library/react-native';
import { WaterCard } from '../src/components/WaterCard';
import { useFitStore } from '../src/store/useFitStore';

beforeEach(() => useFitStore.getState().reset());

describe('<WaterCard />', () => {
  it('shows today’s total against the goal', async () => {
    await render(<WaterCard />);
    expect(screen.getByTestId('water-total')).toHaveTextContent('0 / 2500 ml');
  });

  it('adds water when a quick-add button is pressed', async () => {
    await render(<WaterCard />);
    await fireEvent.press(screen.getByLabelText('Add 250 ml'));
    await fireEvent.press(screen.getByLabelText('Add 500 ml'));
    expect(screen.getByTestId('water-total')).toHaveTextContent('750 / 2500 ml');
  });

  it('removes water but not below zero', async () => {
    useFitStore.getState().addWater(250);
    await render(<WaterCard />);
    await fireEvent.press(screen.getByLabelText('Remove 250 ml'));
    expect(screen.getByTestId('water-total')).toHaveTextContent('0 / 2500 ml');
  });
});
