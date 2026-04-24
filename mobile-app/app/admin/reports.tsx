import { Stack } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Card } from '../../src/components/Card';
import { Screen } from '../../src/components/Screen';
import { getAdminDashboardData, type AdminDashboardData } from '../../src/lib/adminData';

export default function AdminReportsScreen() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadReports = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const result = await getAdminDashboardData();
      setData(result);
      setError('');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Failed to load admin reports.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'Admin Reports' }} />
      <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadReports(true)} />}>
        <Card>
          <Text style={styles.title}>Reports</Text>
          <Text style={styles.subtitle}>Live mobile operations overview from your real Supabase data.</Text>
        </Card>

        {error ? (
          <Card>
            <Text style={styles.errorText}>{error}</Text>
          </Card>
        ) : null}

        {data ? (
          <>
            <Card>
              <Text style={styles.sectionTitle}>Summary</Text>
              <View style={styles.statsGrid}>
                <View style={styles.statCard}>
                  <Text style={styles.statValue}>{data.summary.totalStudents}</Text>
                  <Text style={styles.statLabel}>Students</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statValue}>{data.summary.activeTeachers}</Text>
                  <Text style={styles.statLabel}>Teachers</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statValue}>{data.summary.avgAttendance}%</Text>
                  <Text style={styles.statLabel}>Avg Attendance</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statValue}>{data.summary.classesToday}</Text>
                  <Text style={styles.statLabel}>Classes Today</Text>
                </View>
              </View>
            </Card>

            <Card>
              <Text style={styles.sectionTitle}>Recent Activity</Text>
              {loading ? (
                <Text style={styles.bodyText}>Loading activity...</Text>
              ) : data.activity.length ? (
                data.activity.map((item) => (
                  <View key={item.id} style={styles.listItem}>
                    <Text style={styles.listTitle}>{item.title}</Text>
                    <Text style={styles.bodyText}>{item.description}</Text>
                    <Text style={styles.bodyText}>{item.timeLabel}</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.bodyText}>No recent activity found.</Text>
              )}
            </Card>
          </>
        ) : null}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', color: '#1d4ed8' },
  subtitle: { marginTop: 6, fontSize: 14, color: '#475569' },
  errorText: { color: '#b91c1c', fontSize: 14 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: 10 },
  statsGrid: { gap: 10 },
  statCard: { backgroundColor: '#eff6ff', borderRadius: 14, padding: 12 },
  statValue: { fontSize: 24, fontWeight: '800', color: '#1d4ed8' },
  statLabel: { marginTop: 4, fontSize: 12, color: '#475569', fontWeight: '700' },
  bodyText: { color: '#64748b', fontSize: 13 },
  listItem: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  listTitle: { fontSize: 15, fontWeight: '700', color: '#0f172a' },
});
