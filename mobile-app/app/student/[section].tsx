import { Stack, useLocalSearchParams } from 'expo-router';
import { CameraView, type BarcodeScanningResult, useCameraPermissions } from 'expo-camera';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Card } from '../../src/components/Card';
import { Screen } from '../../src/components/Screen';
import { formatSectionName, studentSections } from '../../src/lib/mobileSections';
import {
  getRecentStudentAttendance,
  getStudentRecords,
  getStudentSchedule,
  markAttendanceFromQr,
  type StudentAttendanceRecordItem,
  type StudentRecordsData,
  type StudentScheduleItem,
} from '../../src/lib/studentData';
import { useAuth } from '../../src/providers/AuthProvider';

export default function StudentSectionScreen() {
  const { section } = useLocalSearchParams<{ section: string }>();
  const valid = section && studentSections.includes(section as (typeof studentSections)[number]);
  const title = valid ? formatSectionName(section) : 'Section';

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title }} />
      {section === 'attendance' ? <StudentAttendanceSection title={title} /> : null}
      {section === 'schedule' ? <StudentScheduleSection title={title} /> : null}
      {section === 'records' ? <StudentRecordsSection title={title} /> : null}
      {!['attendance', 'schedule', 'records'].includes(section ?? '') ? (
        <Screen>
          <Card>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>
              This student section is now represented in the mobile app route tree. We can bring the full real-data
              experience from the web version onto this screen next.
            </Text>
          </Card>
        </Screen>
      ) : null}
    </>
  );
}

function StudentAttendanceSection({ title }: { title: string }) {
  const { user } = useAuth();
  const [permission, requestPermission] = useCameraPermissions();
  const [recentAttendance, setRecentAttendance] = useState<StudentAttendanceRecordItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [scanEnabled, setScanEnabled] = useState(true);

  const loadAttendance = useCallback(
    async (showRefresh = false) => {
      if (!user) {
        return;
      }

      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        setError('');
        const data = await getRecentStudentAttendance(user.id);
        setRecentAttendance(data);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Failed to load your recent attendance.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user]
  );

  useEffect(() => {
    void loadAttendance();
  }, [loadAttendance]);

  const handleScan = useCallback(
    async ({ data }: BarcodeScanningResult) => {
      if (!user || submitting || !scanEnabled) {
        return;
      }

      setSubmitting(true);
      setScanEnabled(false);
      setMessage('');
      setError('');

      try {
        const result = await markAttendanceFromQr(user.id, data);
        setMessage(result.message);
        await loadAttendance();
      } catch (scanError) {
        setError(scanError instanceof Error ? scanError.message : 'Unable to mark attendance from this QR code.');
      } finally {
        setSubmitting(false);
      }
    },
    [loadAttendance, scanEnabled, submitting, user]
  );

  const statusTone = useMemo(() => {
    if (message) {
      return styles.successText;
    }

    return styles.errorText;
  }, [message]);

  return (
    <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadAttendance(true)} />}>
      <Card>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>
          Scan the teacher&apos;s live QR code to mark yourself present for the current class session.
        </Text>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Scanner</Text>
        {permission === null ? (
          <View style={styles.centeredBlock}>
            <ActivityIndicator size="large" color="#2563eb" />
            <Text style={styles.helperText}>Checking camera permission...</Text>
          </View>
        ) : !permission.granted ? (
          <View style={styles.gapBlock}>
            <Text style={styles.bodyText}>
              Camera access is required to scan attendance QR codes on your phone.
            </Text>
            <Pressable onPress={() => void requestPermission()} style={styles.primaryButton}>
              <Text style={styles.buttonText}>Allow Camera Access</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.gapBlock}>
            <View style={styles.cameraShell}>
              <CameraView
                style={styles.camera}
                facing="back"
                barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                onBarcodeScanned={scanEnabled ? handleScan : undefined}
              />
              <View pointerEvents="none" style={styles.scanOverlay}>
                <View style={styles.scanFrame} />
              </View>
            </View>

            <Text style={styles.helperText}>
              {submitting
                ? 'Saving your attendance...'
                : scanEnabled
                  ? 'Align the QR code inside the frame.'
                  : 'Scan paused. Review the result below or scan again.'}
            </Text>

            {message || error ? <Text style={statusTone}>{message || error}</Text> : null}

            {!scanEnabled ? (
              <Pressable
                onPress={() => {
                  setMessage('');
                  setError('');
                  setScanEnabled(true);
                }}
                style={styles.primaryButton}
              >
                <Text style={styles.buttonText}>Scan Another Code</Text>
              </Pressable>
            ) : null}
          </View>
        )}
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Recent Attendance</Text>
        {loading ? (
          <View style={styles.centeredBlock}>
            <ActivityIndicator size="small" color="#2563eb" />
            <Text style={styles.helperText}>Loading your latest attendance history...</Text>
          </View>
        ) : recentAttendance.length > 0 ? (
          recentAttendance.map((item) => (
            <View key={item.id} style={styles.listItem}>
              <View style={styles.rowBetween}>
                <Text style={styles.listTitle}>{item.subject}</Text>
                <Text style={[styles.badge, item.status === 'present' ? styles.badgeSuccess : styles.badgeMuted]}>
                  {item.status.toUpperCase()}
                </Text>
              </View>
              <Text style={styles.listMeta}>
                {item.date} | {item.time}
              </Text>
            </View>
          ))
        ) : (
          <Text style={styles.helperText}>Your scanned attendance confirmations will appear here.</Text>
        )}
      </Card>
    </Screen>
  );
}

function StudentScheduleSection({ title }: { title: string }) {
  const { user } = useAuth();
  const [classes, setClasses] = useState<StudentScheduleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [studentMeta, setStudentMeta] = useState<{ semester: string; section: string; programme: string } | null>(null);

  const loadSchedule = useCallback(
    async (showRefresh = false) => {
      if (!user) {
        return;
      }

      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        setError('');
        const data = await getStudentSchedule(user.id);
        setClasses(data.classes);
        setStudentMeta({
          semester: data.profile.semester,
          section: data.profile.section,
          programme: data.profile.programme,
        });
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Failed to load your class schedule.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user]
  );

  useEffect(() => {
    void loadSchedule();
  }, [loadSchedule]);

  return (
    <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadSchedule(true)} />}>
      <Card>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>Your class timetable is filtered from live time slot data in Supabase.</Text>
        {studentMeta ? (
          <Text style={styles.metaLine}>
            {studentMeta.programme} | {studentMeta.semester} | {studentMeta.section}
          </Text>
        ) : null}
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Weekly Classes</Text>
        {loading ? (
          <View style={styles.centeredBlock}>
            <ActivityIndicator size="small" color="#2563eb" />
            <Text style={styles.helperText}>Loading your schedule...</Text>
          </View>
        ) : error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : classes.length > 0 ? (
          classes.map((item) => (
            <View key={item.id} style={styles.listItem}>
              <Text style={styles.listTitle}>{item.subject}</Text>
              <Text style={styles.listMeta}>
                {item.code} | {item.day} | {item.time}
              </Text>
              <Text style={styles.listMeta}>
                {item.section} | {item.room}
              </Text>
            </View>
          ))
        ) : (
          <Text style={styles.helperText}>No classes are assigned to your section yet.</Text>
        )}
      </Card>
    </Screen>
  );
}

function StudentRecordsSection({ title }: { title: string }) {
  const { user } = useAuth();
  const [records, setRecords] = useState<StudentRecordsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadRecords = useCallback(
    async (showRefresh = false) => {
      if (!user) {
        return;
      }

      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        setError('');
        const data = await getStudentRecords(user.id);
        setRecords(data);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Failed to load your attendance records.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user]
  );

  useEffect(() => {
    void loadRecords();
  }, [loadRecords]);

  return (
    <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadRecords(true)} />}>
      <Card>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>Track overall attendance health and subject-wise records on mobile.</Text>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Overview</Text>
        {loading ? (
          <View style={styles.centeredBlock}>
            <ActivityIndicator size="small" color="#2563eb" />
            <Text style={styles.helperText}>Loading attendance records...</Text>
          </View>
        ) : error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : records ? (
          <View style={styles.statsGrid}>
            <View style={styles.statTile}>
              <Text style={styles.statValue}>{records.overallStats.overallPercentage}%</Text>
              <Text style={styles.statLabel}>Overall Attendance</Text>
            </View>
            <View style={styles.statTile}>
              <Text style={styles.statValue}>{records.overallStats.classesAttended}</Text>
              <Text style={styles.statLabel}>Classes Attended</Text>
            </View>
            <View style={styles.statTile}>
              <Text style={styles.statValue}>{records.overallStats.currentStreak}</Text>
              <Text style={styles.statLabel}>Present Streak</Text>
            </View>
            <View style={styles.statTile}>
              <Text style={styles.statValue}>{records.overallStats.subjectsCount}</Text>
              <Text style={styles.statLabel}>Subjects</Text>
            </View>
          </View>
        ) : null}
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Subject Breakdown</Text>
        {loading ? null : records?.summaries.length ? (
          records.summaries.map((item) => (
            <View key={item.code} style={styles.listItem}>
              <View style={styles.rowBetween}>
                <Text style={styles.listTitle}>{item.subject}</Text>
                <Text style={styles.percentText}>{item.percentage}%</Text>
              </View>
              <Text style={styles.listMeta}>
                {item.code} | {item.attended}/{item.classesHeld} attended
              </Text>
            </View>
          ))
        ) : (
          <Text style={styles.helperText}>Subject-level attendance will appear once sessions are recorded.</Text>
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 10,
  },
  subtitle: {
    color: '#475569',
    fontSize: 15,
  },
  metaLine: {
    marginTop: 12,
    color: '#2563eb',
    fontSize: 13,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 12,
  },
  bodyText: {
    color: '#0f172a',
    fontSize: 15,
    lineHeight: 22,
  },
  helperText: {
    color: '#64748b',
    fontSize: 14,
  },
  centeredBlock: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    gap: 12,
  },
  gapBlock: {
    gap: 14,
  },
  cameraShell: {
    height: 300,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#0f172a',
  },
  camera: {
    flex: 1,
  },
  scanOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.18)',
  },
  scanFrame: {
    width: 190,
    height: 190,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: '#ffffff',
    backgroundColor: 'transparent',
  },
  primaryButton: {
    backgroundColor: '#2563eb',
    borderRadius: 14,
    alignItems: 'center',
    paddingVertical: 15,
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 16,
  },
  successText: {
    color: '#166534',
    fontSize: 14,
    fontWeight: '700',
  },
  errorText: {
    color: '#b91c1c',
    fontSize: 14,
    fontWeight: '700',
  },
  listItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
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
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    fontSize: 11,
    fontWeight: '800',
    overflow: 'hidden',
  },
  badgeSuccess: {
    backgroundColor: '#dcfce7',
    color: '#166534',
  },
  badgeMuted: {
    backgroundColor: '#e2e8f0',
    color: '#475569',
  },
  statsGrid: {
    gap: 10,
  },
  statTile: {
    padding: 14,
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
  percentText: {
    color: '#2563eb',
    fontSize: 13,
    fontWeight: '800',
  },
});
