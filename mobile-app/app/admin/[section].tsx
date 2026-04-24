import { Redirect, Stack, useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';
import { Card } from '../../src/components/Card';
import { Screen } from '../../src/components/Screen';
import { adminSections, formatSectionName } from '../../src/lib/mobileSections';

export default function AdminSectionScreen() {
  const { section } = useLocalSearchParams<{ section: string }>();
  const valid = section && adminSections.includes(section as (typeof adminSections)[number]);
  const title = valid ? formatSectionName(section) : 'Section';

  if (section === 'manage-users' || section === 'manage-academics' || section === 'reports') {
    return <Redirect href={`/admin/${section}`} />;
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title }} />
      <Screen>
        <Card>
          <Text style={{ fontSize: 22, fontWeight: '800', color: '#0f172a', marginBottom: 10 }}>{title}</Text>
          <Text style={{ color: '#475569', fontSize: 15 }}>
            This admin screen is not available on mobile yet. The working mobile admin flows are Manage Users,
            Manage Academics, and Reports.
          </Text>
        </Card>
      </Screen>
    </>
  );
}
