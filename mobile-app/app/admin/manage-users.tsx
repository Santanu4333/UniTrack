import { Stack } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import { Card } from '../../src/components/Card';
import { Screen } from '../../src/components/Screen';
import { createTeacher, getTeachers, type MobileTeacher } from '../../src/lib/adminApi';

const initialForm = {
  name: '',
  email: '',
  phone: '',
  password: '',
  employeeId: '',
  department: '',
};

export default function AdminManageUsersScreen() {
  const [teachers, setTeachers] = useState<MobileTeacher[]>([]);
  const [form, setForm] = useState(initialForm);
  const [showForm, setShowForm] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [credentialsNotice, setCredentialsNotice] = useState('');
  const [error, setError] = useState('');

  const loadTeachers = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const result = await getTeachers();
      setTeachers(result);
      setError('');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Failed to load teachers.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadTeachers();
  }, [loadTeachers]);

  const handleCreate = async () => {
    try {
      setSubmitting(true);
      await createTeacher(form);
      setMessage('Teacher account created successfully.');
      setCredentialsNotice(`Share these credentials securely: ${form.email} / ${form.password}`);
      setForm(initialForm);
      setShowForm(false);
      await loadTeachers();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Failed to create teacher.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'Manage Users' }} />
      <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadTeachers(true)} />}>
        <Card>
          <Text style={styles.title}>Manage Teachers</Text>
          <Text style={styles.subtitle}>Create real teacher accounts and review live teacher records from mobile.</Text>
        </Card>

        {message ? <Card><Text style={styles.successText}>{message}</Text></Card> : null}
        {credentialsNotice ? <Card><Text style={styles.noticeText}>{credentialsNotice}</Text></Card> : null}
        {error ? <Card><Text style={styles.errorText}>{error}</Text></Card> : null}

        <Card>
          <Pressable style={styles.primaryButton} onPress={() => setShowForm((value) => !value)}>
            <Text style={styles.primaryButtonText}>{showForm ? 'Hide Form' : 'Add New Teacher'}</Text>
          </Pressable>

          {showForm ? (
            <View style={styles.form}>
              {([
                ['name', 'Full Name'],
                ['email', 'Email Address'],
                ['password', 'Temporary Password'],
                ['employeeId', 'Employee ID'],
                ['phone', 'Phone (Optional)'],
                ['department', 'Department (Optional)'],
              ] as const).map(([key, label]) => (
                <View key={key}>
                  <Text style={styles.label}>{label}</Text>
                  <TextInput
                    value={form[key]}
                    onChangeText={(value) => setForm((current) => ({ ...current, [key]: value }))}
                    secureTextEntry={key === 'password'}
                    autoCapitalize={key === 'email' ? 'none' : 'words'}
                    style={styles.input}
                  />
                </View>
              ))}
              <Pressable style={styles.primaryButton} onPress={() => void handleCreate()} disabled={submitting}>
                <Text style={styles.primaryButtonText}>{submitting ? 'Creating...' : 'Create Teacher Account'}</Text>
              </Pressable>
            </View>
          ) : null}
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>Teacher List</Text>
          {loading ? (
            <Text style={styles.bodyText}>Loading teachers...</Text>
          ) : teachers.length ? (
            teachers.map((teacher) => (
              <View key={teacher.id} style={styles.listItem}>
                <Text style={styles.listTitle}>{teacher.name || 'N/A'}</Text>
                <Text style={styles.bodyText}>{teacher.email || 'N/A'}</Text>
                <Text style={styles.bodyText}>
                  {teacher.employee_id || 'N/A'} | {teacher.department || 'Not set'}
                </Text>
              </View>
            ))
          ) : (
            <Text style={styles.bodyText}>No teachers yet.</Text>
          )}
        </Card>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', color: '#1d4ed8' },
  subtitle: { marginTop: 6, fontSize: 14, color: '#475569' },
  successText: { color: '#166534', fontSize: 14, fontWeight: '600' },
  noticeText: { color: '#92400e', fontSize: 14, fontWeight: '600' },
  errorText: { color: '#b91c1c', fontSize: 14, fontWeight: '600' },
  primaryButton: { backgroundColor: '#2563eb', borderRadius: 14, alignItems: 'center', paddingVertical: 14 },
  primaryButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  form: { marginTop: 14, gap: 12 },
  label: { color: '#0f172a', fontWeight: '700' },
  input: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: '#fff' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: 10 },
  bodyText: { color: '#64748b', fontSize: 13 },
  listItem: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  listTitle: { fontSize: 15, fontWeight: '700', color: '#0f172a' },
});
