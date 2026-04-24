import { Redirect } from 'expo-router';
import { Link } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Card } from '../src/components/Card';
import { Screen } from '../src/components/Screen';
import { useAuth } from '../src/providers/AuthProvider';
import { getAdminDashboardData, type AdminDashboardData } from '../src/lib/adminData';
import { adminSections, formatSectionName } from '../src/lib/mobileSections';

export default function AdminScreen() {
  const { user, loading, signOut } = useAuth();
  const [dashboardData, setDashboardData] = useState<AdminDashboardData | null>(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setPageLoading(true);
    }

    try {
      setError('');
      const data = await getAdminDashboardData();
      setDashboardData(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Failed to load admin dashboard.');
    } finally {
      setPageLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') {
      void loadDashboard();
    }
  }, [loadDashboard, user]);

  if (!loading && !user) {
    return <Redirect href="/login" />;
  }

  if (user && user.role !== 'admin') {
    return <Redirect href={user.role === 'teacher' ? '/teacher' : '/student'} />;
  }

  return (
    <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadDashboard(true)} />}>
      <View style={styles.header}>
        <Text style={styles.title}>Admin Dashboard</Text>
        <Text style={styles.subtitle}>Real mobile operations for users, classes, and attendance oversight.</Text>
      </View>

      {pageLoading ? (
        <Card>
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color="#1d4ed8" />
            <Text style={styles.loadingText}>Loading admin data...</Text>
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
            <Text style={styles.sectionTitle}>Administrator</Text>
            <Text style={styles.body}>{user?.name || 'Admin'}</Text>
            <Text style={styles.meta}>{user?.email}</Text>
          </Card>

          <Card>
            <Text style={styles.sectionTitle}>Operations Snapshot</Text>
            <View style={styles.statGrid}>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{dashboardData.summary.totalStudents}</Text>
                <Text style={styles.statLabel}>Students</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{dashboardData.summary.activeTeachers}</Text>
                <Text style={styles.statLabel}>Teachers</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{dashboardData.summary.avgAttendance}%</Text>
                <Text style={styles.statLabel}>Avg Attendance</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{dashboardData.summary.classesToday}</Text>
                <Text style={styles.statLabel}>Classes Today</Text>
              </View>
            </View>
          </Card>

          <Card>
            <Text style={styles.sectionTitle}>Admin Sections</Text>
            <View style={styles.linkList}>
              <Link href="/admin/manage-users" style={styles.linkButton}>Manage Users</Link>
              <Link href="/admin/manage-academics" style={styles.linkButton}>Manage Academics</Link>
              <Link href="/admin/reports" style={styles.linkButton}>Reports</Link>
              {adminSections
                .filter((section) => !['manage-users', 'manage-academics', 'reports'].includes(section))
                .map((section) => (
                  <Link key={section} href={{ pathname: '/admin/[section]', params: { section } }} style={styles.linkButton}>
                    {formatSectionName(section)}
                  </Link>
                ))}
            </View>
          </Card>

          <Card>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            {dashboardData.activity.length > 0 ? (
              dashboardData.activity.map((item) => (
                <View key={item.id} style={styles.activityItem}>
                  <Text style={styles.activityTitle}>{item.title}</Text>
                  <Text style={styles.activityMeta}>{item.description}</Text>
                  <Text style={styles.activityTime}>{item.timeLabel}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.meta}>No recent activity found.</Text>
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
    color: '#1d4ed8',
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
    backgroundColor: '#eff6ff',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1d4ed8',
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
    backgroundColor: '#dbeafe',
    color: '#1d4ed8',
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
  activityTime: {
    marginTop: 4,
    fontSize: 12,
    color: '#64748b',
  },
  button: {
    backgroundColor: '#1d4ed8',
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
