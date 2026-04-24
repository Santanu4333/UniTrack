import { Stack } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Card } from '../../src/components/Card';
import { Screen } from '../../src/components/Screen';
import { getStudentSchedule, type StudentScheduleItem } from '../../src/lib/studentData';
import { useAuth } from '../../src/providers/AuthProvider';

const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function StudentScheduleScreen() {
  const { user } = useAuth();
  const [classes, setClasses] = useState<StudentScheduleItem[]>([]);
  const [profileLine, setProfileLine] = useState('');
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
      const data = await getStudentSchedule(user.id);
      setClasses(data.classes);
      setProfileLine(`${data.profile.programme} | ${data.profile.semester} | ${data.profile.section}`);
      setError('');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Failed to load your schedule.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    void loadSchedule();
  }, [loadSchedule]);

  const groupedSchedule = useMemo(
    () =>
      dayOrder
        .map((day) => ({ day, classes: classes.filter((classItem) => classItem.day === day) }))
        .filter((group) => group.classes.length > 0),
    [classes]
  );

  const upcomingClasses = useMemo(() => classes.slice(0, 4), [classes]);

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'Student Schedule' }} />
      <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadSchedule(true)} />}>
        <Card>
          <Text style={styles.title}>My Schedule</Text>
          <Text style={styles.subtitle}>Your live class schedule from assigned time slots.</Text>
          {profileLine ? <Text style={styles.profileLine}>{profileLine}</Text> : null}
        </Card>

        {error ? (
          <Card>
            <Text style={styles.errorText}>{error}</Text>
          </Card>
        ) : null}

        <Card>
          <Text style={styles.sectionTitle}>Weekly Schedule</Text>
          {loading ? (
            <Text style={styles.bodyText}>Loading your schedule...</Text>
          ) : groupedSchedule.length ? (
            groupedSchedule.map((group) => (
              <View key={group.day} style={styles.dayBlock}>
                <Text style={styles.dayTitle}>{group.day}</Text>
                {group.classes.map((classItem) => (
                  <View key={classItem.id} style={styles.classItem}>
                    <Text style={styles.classTitle}>{classItem.subject}</Text>
                    <Text style={styles.classMeta}>{classItem.code} | {classItem.time}</Text>
                    <Text style={styles.classMeta}>{classItem.section} | {classItem.room}</Text>
                  </View>
                ))}
              </View>
            ))
          ) : (
            <Text style={styles.bodyText}>No schedule found for your assigned section yet.</Text>
          )}
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>Upcoming Classes</Text>
          {upcomingClasses.length ? (
            upcomingClasses.map((item) => (
              <View key={item.id} style={styles.classItem}>
                <Text style={styles.classTitle}>{item.subject}</Text>
                <Text style={styles.classMeta}>{item.day}, {item.time}</Text>
                <Text style={styles.classMeta}>{item.section} | {item.room}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.bodyText}>No upcoming classes found yet.</Text>
          )}
        </Card>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', color: '#0f172a' },
  subtitle: { marginTop: 6, fontSize: 14, color: '#475569' },
  profileLine: { marginTop: 8, color: '#1d4ed8', fontWeight: '600' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: 10 },
  bodyText: { color: '#64748b', fontSize: 14 },
  errorText: { color: '#b91c1c', fontSize: 14 },
  dayBlock: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  dayTitle: { fontSize: 16, fontWeight: '800', color: '#0f172a', marginBottom: 8 },
  classItem: { paddingVertical: 8 },
  classTitle: { fontSize: 15, fontWeight: '700', color: '#0f172a' },
  classMeta: { marginTop: 4, color: '#64748b', fontSize: 13 },
});
