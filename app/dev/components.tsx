import { Redirect, Stack } from 'expo-router';
import { Icon, useTheme } from 'react-native-paper';

import { AttachmentLink } from '@/components/AttachmentLink';
import { DateBadge } from '@/components/DateBadge';
import { EmptyState } from '@/components/EmptyState';
import { ListCard } from '@/components/ListCard';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';

// Development only: every shared component on one page. Open /dev/components.
export default function ComponentsScreen() {
  const { colors } = useTheme();
  if (!__DEV__) return <Redirect href="/" />;

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'Components' }} />
      <Screen>
        <SectionHeader title="List cards" />
        <ListCard
          title="School reopens after Diwali holidays"
          subtitle="Classes resume as per the regular timetable. Please ensure uniforms are complete."
          meta="Office Admin · 2 days ago"
          left={<DateBadge date={new Date()} />}
          onPress={() => {}}
        />
        <ListCard
          title="Fractions worksheet"
          subtitle="Mathematics · due tomorrow"
          right={<Icon source="paperclip" size={20} color={colors.onSurfaceVariant} />}
        />

        <SectionHeader title="Attachment" />
        <AttachmentLink path="class/worksheet.pdf" getUrl={async () => 'https://example.com'} />

        <SectionHeader title="Empty state" />
        <EmptyState
          icon="bell-outline"
          message="No notices yet."
          actionLabel="Refresh"
          onAction={() => {}}
        />
      </Screen>
    </>
  );
}
