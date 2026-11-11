import type { ReactNode } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';
import { useTheme } from 'react-native-paper';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

type Props = {
  children: ReactNode;
  // Pull-to-refresh: pass both to enable it.
  refreshing?: boolean;
  onRefresh?: () => void;
  // false for screens that manage their own scrolling (e.g. a FlatList).
  scroll?: boolean;
  // Screens with a navigation header don't need the top safe-area inset.
  edges?: Edge[];
  contentStyle?: ViewStyle;
};

// The standard page: themed background, safe-area padding, scrolling and pull-to-refresh.
export function Screen({
  children,
  refreshing = false,
  onRefresh,
  scroll = true,
  edges = ['left', 'right', 'bottom'],
  contentStyle,
}: Props) {
  const { colors } = useTheme();
  return (
    <SafeAreaView edges={edges} style={[styles.root, { backgroundColor: colors.background }]}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[styles.content, contentStyle]}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            onRefresh ? (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[colors.primary]}
                tintColor={colors.primary}
              />
            ) : undefined
          }
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.root, contentStyle]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: 16, gap: 12 },
});
