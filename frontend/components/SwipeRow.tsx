import { useRef } from 'react';
import { Animated, StyleSheet, View, Pressable, Text } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { theme } from '../lib/theme';

/**
 * Swipe-left to reveal a Delete action. Wraps any row content.
 */
export function SwipeRow({
  onDelete,
  children,
}: {
  onDelete: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<Swipeable>(null);

  const renderRight = (
    _progress: Animated.AnimatedInterpolation<number>,
    drag: Animated.AnimatedInterpolation<number>,
  ) => {
    const translate = drag.interpolate({
      inputRange: [-100, 0],
      outputRange: [0, 100],
      extrapolate: 'clamp',
    });
    return (
      <Animated.View
        style={[styles.action, { transform: [{ translateX: translate }] }]}
      >
        <Pressable
          onPress={() => {
            ref.current?.close();
            onDelete();
          }}
          style={styles.btn}
        >
          <Text style={styles.icon}>⌫</Text>
          <Text style={styles.label}>Delete</Text>
        </Pressable>
      </Animated.View>
    );
  };

  return (
    <Swipeable
      ref={ref}
      renderRightActions={renderRight}
      rightThreshold={48}
      overshootRight={false}
    >
      <View style={{ backgroundColor: theme.color.bg }}>{children}</View>
    </Swipeable>
  );
}

const styles = StyleSheet.create({
  action: { width: 100, justifyContent: 'center' },
  btn: {
    flex: 1, backgroundColor: theme.color.danger,
    alignItems: 'center', justifyContent: 'center', gap: 4,
  },
  icon: { color: '#fff', fontSize: 20 },
  label: { color: '#fff', fontWeight: '700', fontSize: 12 },
});
