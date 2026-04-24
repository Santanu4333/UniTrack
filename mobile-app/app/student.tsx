import { Link, Redirect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Card } from '../src/components/Card';
import { Screen } from '../src/components/Screen';
import { getStudentDashboardData, type StudentDashboardData } from '../src/lib/studentData';
import { useAuth } from '../src/providers/AuthProvider';

export default function StudentScreen() {
  const { user, loading, signOut } = useAuth();
  const [dashboardData, setDashboardData] = useState<StudentDashboardData | null>(null);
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
      const data = await getStudentDashboardData(user.id);
      setDashboardData(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Failed to load your dashboard.');
    } finally {
      setPageLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    if (user?.role === 'student') {
      void loadDashboard();
    }
  }, [loadDashboard, user]);

  if (!loading && !user) {
    return <Redirect href="/login" />;
  }

  if (user && user.role !== 'student') {
    return <Redirect href={user.role === 'admin' ? '/admin' : '/teacher'} />;
  }

  return (
    <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadDashboard(true)} />}>
      <View style={styles.header}>
        <Text style={styles.title}>Student Dashboard</Text>
        <Text style={styles.subtitle}>Real attendance, classes, and profile data from your Supabase backend.</Text>
      </View>

      {pageLoading ? (
        <Card>
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color="#2563eb" />
            <Text style={styles.loadingText}>Loading live student data...</Text>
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
            <Text style={styles.sectionTitle}>Welcome</Text>
            <Text style={styles.body}>{user?.name || 'Student'}</Text>
            <Text style={styles.meta}>{user?.email}</Text>
            <View style={styles.infoGrid}>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Enrollment ID</Text>
                <Text style={styles.infoValue}>{dashboardData.studentInfo.studentId}</Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Programme</Text>
                <Text style={styles.infoValue}>{dashboardData.studentInfo.programme}</Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Semester</Text>
                <Text style={styles.infoValue}>{dashboardData.studentInfo.semester}</Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Section</Text>
                <Text style={styles.infoValue}>{dashboardData.studentInfo.section}</Text>
              </View>
            </View>
          </Card>

          <Card>
            <Text style={styles.sectionTitle}>Attendance Overview</Text>
            <Text style={styles.attendanceBig}>{dashboardData.overallAttendance}%</Text>
            <View style={styles.statsRow}>
              {dashboardData.attendanceStats.map((stat) => (
                <View key={stat.name} style={styles.statBox}>
                  <Text style={styles.statValue}>{stat.value}</Text>
                  <Text style={styles.statName}>{stat.name}</Text>
                  {stat.change ? <Text style={styles.statChange}>{stat.change}</Text> : null}
                </View>
              ))}
            </View>
          </Card>

          <Card>
            <Text style={styles.sectionTitle}>Upcoming Classes</Text>
            {dashboardData.upcomingClasses.length > 0 ? (
              dashboardData.upcomingClasses.map((item) => (
                <View key={item.id} style={styles.listItem}>
                  <Text style={styles.listTitle}>{item.subject}</Text>
                  <Text style={styles.listMeta}>{item.time}</Text>
                  <Text style={styles.listMeta}>{item.section} | {item.room}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.emptyText}>No scheduled classes found yet.</Text>
            )}
          </Card>

          <Card>
            <Text style={styles.sectionTitle}>Subject Attendance</Text>
            {dashboardData.subjectAttendance.length > 0 ? (
              dashboardData.subjectAttendance.slice(0, 6).map((item) => (
                <View key={item.code} style={styles.listItem}>
                  <View style={styles.listHeader}>
                    <Text style={styles.listTitle}>{item.subject}</Text>
                    <Text style={styles.percentage}>{item.percentage}%</Text>
                  </View>
                  <Text style={styles.listMeta}>
                    {item.code} | {item.attended}/{item.classesHeld} attended
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.emptyText}>Attendance records will appear here after classes are recorded.</Text>
            )}
          </Card>

          <Card>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.linkList}>
              <Link href="/student/attendance" style={styles.linkButton}>Open Attendance Scanner</Link>
              <Link href="/student/schedule" style={styles.linkButton}>View Schedule</Link>
              <Link href="/student/records" style={styles.linkButton}>View Attendance Records</Link>
            </View>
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
    color: '#0f172a',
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
  infoGrid: {
    marginTop: 16,
    gap: 12,
  },
  infoItem: {
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#f8fafc',
  },
  infoLabel: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 4,
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 15,
    color: '#0f172a',
    fontWeight: '700',
  },
  attendanceBig: {
    marginTop: 8,
    fontSize: 40,
    fontWeight: '800',
    color: '#2563eb',
  },
  statsRow: {
    marginTop: 14,
    gap: 10,
  },
  statBox: {
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#eff6ff',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1d4ed8',
  },
  statName: {
    marginTop: 4,
    color: '#475569',
    fontSize: 12,
    fontWeight: '600',
  },
  statChange: {
    marginTop: 4,
    color: '#15803d',
    fontSize: 12,
    fontWeight: '700',
  },
  listItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  listTitle: {
    fontSize: 15,
    color: '#0f172a',
    fontWeight: '700',
  },
  listMeta: {
    marginTop: 4,
    fontSize: 13,
    color: '#64748b',
  },
  percentage: {
    fontSize: 13,
    color: '#2563eb',
    fontWeight: '800',
  },
  emptyText: {
    fontSize: 14,
    color: '#64748b',
  },
  linkList: {
    gap: 10,
  },
  linkButton: {
    backgroundColor: '#dbeafe',
    color: '#1d4ed8',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    fontWeight: '700',
    overflow: 'hidden',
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
  button: {
    backgroundColor: '#0f172a',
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
    backgroundColor: '#2563eb',
  },
});
