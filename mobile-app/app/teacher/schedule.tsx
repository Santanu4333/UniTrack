import { Stack } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Card } from '../../src/components/Card';
import { Screen } from '../../src/components/Screen';
import { getTeacherSchedule, type TeacherScheduleItem } from '../../src/lib/teacherData';
import { useAuth } from '../../src/providers/AuthProvider';

export default function TeacherScheduleScreen() {
  const { user } = useAuth();
  const [classes, setClasses] = useState<TeacherScheduleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadSchedule = useCallback(async (showRefresh = false) => {
    if (!user) {
      return;
    }

    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const result = await getTeacherSchedule(user.id);
      setClasses(result);
      setError('');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Failed to load teacher schedule.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    void loadSchedule();
  }, [loadSchedule]);

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'Teacher Schedule' }} />
      <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadSchedule(true)} />}>
        <Card>
          <Text style={styles.title}>Teaching Schedule</Text>
          <Text style={styles.subtitle}>Your live timetable from time slots assigned to your account.</Text>
        </Card>

        {error ? (
          <Card>
            <Text style={styles.errorText}>{error}</Text>
          </Card>
        ) : null}

        <Card>
          <Text style={styles.sectionTitle}>Classes</Text>
          {loading ? (
            <Text style={styles.bodyText}>Loading your schedule...</Text>
          ) : classes.length ? (
            classes.map((classItem) => (
              <View key={classItem.id} style={styles.listItem}>
                <Text style={styles.listTitle}>{classItem.subject}</Text>
                <Text style={styles.listMeta}>{classItem.code} | {classItem.day}</Text>
                <Text style={styles.listMeta}>{classItem.time} | {classItem.section}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.bodyText}>No schedule found for your teaching assignments yet.</Text>
          )}
        </Card>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', color: '#14532d' },
  subtitle: { marginTop: 6, fontSize: 14, color: '#475569' },
  errorText: { color: '#b91c1c', fontSize: 14 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: 10 },
  bodyText: { color: '#64748b', fontSize: 14 },
  listItem: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  listTitle: { fontSize: 15, fontWeight: '700', color: '#0f172a' },
  listMeta: { marginTop: 4, color: '#64748b', fontSize: 13 },
});
