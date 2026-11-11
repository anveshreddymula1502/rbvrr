import { ScrollView, StyleSheet } from 'react-native';
import { Chip } from 'react-native-paper';

type Option<T extends string> = { value: T; label: string };

type Props<T extends string> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

// A row of single-choice filter chips above a list (scrolls sideways if there are many).
export function FilterChips<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      style={styles.scroll}
    >
      {options.map((option) => (
        <Chip
          key={option.value}
          selected={value === option.value}
          showSelectedCheck={false}
          mode={value === option.value ? 'flat' : 'outlined'}
          onPress={() => onChange(option.value)}
          accessibilityState={{ selected: value === option.value }}
        >
          {option.label}
        </Chip>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0 },
  row: { gap: 8, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
});
