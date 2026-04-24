import { Redirect } from 'expo-router';
import { Link } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Card } from '../src/components/Card';
import { Screen } from '../src/components/Screen';
import { useAuth } from '../src/providers/AuthProvider';
import { getTeacherDashboardData, type TeacherDashboardData } from '../src/lib/teacherData';
import { formatSectionName, teacherSections } from '../src/lib/mobileSections';

export default function TeacherScreen() {
  const { user, loading, signOut } = useAuth();
  const [dashboardData, setDashboardData] = useState<TeacherDashboardData | null>(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async (showRefresh = false) => {
    if (!user) {
      return;
    }

    if (showRefresh) {
      setRefreshing(true);
    } else {
      setPageLoading(true);
    }

    try {
      setError('');
      const data = await getTeacherDashboardData(user.id);
      setDashboardData(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Failed to load teacher dashboard.');
    } finally {
      setPageLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    if (user?.role === 'teacher') {
      void loadDashboard();
    }
  }, [loadDashboard, user]);

  if (!loading && !user) {
    return <Redirect href="/login" />;
  }

  if (user && user.role !== 'teacher') {
    return <Redirect href={user.role === 'admin' ? '/admin' : '/student'} />;
  }

  return (
    <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadDashboard(true)} />}>
      <View style={styles.header}>
        <Text style={styles.title}>Teacher Dashboard</Text>
        <Text style={styles.subtitle}>Real attendance summaries, QR sessions, and teacher sections on mobile.</Text>
      </View>

      {pageLoading ? (
        <Card>
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color="#166534" />
            <Text style={styles.loadingText}>Loading teacher data...</Text>
          </View>
        </Card>
      ) : error ? (
        <Card>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => void loadDashboard()} style={[styles.button, styles.retryButton]}>
            <Text style={styles.buttonText}>Try Again</Text>
          </Pressable>
        </Card>
      ) : dashboardData ? (
        <>
          <Card>
            <Text style={styles.sectionTitle}>Signed in as</Text>
            <Text style={styles.body}>{user?.name || 'Teacher'}</Text>
            <Text style={styles.meta}>{user?.email}</Text>
          </Card>

          <Card>
            <Text style={styles.sectionTitle}>Teaching Snapshot</Text>
            <View style={styles.statGrid}>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{dashboardData.summary.totalStudents}</Text>
                <Text style={styles.statLabel}>Students</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{dashboardData.summary.presentToday}</Text>
                <Text style={styles.statLabel}>Present Today</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{dashboardData.summary.lateArrivals}</Text>
                <Text style={styles.statLabel}>Late</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{dashboardData.summary.attendanceRate}%</Text>
                <Text style={styles.statLabel}>Attendance Rate</Text>
              </View>
            </View>
          </Card>

          <Card>
            <Text style={styles.sectionTitle}>Teacher Sections</Text>
            <View style={styles.linkList}>
              <Link href="/teacher/qr-generator" style={styles.linkButton}>QR Generator</Link>
              <Link href="/teacher/schedule" style={styles.linkButton}>Schedule</Link>
              <Link href="/teacher/reports" style={styles.linkButton}>Reports</Link>
              {teacherSections
                .filter((section) => !['qr-generator', 'schedule', 'reports'].includes(section))
                .map((section) => (
                  <Link key={section} href={{ pathname: '/teacher/[section]', params: { section } }} style={styles.linkButton}>
                    {formatSectionName(section)}
                  </Link>
                ))}
            </View>
          </Card>

          <Card>
            <Text style={styles.sectionTitle}>Recent Attendance</Text>
            {dashboardData.recentAttendance.length > 0 ? (
              dashboardData.recentAttendance.map((item) => (
                <View key={item.id} style={styles.activityItem}>
                  <Text style={styles.activityTitle}>{item.studentName}</Text>
                  <Text style={styles.activityMeta}>
                    {item.subject} | {item.section}
                  </Text>
                  <Text style={styles.activityMeta}>
                    {item.date} | {item.time} | {item.status}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.meta}>No attendance records found yet.</Text>
            )}
          </Card>
        </>
      ) : null}

      <Pressable onPress={() => void signOut()} style={styles.button}>
        <Text style={styles.buttonText}>Sign Out</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 4,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#14532d',
  },
  subtitle: {
    color: '#475569',
    fontSize: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 8,
  },
  body: {
    fontSize: 18,
    color: '#111827',
    fontWeight: '600',
  },
  meta: {
    marginTop: 4,
    color: '#64748b',
  },
  loadingWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    gap: 12,
  },
  loadingText: {
    color: '#475569',
    fontSize: 14,
  },
  errorText: {
    color: '#b91c1c',
    fontSize: 14,
    marginBottom: 14,
  },
  statGrid: {
    gap: 10,
  },
  statCard: {
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#ecfdf5',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#166534',
  },
  statLabel: {
    marginTop: 4,
    color: '#475569',
    fontSize: 12,
    fontWeight: '700',
  },
  linkList: {
    gap: 10,
  },
  linkButton: {
    backgroundColor: '#dcfce7',
    color: '#166534',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    fontWeight: '700',
    overflow: 'hidden',
  },
  activityItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  activityTitle: {
    fontSize: 15,
    color: '#0f172a',
    fontWeight: '700',
  },
  activityMeta: {
    marginTop: 4,
    fontSize: 13,
    color: '#475569',
  },
  button: {
    backgroundColor: '#166534',
    borderRadius: 14,
    alignItems: 'center',
    paddingVertical: 15,
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 16,
  },
  retryButton: {
    backgroundColor: '#16a34a',
  },
});
