import { Stack } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Card } from '../../src/components/Card';
import { Screen } from '../../src/components/Screen';
import { getTeacherReports, type TeacherReportItem, type TeacherReportsData } from '../../src/lib/teacherData';
import { useAuth } from '../../src/providers/AuthProvider';

function PressableText({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Text style={styles.linkText} onPress={onPress}>
      {label}
    </Text>
  );
}

export default function TeacherReportsScreen() {
  const { user } = useAuth();
  const [data, setData] = useState<TeacherReportsData | null>(null);
  const [selectedReport, setSelectedReport] = useState<TeacherReportItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadReports = useCallback(async (showRefresh = false) => {
    if (!user) {
      return;
    }

    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const result = await getTeacherReports(user.id);
      setData(result);
      setSelectedReport(result.reports[0] ?? null);
      setError('');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Failed to load reports.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'Teacher Reports' }} />
      <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadReports(true)} />}>
        <Card>
          <Text style={styles.title}>Attendance Reports</Text>
          <Text style={styles.subtitle}>Live class summaries generated from your real attendance records.</Text>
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
                  <Text style={styles.statValue}>{data.reports.length}</Text>
                  <Text style={styles.statLabel}>Classes with Records</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statValue}>{data.summary.avg}%</Text>
                  <Text style={styles.statLabel}>Average Attendance</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statValue}>{data.summary.sessions}</Text>
                  <Text style={styles.statLabel}>Attendance Sessions</Text>
                </View>
              </View>
            </Card>

            <Card>
              <Text style={styles.sectionTitle}>Class Attendance Reports</Text>
              {loading ? (
                <Text style={styles.bodyText}>Loading report data...</Text>
              ) : data.reports.length ? (
                data.reports.map((report) => (
                  <View key={report.id} style={styles.listItem}>
                    <Text style={styles.listTitle}>{report.subject}</Text>
                    <Text style={styles.listMeta}>{report.section}</Text>
                    <Text style={styles.listMeta}>
                      {report.avgAttendance}% avg | {report.sessionsHeld} sessions
                    </Text>
                    <PressableText label="View summary" onPress={() => setSelectedReport(report)} />
                  </View>
                ))
              ) : (
                <Text style={styles.bodyText}>No attendance data available yet for this teacher.</Text>
              )}
            </Card>

            <Card>
              <Text style={styles.sectionTitle}>Selected Class Summary</Text>
              {selectedReport ? (
                <View style={styles.detailBox}>
                  <Text style={styles.listTitle}>{selectedReport.className}</Text>
                  <Text style={styles.listMeta}>Average attendance: {selectedReport.avgAttendance}%</Text>
                  <Text style={styles.listMeta}>Approx. students per session: {selectedReport.students}</Text>
                  <Text style={styles.listMeta}>Attendance sessions: {selectedReport.sessionsHeld}</Text>
                </View>
              ) : (
                <Text style={styles.bodyText}>Select a class report to inspect it.</Text>
              )}
            </Card>

            <Card>
              <Text style={styles.sectionTitle}>Attendance Trend</Text>
              {data.trendData.length ? (
                data.trendData.map((item) => (
                  <View key={item.label} style={styles.trendItem}>
                    <View style={styles.trendHeader}>
                      <Text style={styles.bodyText}>{item.label}</Text>
                      <Text style={styles.trendValue}>{item.value}%</Text>
                    </View>
                    <View style={styles.trendTrack}>
                      <View style={[styles.trendFill, { width: `${item.value}%` }]} />
                    </View>
                  </View>
                ))
              ) : (
                <Text style={styles.bodyText}>Trend data will appear once attendance has been captured on multiple dates.</Text>
              )}
            </Card>
          </>
        ) : null}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', color: '#14532d' },
  subtitle: { marginTop: 6, fontSize: 14, color: '#475569' },
  errorText: { color: '#b91c1c', fontSize: 14 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: 10 },
  bodyText: { color: '#64748b', fontSize: 13 },
  statsGrid: { gap: 10 },
  statCard: { backgroundColor: '#ecfdf5', borderRadius: 14, padding: 12 },
  statValue: { fontSize: 24, fontWeight: '800', color: '#166534' },
  statLabel: { marginTop: 4, fontSize: 12, fontWeight: '700', color: '#475569' },
  listItem: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  listTitle: { fontSize: 15, fontWeight: '700', color: '#0f172a' },
  listMeta: { marginTop: 4, color: '#64748b', fontSize: 13 },
  linkText: { marginTop: 8, color: '#166534', fontWeight: '700' },
  detailBox: { backgroundColor: '#f8fafc', borderRadius: 14, padding: 12 },
  trendItem: { marginBottom: 12 },
  trendHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  trendValue: { color: '#166534', fontWeight: '700' },
  trendTrack: { height: 8, borderRadius: 999, backgroundColor: '#e2e8f0', overflow: 'hidden' },
  trendFill: { height: 8, borderRadius: 999, backgroundColor: '#2563eb' },
});
