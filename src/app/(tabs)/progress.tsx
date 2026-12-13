import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BarChart } from '../../components/BarChart';
import { Card } from '../../components/Card';
import { useWeekSteps } from '../../hooks/useSteps';
import { weekdayLabel } from '../../lib/dates';
import { bestStreak, currentStreak, dailySeries, weeklyTotals } from '../../lib/stats';
import { useFitStore } from '../../store/useFitStore';
import { useTheme } from '../../theme';

type Range = 'week' | 'month';

export default function Progress() {
  const theme = useTheme();
  const [range, setRange] = useState<Range>('week');
  const workouts = useFitStore((s) => s.workouts);
  const water = useFitStore((s) => s.water);
  const goals = useFitStore((s) => s.goals);
  const { data: steps } = useWeekSteps();

  // Derived data is memoised so charts don't recompute on unrelated re-renders.
  const { minutesBars, waterBars } = useMemo(() => {
    if (range === 'week') {
      const series = dailySeries(workouts, water, 7);
      return {
        minutesBars: series.map((p) => ({ label: weekdayLabel(p.date), value: p.minutes })),
        waterBars: series.map((p) => ({ label: weekdayLabel(p.date), value: p.waterMl })),
      };
    }
    const weeks = weeklyTotals(dailySeries(workouts, water, 28));
    return {
      minutesBars: weeks.map((w) => ({ label: w.label, value: w.minutes })),
      waterBars: weeks.map((w) => ({ label: w.label, value: w.waterMl })),
    };
  }, [range, workouts, water]);

  const totalMinutes = minutesBars.reduce((s, b) => s + b.value, 0);
  const goalFactor = range === 'week' ? 1 : 7;

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
      <View style={[styles.segment, { backgroundColor: theme.track }]}>
        {(['week', 'month'] as Range[]).map((r) => (
          <Pressable
            key={r}
            onPress={() => setRange(r)}
            style={[styles.segBtn, range === r && { backgroundColor: theme.card }]}
            accessibilityState={{ selected: range === r }}
          >
            <Text style={{ color: range === r ? theme.text : theme.muted, fontWeight: '600' }}>
              {r === 'week' ? 'This week' : 'Last 4 weeks'}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.stats}>
        {[
          ['Active min', totalMinutes],
          ['Streak', currentStreak(workouts)],
          ['Best streak', bestStreak(workouts)],
        ].map(([label, value]) => (
          <Card key={label} style={styles.stat}>
            <Text style={[styles.statNum, { color: theme.text }]}>{value}</Text>
            <Text style={{ color: theme.muted, fontSize: 12 }}>{label}</Text>
          </Card>
        ))}
      </View>

      <Card title="Workout minutes">
        <BarChart data={minutesBars} color={theme.workout} goal={goals.workoutMinutes * goalFactor} unit="minutes" />
      </Card>
      <Card title="Water (ml)">
        <BarChart data={waterBars} color={theme.water} goal={goals.waterMl * goalFactor} unit="ml" />
      </Card>
      {range === 'week' && steps ? (
        <Card title="Steps">
          <BarChart
            data={Object.entries(steps).map(([k, v]) => ({ label: k.slice(8), value: v }))}
            color={theme.steps}
            goal={goals.steps}
            unit="steps"
          />
        </Card>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  segment: { flexDirection: 'row', borderRadius: 12, padding: 4 },
  segBtn: { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center' },
  stats: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, alignItems: 'center', gap: 2, padding: 12 },
  statNum: { fontSize: 22, fontWeight: '800' },
});
