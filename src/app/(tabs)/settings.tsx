import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Card } from '../../components/Card';
import { useFitStore, type Goals, type ThemePreference } from '../../store/useFitStore';
import { useTheme } from '../../theme';

const GOAL_FIELDS: { key: keyof Goals; label: string }[] = [
  { key: 'steps', label: 'Daily steps' },
  { key: 'waterMl', label: 'Daily water (ml)' },
  { key: 'workoutMinutes', label: 'Daily workout (min)' },
];

export default function Settings() {
  const theme = useTheme();
  const { goals, setGoals, theme: pref, setTheme, reset } = useFitStore();
  const [draft, setDraft] = useState(() => Object.fromEntries(GOAL_FIELDS.map((f) => [f.key, String(goals[f.key])])));

  const save = () => {
    const parsed = Object.fromEntries(GOAL_FIELDS.map((f) => [f.key, Number(draft[f.key])]));
    if (Object.values(parsed).some((v) => !Number.isFinite(v) || v <= 0)) {
      return Alert.alert('Goals must be positive numbers');
    }
    setGoals(parsed as unknown as Goals);
    Alert.alert('Saved');
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
      <Card title="Daily goals">
        {GOAL_FIELDS.map((f) => (
          <View key={f.key} style={styles.field}>
            <Text style={{ color: theme.text, flex: 1 }}>{f.label}</Text>
            <TextInput
              value={draft[f.key]}
              onChangeText={(t) => setDraft((d) => ({ ...d, [f.key]: t.replace(/[^0-9]/g, '') }))}
              keyboardType="number-pad"
              style={[styles.input, { color: theme.text, borderColor: theme.border }]}
              accessibilityLabel={f.label}
            />
          </View>
        ))}
        <Pressable style={[styles.btn, { backgroundColor: theme.primary }]} onPress={save}>
          <Text style={styles.btnText}>Save goals</Text>
        </Pressable>
      </Card>

      <Card title="Appearance">
        <View style={[styles.segment, { backgroundColor: theme.track }]}>
          {(['system', 'light', 'dark'] as ThemePreference[]).map((t) => (
            <Pressable
              key={t}
              onPress={() => setTheme(t)}
              style={[styles.segBtn, pref === t && { backgroundColor: theme.card }]}
            >
              <Text
                style={{ color: pref === t ? theme.text : theme.muted, fontWeight: '600', textTransform: 'capitalize' }}
              >
                {t}
              </Text>
            </Pressable>
          ))}
        </View>
      </Card>

      <Pressable
        onPress={() =>
          Alert.alert('Delete all data?', 'Workouts, water and goals will be erased.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: reset },
          ])
        }
      >
        <Text style={{ color: theme.danger, textAlign: 'center', fontWeight: '600' }}>Reset all data</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  field: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  input: {
    width: 100,
    height: 40,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    textAlign: 'right',
    fontSize: 16,
  },
  btn: { height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  segment: { flexDirection: 'row', borderRadius: 12, padding: 4 },
  segBtn: { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center' },
});
