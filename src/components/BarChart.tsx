import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';
import { useTheme } from '../theme';

export interface Bar {
  label: string;
  value: number;
}

const CHART_HEIGHT = 140;

function AnimatedBar({ ratio, color, index }: { ratio: number; color: string; index: number }) {
  const height = useSharedValue(0);
  useEffect(() => {
    // Stagger the bars slightly so they grow left to right.
    height.value = withDelay(index * 40, withSpring(ratio * CHART_HEIGHT, { damping: 14 }));
  }, [ratio, index, height]);
  const style = useAnimatedStyle(() => ({ height: Math.max(height.value, 2) }));
  return <Animated.View style={[styles.bar, { backgroundColor: color }, style]} />;
}

/** Simple animated bar chart built from Views. Values are scaled to the largest bar or the goal line. */
export function BarChart({ data, color, goal, unit }: { data: Bar[]; color: string; goal?: number; unit: string }) {
  const theme = useTheme();
  const max = Math.max(goal ?? 0, ...data.map((d) => d.value), 1);
  return (
    <View accessibilityLabel={`Chart: ${data.map((d) => `${d.label} ${d.value} ${unit}`).join(', ')}`}>
      <View style={[styles.plot, { height: CHART_HEIGHT }]}>
        {goal ? (
          <View style={[styles.goal, { bottom: (goal / max) * CHART_HEIGHT, borderColor: theme.muted }]}>
            <Text style={[styles.goalText, { color: theme.muted }]}>goal</Text>
          </View>
        ) : null}
        {data.map((d, i) => (
          <View key={`${d.label}-${i}`} style={styles.col}>
            <AnimatedBar ratio={d.value / max} color={color} index={i} />
          </View>
        ))}
      </View>
      <View style={styles.labels}>
        {data.map((d, i) => (
          <Text key={`${d.label}-${i}`} style={[styles.label, { color: theme.muted }]}>
            {d.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  plot: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  col: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' },
  bar: { width: '70%', borderRadius: 6 },
  goal: { position: 'absolute', left: 0, right: 0, borderTopWidth: 1, borderStyle: 'dashed' },
  goalText: { position: 'absolute', right: 0, top: -14, fontSize: 10 },
  labels: { flexDirection: 'row', gap: 8, marginTop: 6 },
  label: { flex: 1, textAlign: 'center', fontSize: 11 },
});
