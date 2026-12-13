import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card } from '../../components/Card';
import { ProgressRing } from '../../components/ProgressRing';
import { WaterCard } from '../../components/WaterCard';
import { useTodaySteps } from '../../hooks/useSteps';
import { dayKey } from '../../lib/dates';
import { currentStreak, minutesOnDay, progress } from '../../lib/stats';
import { useFitStore } from '../../store/useFitStore';
import { useTheme } from '../../theme';

export default function Today() {
  const theme = useTheme();
  const goals = useFitStore((s) => s.goals);
  const workouts = useFitStore((s) => s.workouts);
  const { steps } = useTodaySteps();
  const minutes = minutesOnDay(workouts, dayKey());
  const streak = currentStreak(workouts);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Card>
        <View style={styles.rings}>
          <View style={styles.ringCol}>
            <ProgressRing progress={progress(steps, goals.steps)} color={theme.steps} trackColor={theme.track}>
              <Text style={[styles.big, { color: theme.text }]}>{steps.toLocaleString()}</Text>
              <Text style={[styles.small, { color: theme.muted }]}>/ {goals.steps.toLocaleString()}</Text>
            </ProgressRing>
            <Text style={[styles.ringLabel, { color: theme.steps }]}>Steps</Text>
          </View>
          <View style={styles.ringCol}>
            <ProgressRing
              progress={progress(minutes, goals.workoutMinutes)}
              color={theme.workout}
              trackColor={theme.track}
            >
              <Text style={[styles.big, { color: theme.text }]}>{minutes}</Text>
              <Text style={[styles.small, { color: theme.muted }]}>/ {goals.workoutMinutes} min</Text>
            </ProgressRing>
            <Text style={[styles.ringLabel, { color: theme.workout }]}>Workout</Text>
          </View>
        </View>
      </Card>

      <Card style={styles.streak}>
        <Text style={styles.flame}>🔥</Text>
        <View style={{ flex: 1 }}>
          <Text style={[styles.streakNum, { color: theme.text }]}>
            {streak} day{streak === 1 ? '' : 's'}
          </Text>
          <Text style={{ color: theme.muted }}>
            {streak ? 'Workout streak. Keep it going!' : 'Log a workout to start a streak.'}
          </Text>
        </View>
      </Card>

      <WaterCard />

      <Link href="/add-workout" asChild>
        <Pressable style={[styles.cta, { backgroundColor: theme.primary }]}>
          <Text style={styles.ctaText}>+ Log a workout</Text>
        </Pressable>
      </Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 16 },
  rings: { flexDirection: 'row', justifyContent: 'space-around' },
  ringCol: { alignItems: 'center', gap: 8 },
  big: { fontSize: 22, fontWeight: '800' },
  small: { fontSize: 12 },
  ringLabel: { fontWeight: '700' },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flame: { fontSize: 34 },
  streakNum: { fontSize: 20, fontWeight: '800' },
  cta: { height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  ctaText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
