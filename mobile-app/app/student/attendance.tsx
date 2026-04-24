import { CameraView, useCameraPermissions } from 'expo-camera';
import { Stack } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Card } from '../../src/components/Card';
import { Screen } from '../../src/components/Screen';
import {
  getRecentStudentAttendance,
  getStudentDashboardData,
  markAttendanceFromQr,
  type StudentAttendanceRecordItem,
} from '../../src/lib/studentData';
import { useAuth } from '../../src/providers/AuthProvider';

export default function StudentAttendanceScreen() {
  const { user } = useAuth();
  const [permission, requestPermission] = useCameraPermissions();
  const [studentInfo, setStudentInfo] = useState<{ studentId: string; semester: string; section: string; programme: string } | null>(
    null
  );
  const [recentAttendance, setRecentAttendance] = useState<StudentAttendanceRecordItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const attendanceRate = useMemo(() => {
    if (!recentAttendance.length) {
      return 0;
    }

    const attended = recentAttendance.filter((record) => record.status !== 'absent').length;
    return Math.round((attended / recentAttendance.length) * 100);
  }, [recentAttendance]);

  const loadPage = useCallback(async (showRefresh = false) => {
    if (!user) {
      return;
    }

    if (showRefresh) {
      setRefreshing(true);
    }

    try {
      const [dashboard, recent] = await Promise.all([
        getStudentDashboardData(user.id),
        getRecentStudentAttendance(user.id),
      ]);
      setStudentInfo(dashboard.studentInfo);
      setRecentAttendance(recent);
      setError('');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Failed to load attendance page.');
    } finally {
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    void loadPage();
  }, [loadPage]);

  const handleScanned = async ({ data }: { data: string }) => {
    if (!user || submitting) {
      return;
    }

    setSubmitting(true);
    setScanning(false);

    try {
      const result = await markAttendanceFromQr(user.id, data);
      setMessage(result.message);
      setError('');
      await loadPage();
    } catch (scanError) {
      setError(scanError instanceof Error ? scanError.message : 'Unable to mark attendance.');
      setMessage('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'Student Attendance' }} />
      <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadPage(true)} />}>
        <Card>
          <Text style={styles.title}>Mark Attendance</Text>
          <Text style={styles.subtitle}>Scan your teacher&apos;s live QR code to record attendance from the mobile app.</Text>
        </Card>

        {studentInfo ? (
          <Card>
            <Text style={styles.sectionTitle}>Your Information</Text>
            <View style={styles.infoGrid}>
              <View style={styles.infoCard}>
                <Text style={styles.label}>Enrollment ID</Text>
                <Text style={styles.value}>{studentInfo.studentId}</Text>
              </View>
              <View style={styles.infoCard}>
                <Text style={styles.label}>Programme</Text>
                <Text style={styles.value}>{studentInfo.programme}</Text>
              </View>
              <View style={styles.infoCard}>
                <Text style={styles.label}>Semester</Text>
                <Text style={styles.value}>{studentInfo.semester}</Text>
              </View>
              <View style={styles.infoCard}>
                <Text style={styles.label}>Section</Text>
                <Text style={styles.value}>{studentInfo.section}</Text>
              </View>
            </View>
          </Card>
        ) : null}

        <Card>
          <Text style={styles.sectionTitle}>Scanner</Text>
          {permission?.granted && scanning ? (
            <View style={styles.cameraWrap}>
              <CameraView
                style={styles.camera}
                facing="back"
                barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                onBarcodeScanned={handleScanned}
              />
              <Pressable style={[styles.button, styles.secondaryButton]} onPress={() => setScanning(false)}>
                <Text style={styles.secondaryButtonText}>Cancel Scan</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.bodyText}>Use your phone camera to scan the current classroom QR session.</Text>
              {!permission?.granted ? (
                <Pressable style={styles.button} onPress={() => void requestPermission()}>
                  <Text style={styles.buttonText}>Allow Camera Access</Text>
                </Pressable>
              ) : (
                <Pressable style={styles.button} onPress={() => {
                  setMessage('');
                  setError('');
                  setScanning(true);
                }}>
                  <Text style={styles.buttonText}>Start Scanning</Text>
                </Pressable>
              )}
            </View>
          )}
          {submitting ? (
            <View style={styles.statusRow}>
              <ActivityIndicator size="small" color="#2563eb" />
              <Text style={styles.statusText}>Saving attendance...</Text>
            </View>
          ) : null}
          {message ? <Text style={styles.successText}>{message}</Text> : null}
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>Recent Progress</Text>
          <Text style={styles.bigStat}>{attendanceRate}%</Text>
          <Text style={styles.bodyText}>
            {recentAttendance.length
              ? `${recentAttendance.filter((record) => record.status !== 'absent').length} of ${recentAttendance.length} recent classes attended`
              : 'Your recent attendance will appear here after your first successful scan.'}
          </Text>
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>Recent Attendance</Text>
          {recentAttendance.length ? (
            recentAttendance.map((record) => (
              <View key={record.id} style={styles.listItem}>
                <Text style={styles.listTitle}>{record.subject}</Text>
                <Text style={styles.listMeta}>{record.date} | {record.time}</Text>
                <Text style={styles.listMeta}>Status: {record.status} | On Time: {record.onTime ? 'Yes' : 'No'}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.bodyText}>No attendance records yet. Your recent scans will appear here.</Text>
          )}
        </Card>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', color: '#0f172a' },
  subtitle: { marginTop: 6, fontSize: 14, color: '#475569' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: 10 },
  infoGrid: { gap: 10 },
  infoCard: { backgroundColor: '#f8fafc', borderRadius: 14, padding: 12 },
  label: { color: '#64748b', fontSize: 12, fontWeight: '600' },
  value: { marginTop: 4, color: '#0f172a', fontSize: 15, fontWeight: '700' },
  cameraWrap: { gap: 12 },
  camera: { height: 320, borderRadius: 18, overflow: 'hidden' },
  emptyState: { gap: 12 },
  button: { backgroundColor: '#2563eb', borderRadius: 14, alignItems: 'center', paddingVertical: 14 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  secondaryButton: { backgroundColor: '#e2e8f0' },
  secondaryButtonText: { color: '#0f172a', fontWeight: '700', fontSize: 15 },
  successText: { marginTop: 12, color: '#166534', fontSize: 14, fontWeight: '600' },
  errorText: { marginTop: 12, color: '#b91c1c', fontSize: 14, fontWeight: '600' },
  statusRow: { marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusText: { color: '#475569', fontSize: 14 },
  bigStat: { fontSize: 38, fontWeight: '800', color: '#2563eb' },
  bodyText: { color: '#475569', fontSize: 14 },
  listItem: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  listTitle: { fontSize: 15, fontWeight: '700', color: '#0f172a' },
  listMeta: { marginTop: 4, color: '#64748b', fontSize: 13 },
});
