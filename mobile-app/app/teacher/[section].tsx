import { Redirect, Stack, useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';
import { Card } from '../../src/components/Card';
import { Screen } from '../../src/components/Screen';
import { formatSectionName, teacherSections } from '../../src/lib/mobileSections';

export default function TeacherSectionScreen() {
  const { section } = useLocalSearchParams<{ section: string }>();
  const valid = section && teacherSections.includes(section as (typeof teacherSections)[number]);
  const title = valid ? formatSectionName(section) : 'Section';

  if (section === 'qr-generator' || section === 'schedule' || section === 'reports') {
    return <Redirect href={`/teacher/${section}`} />;
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title }} />
      <Screen>
        <Card>
          <Text style={{ fontSize: 22, fontWeight: '800', color: '#0f172a', marginBottom: 10 }}>{title}</Text>
          <Text style={{ color: '#475569', fontSize: 15 }}>
            This teacher screen is not available on mobile yet. The working mobile teacher flows are QR Generator,
            Schedule, and Reports.
          </Text>
        </Card>
      </Screen>
    </>
  );
}
