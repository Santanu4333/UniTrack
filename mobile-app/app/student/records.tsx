import { Stack } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Card } from '../../src/components/Card';
import { Screen } from '../../src/components/Screen';
import { getStudentRecords, type StudentRecordsData } from '../../src/lib/studentData';
import { useAuth } from '../../src/providers/AuthProvider';

export default function StudentRecordsScreen() {
  const { user } = useAuth();
  const [data, setData] = useState<StudentRecordsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadRecords = useCallback(async (showRefresh = false) => {
    if (!user) {
      return;
    }

    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const result = await getStudentRecords(user.id);
      setData(result);
      setError('');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Failed to load attendance records.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    void loadRecords();
  }, [loadRecords]);

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'Attendance Records' }} />
      <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadRecords(true)} />}>
        <Card>
          <Text style={styles.title}>Attendance Records</Text>
          <Text style={styles.subtitle}>View your detailed attendance history from real attendance entries.</Text>
        </Card>

        {error ? (
          <Card>
            <Text style={styles.errorText}>{error}</Text>
          </Card>
        ) : null}

        {data ? (
          <>
            <Card>
              <Text style={styles.sectionTitle}>Overall Summary</Text>
              <View style={styles.statsGrid}>
                <View style={styles.statCard}>
                  <Text style={styles.statValue}>{data.overallStats.overallPercentage}%</Text>
                  <Text style={styles.statLabel}>Overall Attendance</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statValue}>{data.overallStats.classesAttended}</Text>
                  <Text style={styles.statLabel}>Classes Attended</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statValue}>{data.overallStats.currentStreak}</Text>
                  <Text style={styles.statLabel}>Current Streak</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statValue}>{data.overallStats.subjectsCount}</Text>
                  <Text style={styles.statLabel}>Subjects</Text>
                </View>
              </View>
            </Card>

            <Card>
              <Text style={styles.sectionTitle}>Subject-wise Attendance</Text>
              {loading ? (
                <Text style={styles.bodyText}>Loading records...</Text>
              ) : data.summaries.length ? (
                data.summaries.map((subject) => (
                  <View key={`${subject.code}-${subject.subject}`} style={styles.listItem}>
                    <View style={styles.row}>
                      <Text style={styles.subjectTitle}>{subject.subject}</Text>
                      <Text style={styles.percentage}>{subject.percentage}%</Text>
                    </View>
                    <Text style={styles.bodyText}>{subject.code}</Text>
                    <Text style={styles.bodyText}>
                      {subject.attended}/{subject.classesHeld} attended
                    </Text>
                  </View>
                ))
              ) : (
                <Text style={styles.bodyText}>Your attendance records will appear here once classes are recorded.</Text>
              )}
            </Card>
          </>
        ) : null}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', color: '#0f172a' },
  subtitle: { marginTop: 6, fontSize: 14, color: '#475569' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: 10 },
  errorText: { color: '#b91c1c', fontSize: 14 },
  bodyText: { color: '#64748b', fontSize: 13 },
  statsGrid: { gap: 10 },
  statCard: { backgroundColor: '#eff6ff', borderRadius: 14, padding: 12 },
  statValue: { fontSize: 24, fontWeight: '800', color: '#1d4ed8' },
  statLabel: { marginTop: 4, fontSize: 12, color: '#475569', fontWeight: '700' },
  listItem: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  subjectTitle: { fontSize: 15, fontWeight: '700', color: '#0f172a', flex: 1 },
  percentage: { fontSize: 14, fontWeight: '800', color: '#2563eb' },
});
