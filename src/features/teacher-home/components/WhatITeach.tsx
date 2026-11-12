import { Fragment } from 'react';
import { StyleSheet } from 'react-native';
import { Divider, Text, useTheme } from 'react-native-paper';

import { InfoRow } from '@/components/InfoRow';
import { Panel } from '@/components/Panel';
import { SectionHeader } from '@/components/SectionHeader';

import type { TeachingClass } from '../api';
import { useTeachingClasses } from '../hooks';

// "Class teacher, Mathematics, Telugu"
const teaches = (c: TeachingClass) =>
  [...(c.isClassTeacher ? ['Class teacher'] : []), ...c.subjects].join(', ') || '–';

// On the teacher's profile: each class with the subjects they teach there.
export function WhatITeach() {
  const { colors } = useTheme();
  const classes = useTeachingClasses();

  const note = (text: string) => (
    <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
      {text}
    </Text>
  );

  return (
    <>
      <SectionHeader title="What I teach" />
      <Panel style={styles.panel}>
        {classes.isPending
          ? note('Loading…')
          : classes.isError
            ? note('Could not load your classes.')
            : classes.data.length === 0
              ? note('No classes are assigned to you yet.')
              : classes.data.map((c, i) => (
                  <Fragment key={c.id}>
                    {i > 0 ? <Divider /> : null}
                    <InfoRow label={c.name} value={teaches(c)} />
                  </Fragment>
                ))}
      </Panel>
    </>
  );
}

const styles = StyleSheet.create({
  panel: { paddingVertical: 4 },
});
