import { ScrollView, StyleSheet } from 'react-native';
import { Chip } from 'react-native-paper';

type Option<T extends string> = { value: T; label: string; accessibilityLabel?: string };

type Props<T extends string> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  // Inside a padded scrolling screen the row needs no padding of its own.
  inset?: boolean;
};

// A row of single-choice filter chips (scrolls sideways if there are many).
export function FilterChips<T extends string>({
  options,
  value,
  onChange,
  inset = true,
}: Props<T>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[styles.row, inset && styles.inset]}
      style={styles.scroll}
    >
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <Chip
            key={option.value}
            compact
            selected={selected}
            showSelectedCheck={false}
            mode={selected ? 'flat' : 'outlined'}
            onPress={() => onChange(option.value)}
            accessibilityLabel={option.accessibilityLabel}
            accessibilityState={{ selected }}
          >
            {option.label}
          </Chip>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // Without flexShrink: 0 the row gets squashed to nothing above a list.
  scroll: { flexGrow: 0, flexShrink: 0 },
  row: { gap: 8 },
  inset: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 },
});
