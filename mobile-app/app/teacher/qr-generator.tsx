import { Stack } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Card } from '../../src/components/Card';
import { Screen } from '../../src/components/Screen';
import {
  createTeacherQrCode,
  getLiveAttendanceForQr,
  getTeacherQrSessionData,
  type LiveAttendanceRecord,
  type TeacherSelectOption,
} from '../../src/lib/teacherData';
import { supabase } from '../../src/lib/supabase';
import { useAuth } from '../../src/providers/AuthProvider';

export default function TeacherQrGeneratorScreen() {
  const { user } = useAuth();
  const [semesters, setSemesters] = useState<TeacherSelectOption[]>([]);
  const [subjects, setSubjects] = useState<TeacherSelectOption[]>([]);
  const [sections, setSections] = useState<TeacherSelectOption[]>([]);
  const [selectedSemester, setSelectedSemester] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [qrData, setQrData] = useState('');
  const [qrId, setQrId] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [liveAttendance, setLiveAttendance] = useState<LiveAttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const selectedSubjectRecord = useMemo(
    () => subjects.find((item) => item.id === selectedSubject),
    [selectedSubject, subjects]
  );
  const selectedSectionRecord = useMemo(
    () => sections.find((item) => item.id === selectedSection),
    [selectedSection, sections]
  );

  const loadData = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const data = await getTeacherQrSessionData(selectedSemester || undefined);
      setSemesters(data.semesters);
      setSubjects(data.subjects);
      setSections(data.sections);
      setError('');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Failed to load QR generator data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedSemester]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (!qrId) {
      setLiveAttendance([]);
      return;
    }

    const reload = async () => {
      const records = await getLiveAttendanceForQr(qrId);
      setLiveAttendance(records);
    };

    void reload();
    const channel = supabase
      .channel(`mobile-qr-attendance-${qrId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'attendance_records', filter: `qr_code_id=eq.${qrId}` }, () => {
        void reload();
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [qrId]);

  const countdown = useMemo(() => {
    if (!expiresAt) {
      return '00:00';
    }

    const remaining = Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000));
    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }, [expiresAt]);

  const handleGenerate = async () => {
    if (!user || !selectedSemester || !selectedSubjectRecord || !selectedSectionRecord) {
      setError('Select a semester, subject, and section before generating a QR code.');
      return;
    }

    try {
      setSubmitting(true);
      const result = await createTeacherQrCode({
        teacherId: user.id,
        semesterId: selectedSemester,
        subject: selectedSubjectRecord,
        section: selectedSectionRecord,
        customMessage,
      });
      setQrData(result.qrData);
      setQrId(result.qrId);
      setExpiresAt(result.expiresAt);
      setLiveAttendance([]);
      setError('');
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : 'Unable to create the QR code.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'QR Generator' }} />
      <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadData(true)} />}>
        <Card>
          <Text style={styles.title}>QR Code Generator</Text>
          <Text style={styles.subtitle}>Generate live attendance QR codes tied to your real Supabase records.</Text>
        </Card>

        {error ? (
          <Card>
            <Text style={styles.errorText}>{error}</Text>
          </Card>
        ) : null}

        <Card>
          <Text style={styles.sectionTitle}>Session Setup</Text>
          {loading ? (
            <ActivityIndicator size="small" color="#166534" />
          ) : (
            <View style={styles.form}>
              <Text style={styles.label}>Semester</Text>
              {semesters.map((semester) => (
                <Pressable
                  key={semester.id}
                  style={[styles.choiceChip, selectedSemester === semester.id && styles.choiceChipActive]}
                  onPress={() => setSelectedSemester(semester.id)}
                >
                  <Text style={[styles.choiceText, selectedSemester === semester.id && styles.choiceTextActive]}>{semester.name}</Text>
                </Pressable>
              ))}

              <Text style={styles.label}>Subject</Text>
              {subjects.length ? subjects.map((subject) => (
                <Pressable
                  key={subject.id}
                  style={[styles.choiceChip, selectedSubject === subject.id && styles.choiceChipActive]}
                  onPress={() => setSelectedSubject(subject.id)}
                >
                  <Text style={[styles.choiceText, selectedSubject === subject.id && styles.choiceTextActive]}>
                    {subject.name}{subject.code ? ` (${subject.code})` : ''}
                  </Text>
                </Pressable>
              )) : <Text style={styles.helperText}>Choose a semester to load subjects.</Text>}

              <Text style={styles.label}>Section</Text>
              {sections.length ? sections.map((section) => (
                <Pressable
                  key={section.id}
                  style={[styles.choiceChip, selectedSection === section.id && styles.choiceChipActive]}
                  onPress={() => setSelectedSection(section.id)}
                >
                  <Text style={[styles.choiceText, selectedSection === section.id && styles.choiceTextActive]}>{section.name}</Text>
                </Pressable>
              )) : <Text style={styles.helperText}>Choose a semester to load sections.</Text>}

              <Text style={styles.label}>Custom Message</Text>
              <TextInput
                value={customMessage}
                onChangeText={setCustomMessage}
                placeholder="Optional message for students"
                style={styles.input}
              />

              <Pressable style={styles.primaryButton} onPress={() => void handleGenerate()} disabled={submitting}>
                <Text style={styles.primaryButtonText}>{submitting ? 'Generating...' : 'Generate QR'}</Text>
              </Pressable>
            </View>
          )}
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>Live QR</Text>
          {qrData ? (
            <View style={styles.qrWrap}>
              <QRCode value={qrData} size={220} />
              <Text style={styles.countdown}>Expires in {countdown}</Text>
              <Text style={styles.helperText}>{customMessage.trim() || 'Mark your attendance'}</Text>
            </View>
          ) : (
            <Text style={styles.helperText}>Generate a session to show the QR code here.</Text>
          )}
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>Live Attendance Stream</Text>
          {liveAttendance.length ? (
            liveAttendance.map((record) => (
              <View key={record.id} style={styles.listItem}>
                <Text style={styles.listTitle}>{record.studentName}</Text>
                <Text style={styles.listMeta}>{record.studentIdentifier}</Text>
                <Text style={styles.listMeta}>{record.recordedAt} | {record.status}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.helperText}>
              {qrId ? 'No students have scanned this QR code yet.' : 'Generate a QR code to start tracking live attendance.'}
            </Text>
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
  form: { gap: 10 },
  label: { marginTop: 4, fontWeight: '700', color: '#0f172a' },
  choiceChip: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: 14, backgroundColor: '#f1f5f9' },
  choiceChipActive: { backgroundColor: '#dcfce7' },
  choiceText: { color: '#334155', fontWeight: '600' },
  choiceTextActive: { color: '#166534' },
  helperText: { color: '#64748b', fontSize: 14 },
  input: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: '#fff' },
  primaryButton: { marginTop: 6, backgroundColor: '#166534', borderRadius: 14, alignItems: 'center', paddingVertical: 14 },
  primaryButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  qrWrap: { alignItems: 'center', gap: 12, paddingVertical: 8 },
  countdown: { fontSize: 15, fontWeight: '800', color: '#b91c1c' },
  listItem: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  listTitle: { fontSize: 15, fontWeight: '700', color: '#0f172a' },
  listMeta: { marginTop: 4, color: '#64748b', fontSize: 13 },
});
