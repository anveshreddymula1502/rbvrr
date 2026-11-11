import { ScrollView, StyleSheet } from 'react-native';
import { Avatar, Card, Chip, Text } from 'react-native-paper';

import type { Child } from '../api';
import { useSelectedChild } from './ChildProvider';

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function ChildAvatar({ child, size }: { child: Child; size: number }) {
  return <Avatar.Text size={size} label={initials(child.fullName)} />;
}

// Top of the parent home: the selected child, with a chip per child when there are several.
export function ChildSwitcher() {
  const { children, selected, select } = useSelectedChild();

  if (children.length === 1) {
    return (
      <Card mode="contained">
        <Card.Title
          title={selected.fullName}
          titleVariant="titleMedium"
          subtitle={selected.className}
          left={() => <ChildAvatar child={selected} size={40} />}
        />
      </Card>
    );
  }

  return (
    <>
      <Text variant="labelLarge">Showing details for</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {children.map((child) => (
          <Chip
            key={child.id}
            mode={child.id === selected.id ? 'flat' : 'outlined'}
            selected={child.id === selected.id}
            showSelectedCheck={false}
            avatar={<ChildAvatar child={child} size={24} />}
            onPress={() => select(child.id)}
            accessibilityLabel={`${child.fullName}, ${child.className}`}
            accessibilityState={{ selected: child.id === selected.id }}
          >
            {child.fullName} · {child.className}
          </Chip>
        ))}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  row: { gap: 8 },
});
