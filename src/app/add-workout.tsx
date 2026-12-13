import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { CALORIES_PER_MIN, type WorkoutType } from '../lib/stats';
import { useFitStore } from '../store/useFitStore';
import { useTheme } from '../theme';

const TYPES = Object.keys(CALORIES_PER_MIN) as WorkoutType[];

export default function AddWorkout() {
  const theme = useTheme();
  const addWorkout = useFitStore((s) => s.addWorkout);
  const [type, setType] = useState<WorkoutType>('Running');
  const [minutes, setMinutes] = useState('30');
  const mins = Number(minutes);
  const valid = Number.isFinite(mins) && mins > 0 && mins <= 600;

  const save = () => {
    if (!valid) return;
    addWorkout({ type, minutes: mins });
    router.back();
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 20 }}>
      <Text style={[styles.label, { color: theme.text }]}>Type</Text>
      <View style={styles.chips}>
        {TYPES.map((t) => (
          <Pressable
            key={t}
            onPress={() => setType(t)}
            style={[
              styles.chip,
              { borderColor: theme.border },
              type === t && { backgroundColor: theme.primary, borderColor: theme.primary },
            ]}
            accessibilityState={{ selected: type === t }}
          >
            <Text style={{ color: type === t ? '#fff' : theme.text, fontWeight: '600' }}>{t}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={[styles.label, { color: theme.text }]}>Duration (minutes)</Text>
      <TextInput
        value={minutes}
        onChangeText={(t) => setMinutes(t.replace(/[^0-9]/g, ''))}
        keyboardType="number-pad"
        style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.card }]}
        accessibilityLabel="Minutes"
      />
      <Text style={{ color: theme.muted }}>≈ {valid ? Math.round(mins * CALORIES_PER_MIN[type]) : 0} kcal</Text>
      <Pressable
        style={[styles.btn, { backgroundColor: theme.primary }, !valid && { opacity: 0.5 }]}
        onPress={save}
        disabled={!valid}
        accessibilityRole="button"
      >
        <Text style={styles.btnText}>Save workout</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 16, fontWeight: '700' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, borderWidth: 1 },
  input: { height: 50, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, fontSize: 18 },
  btn: { height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
