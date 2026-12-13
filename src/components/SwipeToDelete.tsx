import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useTheme } from '../theme';

const DELETE_AT = -110; // swipe further than this to delete

/**
 * Swipe left to delete.
 * The pan gesture runs on the UI thread and moves the row with a shared value.
 * On release: past the threshold the row slides out and we call onDelete on the JS thread
 * (scheduleOnRN); otherwise it springs back.
 */
export function SwipeToDelete({ children, onDelete }: { children: ReactNode; onDelete: () => void }) {
  const theme = useTheme();
  const translateX = useSharedValue(0);

  const pan = usePanGesture({
    activeOffsetX: [-12, 12], // start only on a clear horizontal swipe…
    failOffsetY: [-10, 10], // …so vertical list scrolling still works
    onUpdate: (e) => {
      translateX.value = Math.min(0, e.translationX);
    },
    onDeactivate: () => {
      if (translateX.value < DELETE_AT) {
        translateX.value = withTiming(-500, { duration: 200 }, () => scheduleOnRN(onDelete));
      } else {
        translateX.value = withSpring(0);
      }
    },
  });

  const rowStyle = useAnimatedStyle(() => ({ transform: [{ translateX: translateX.value }] }));
  const iconStyle = useAnimatedStyle(() => ({ opacity: Math.min(1, -translateX.value / 80) }));

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.behind, { backgroundColor: theme.danger }, iconStyle]}>
        <Ionicons name="trash" size={22} color="#fff" />
      </Animated.View>
      <GestureDetector gesture={pan}>
        <Animated.View style={rowStyle}>{children}</Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: 14, overflow: 'hidden' },
  behind: { ...StyleSheet.absoluteFill, alignItems: 'flex-end', justifyContent: 'center', paddingRight: 24 },
});
