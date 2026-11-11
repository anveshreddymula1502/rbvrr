import { format } from 'date-fns';
import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';
import { Divider, Text, useTheme } from 'react-native-paper';

import { InfoRow } from '@/components/InfoRow';
import { InitialsAvatar } from '@/components/InitialsAvatar';
import { Panel } from '@/components/Panel';
import { SectionHeader } from '@/components/SectionHeader';
import { parseDate } from '@/lib/dates';

import type { Child } from '../api';
import { useSelectedChild } from './ChildProvider';

const RELATION_LABELS: Record<Child['relation'], string> = {
  father: 'Father',
  mother: 'Mother',
  guardian: 'Guardian',
};

// The parent's children with their school details, one card each (for the profile page).
export function ChildrenDetails() {
  const { colors } = useTheme();
  const { children } = useSelectedChild();

  return (
    <>
      <SectionHeader title={children.length === 1 ? 'Child' : 'Children'} />
      {children.map((child) => {
        const rows = [
          { label: 'Admission no.', value: child.admissionNo },
          { label: 'Roll no.', value: child.rollNo ? String(child.rollNo) : '—' },
          {
            label: 'Date of birth',
            value: child.dob ? format(parseDate(child.dob), 'd MMMM yyyy') : '—',
          },
          { label: 'Relationship', value: RELATION_LABELS[child.relation] },
        ];
        return (
          <Panel key={child.id} style={styles.card}>
            <View style={styles.header}>
              <InitialsAvatar name={child.fullName} size={40} />
              <View>
                <Text variant="titleMedium" style={styles.name}>
                  {child.fullName}
                </Text>
                <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
                  {child.className}
                </Text>
              </View>
            </View>
            {rows.map((row) => (
              <Fragment key={row.label}>
                <Divider />
                <InfoRow label={row.label} value={row.value} />
              </Fragment>
            ))}
          </Panel>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: 4 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  name: { fontWeight: '600' },
});
