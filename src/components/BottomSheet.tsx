import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  Animated,
  Easing,
  PanResponder,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { Modal, Portal, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  visible: boolean;
  onDismiss: () => void;
  children: ReactNode;
};

const DRAG_TO_CLOSE = 100; // px dragged down before letting go closes the sheet

// A panel that slides up from the bottom (up to 85% of the screen) with scrolling
// content. Closes when tapping outside or dragging the handle down.
export function BottomSheet({ visible, onDismiss, children }: Props) {
  const { colors } = useTheme();
  const { height } = useWindowDimensions();
  const { bottom } = useSafeAreaInsets();
  const [offset] = useState(() => new Animated.Value(height));

  useEffect(() => {
    if (!visible) return;
    offset.setValue(height);
    Animated.timing(offset, {
      toValue: 0,
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [visible, offset, height]);

  // Dragging only moves the animated offset (no re-render), so rebuilding this when
  // its inputs change cannot interrupt a drag.
  const drag = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => g.dy > 4,
        onPanResponderMove: (_, g) => offset.setValue(Math.max(g.dy, 0)),
        onPanResponderRelease: (_, g) => {
          if (g.dy > DRAG_TO_CLOSE || g.vy > 1) {
            Animated.timing(offset, {
              toValue: height,
              duration: 180,
              useNativeDriver: true,
            }).start(() => onDismiss());
          } else {
            Animated.spring(offset, { toValue: 0, useNativeDriver: true }).start();
          }
        },
      }),
    [offset, height, onDismiss],
  );

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onDismiss}
        // The sheet sits on the bottom edge; Paper's own bottom spacing is added inside.
        style={styles.edges}
        contentContainerStyle={styles.frame}
      >
        <Animated.View
          style={[
            styles.sheet,
            {
              maxHeight: height * 0.85,
              backgroundColor: colors.background,
              paddingBottom: bottom + 16,
              transform: [{ translateY: offset }],
            },
          ]}
        >
          <View
            {...drag.panHandlers}
            style={styles.handleArea}
            accessibilityRole="adjustable"
            accessibilityLabel="Drag down to close"
          >
            <View style={[styles.handle, { backgroundColor: colors.outlineVariant }]} />
          </View>
          <ScrollView contentContainerStyle={styles.content}>{children}</ScrollView>
        </Animated.View>
      </Modal>
    </Portal>
  );
}

const styles = StyleSheet.create({
  edges: { marginBottom: 0, justifyContent: 'flex-end' },
  frame: { justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, overflow: 'hidden' },
  handleArea: { alignItems: 'center', paddingVertical: 10 },
  handle: { width: 40, height: 4, borderRadius: 2 },
  content: { paddingHorizontal: 20, paddingTop: 4, gap: 12 },
});
