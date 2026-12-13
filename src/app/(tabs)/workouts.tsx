import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SwipeToDelete } from '../../components/SwipeToDelete';
import { fromKey } from '../../lib/dates';
import type { Workout, WorkoutType } from '../../lib/stats';
import { useFitStore } from '../../store/useFitStore';
import { useTheme } from '../../theme';

const ICONS: Record<WorkoutType, keyof typeof Ionicons.glyphMap> = {
  Running: 'walk',
  Walking: 'footsteps',
  Cycling: 'bicycle',
  Strength: 'barbell',
  Yoga: 'body',
  HIIT: 'flash',
};

export default function Workouts() {
  const theme = useTheme();
  const workouts = useFitStore((s) => s.workouts);
  const removeWorkout = useFitStore((s) => s.removeWorkout);

  const renderItem = ({ item }: { item: Workout }) => (
    <SwipeToDelete onDelete={() => removeWorkout(item.id)}>
      <View style={[styles.row, { backgroundColor: theme.card }]}>
        <View style={[styles.icon, { backgroundColor: theme.track }]}>
          <Ionicons name={ICONS[item.type]} size={20} color={theme.workout} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.type, { color: theme.text }]}>{item.type}</Text>
          <Text style={{ color: theme.muted }}>{fromKey(item.date).toDateString()}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={[styles.type, { color: theme.text }]}>{item.minutes} min</Text>
          <Text style={{ color: theme.muted }}>{item.calories} kcal</Text>
        </View>
      </View>
    </SwipeToDelete>
  );

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={workouts}
        keyExtractor={(w) => w.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16, gap: 10, flexGrow: 1 }}
        ListHeaderComponent={
          workouts.length ? (
            <Text style={{ color: theme.muted, marginBottom: 4 }}>Swipe left to delete</Text>
          ) : undefined
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="barbell-outline" size={56} color={theme.muted} />
            <Text style={{ color: theme.muted }}>No workouts yet</Text>
          </View>
        }
      />
      <Link href="/add-workout" asChild>
        <Pressable style={[styles.fab, { backgroundColor: theme.primary }]} accessibilityLabel="Log workout">
          <Ionicons name="add" size={28} color="#fff" />
        </Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  type: { fontSize: 16, fontWeight: '600' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
});
