import { Pressable, StyleSheet, Text, View } from 'react-native';
import { dayKey } from '../lib/dates';
import { progress } from '../lib/stats';
import { useFitStore } from '../store/useFitStore';
import { useTheme } from '../theme';
import { Card } from './Card';

const AMOUNTS = [250, 500];

/** Today's water with quick-add buttons. Reads and writes the Zustand store directly. */
export function WaterCard() {
  const theme = useTheme();
  const today = dayKey();
  const ml = useFitStore((s) => s.water[today] ?? 0);
  const goal = useFitStore((s) => s.goals.waterMl);
  const addWater = useFitStore((s) => s.addWater);
  const pct = Math.round(progress(ml, goal) * 100);

  return (
    <Card title="Water">
      <Text style={[styles.value, { color: theme.text }]} testID="water-total">
        {ml} / {goal} ml
      </Text>
      <View style={[styles.track, { backgroundColor: theme.track }]}>
        <View style={[styles.fill, { width: `${pct}%`, backgroundColor: theme.water }]} />
      </View>
      <View style={styles.row}>
        <Pressable
          style={[styles.btn, { borderColor: theme.border }]}
          onPress={() => addWater(-250)}
          disabled={ml === 0}
          accessibilityLabel="Remove 250 ml"
        >
          <Text style={{ color: theme.muted, fontWeight: '600' }}>−250</Text>
        </Pressable>
        {AMOUNTS.map((a) => (
          <Pressable
            key={a}
            style={[styles.btn, { backgroundColor: theme.water, borderColor: theme.water }]}
            onPress={() => addWater(a)}
            accessibilityLabel={`Add ${a} ml`}
          >
            <Text style={styles.btnText}>+{a} ml</Text>
          </Pressable>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  value: { fontSize: 22, fontWeight: '700' },
  track: { height: 10, borderRadius: 5, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 5 },
  row: { flexDirection: 'row', gap: 10 },
  btn: { flex: 1, height: 42, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#fff', fontWeight: '700' },
});
