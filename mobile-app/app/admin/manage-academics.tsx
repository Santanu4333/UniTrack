import { Stack } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import { Card } from '../../src/components/Card';
import { Screen } from '../../src/components/Screen';
import {
  createAcademicRecord,
  deleteAcademicRecord,
  getAcademics,
  updateAcademicRecord,
  type AcademicSection,
  type AcademicSemester,
  type AcademicSubject,
} from '../../src/lib/adminApi';

type EntityType = 'semester' | 'section' | 'subject';

const initialSemesterForm = { name: '', start_date: '', end_date: '', is_active: 'true' };
const initialSectionForm = { name: '', semester_id: '', capacity: '60' };
const initialSubjectForm = { name: '', code: '', semester_id: '', credits: '4' };

function getSemesterName(value: { name: string } | { name: string }[] | null | undefined) {
  return Array.isArray(value) ? value[0]?.name ?? 'Unknown Semester' : value?.name ?? 'Unknown Semester';
}

function EntityCard<T extends { id: string }>(props: {
  title: string;
  loading: boolean;
  items: T[];
  form: Record<string, string>;
  fields: string[];
  onChange: (key: string, value: string) => void;
  onSave: () => void;
  onEdit: (item: T) => void;
  onDelete: (item: T) => void;
  renderItem: (item: T) => string;
}) {
  return (
    <Card>
      <Text style={styles.sectionTitle}>{props.title}</Text>
      <View style={styles.form}>
        {props.fields.map((field) => (
          <View key={field}>
            <Text style={styles.label}>{field}</Text>
            <TextInput
              value={props.form[field]}
              onChangeText={(value) => props.onChange(field, value)}
              autoCapitalize={field === 'code' ? 'characters' : 'none'}
              style={styles.input}
            />
          </View>
        ))}
        <Pressable style={styles.primaryButton} onPress={props.onSave}>
          <Text style={styles.primaryButtonText}>Save {props.title}</Text>
        </Pressable>
      </View>

      <View style={styles.itemList}>
        {props.loading ? (
          <Text style={styles.bodyText}>Loading {props.title.toLowerCase()}...</Text>
        ) : props.items.length ? (
          props.items.map((item) => (
            <View key={item.id} style={styles.listItem}>
              <Text style={styles.listTitle}>{props.renderItem(item)}</Text>
              <View style={styles.actionRow}>
                <Text style={styles.linkText} onPress={() => props.onEdit(item)}>Edit</Text>
                <Text style={[styles.linkText, styles.deleteText]} onPress={() => props.onDelete(item)}>Delete</Text>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.bodyText}>No items yet.</Text>
        )}
      </View>
    </Card>
  );
}

export default function AdminManageAcademicsScreen() {
  const [semesters, setSemesters] = useState<AcademicSemester[]>([]);
  const [sections, setSections] = useState<AcademicSection[]>([]);
  const [subjects, setSubjects] = useState<AcademicSubject[]>([]);
  const [semesterForm, setSemesterForm] = useState(initialSemesterForm);
  const [sectionForm, setSectionForm] = useState(initialSectionForm);
  const [subjectForm, setSubjectForm] = useState(initialSubjectForm);
  const [editing, setEditing] = useState<{ entity: EntityType; id: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadAcademics = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const result = await getAcademics();
      setSemesters(result.semesters);
      setSections(result.sections);
      setSubjects(result.subjects);
      setError('');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Failed to load academic records.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadAcademics();
  }, [loadAcademics]);

  const activeSemesterCount = useMemo(() => semesters.filter((semester) => semester.is_active).length, [semesters]);

  const submitEntity = async (entity: EntityType) => {
    try {
      if (entity === 'semester') {
        const payload = {
          name: semesterForm.name,
          start_date: semesterForm.start_date,
          end_date: semesterForm.end_date,
          is_active: semesterForm.is_active === 'true',
        };
        if (editing?.entity === entity) {
          await updateAcademicRecord(entity, editing.id, payload);
        } else {
          await createAcademicRecord(entity, payload);
        }
        setSemesterForm(initialSemesterForm);
      } else if (entity === 'section') {
        const payload = {
          name: sectionForm.name,
          semester_id: sectionForm.semester_id,
          capacity: Number(sectionForm.capacity),
        };
        if (editing?.entity === entity) {
          await updateAcademicRecord(entity, editing.id, payload);
        } else {
          await createAcademicRecord(entity, payload);
        }
        setSectionForm(initialSectionForm);
      } else {
        const payload = {
          name: subjectForm.name,
          code: subjectForm.code.toUpperCase(),
          semester_id: subjectForm.semester_id,
          credits: Number(subjectForm.credits),
        };
        if (editing?.entity === entity) {
          await updateAcademicRecord(entity, editing.id, payload);
        } else {
          await createAcademicRecord(entity, payload);
        }
        setSubjectForm(initialSubjectForm);
      }

      setEditing(null);
      setMessage(`${entity} saved successfully.`);
      await loadAcademics();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : `Failed to save ${entity}.`);
    }
  };

  const startEditing = (entity: EntityType, item: AcademicSemester | AcademicSection | AcademicSubject) => {
    setEditing({ entity, id: item.id });

    if (entity === 'semester') {
      const semester = item as AcademicSemester;
      setSemesterForm({
        name: semester.name,
        start_date: semester.start_date,
        end_date: semester.end_date,
        is_active: semester.is_active ? 'true' : 'false',
      });
    } else if (entity === 'section') {
      const section = item as AcademicSection;
      setSectionForm({
        name: section.name,
        semester_id: section.semester_id,
        capacity: String(section.capacity),
      });
    } else {
      const subject = item as AcademicSubject;
      setSubjectForm({
        name: subject.name,
        code: subject.code,
        semester_id: subject.semester_id,
        credits: String(subject.credits),
      });
    }
  };

  const handleDelete = async (entity: EntityType, id: string) => {
    try {
      await deleteAcademicRecord(entity, id);
      await loadAcademics();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : `Failed to delete ${entity}.`);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'Manage Academics' }} />
      <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadAcademics(true)} />}>
        <Card>
          <Text style={styles.title}>Academic Structure</Text>
          <Text style={styles.subtitle}>Manage live semesters, sections, and subjects stored in Supabase.</Text>
        </Card>

        {message ? <Card><Text style={styles.successText}>{message}</Text></Card> : null}
        {error ? <Card><Text style={styles.errorText}>{error}</Text></Card> : null}

        <Card>
          <Text style={styles.sectionTitle}>Snapshot</Text>
          <Text style={styles.bodyText}>Semesters: {semesters.length}</Text>
          <Text style={styles.bodyText}>Active Semesters: {activeSemesterCount}</Text>
          <Text style={styles.bodyText}>Sections: {sections.length}</Text>
          <Text style={styles.bodyText}>Subjects: {subjects.length}</Text>
        </Card>

        <EntityCard
          title="Semesters"
          loading={loading}
          items={semesters}
          form={semesterForm}
          fields={['name', 'start_date', 'end_date', 'is_active']}
          onChange={(key, value) => setSemesterForm((current) => ({ ...current, [key]: value }))}
          onSave={() => void submitEntity('semester')}
          onEdit={(item) => startEditing('semester', item)}
          onDelete={(item) => void handleDelete('semester', item.id)}
          renderItem={(semester) => `${semester.name} | ${semester.start_date} to ${semester.end_date}`}
        />

        <EntityCard
          title="Sections"
          loading={loading}
          items={sections}
          form={sectionForm}
          fields={['name', 'semester_id', 'capacity']}
          onChange={(key, value) => setSectionForm((current) => ({ ...current, [key]: value }))}
          onSave={() => void submitEntity('section')}
          onEdit={(item) => startEditing('section', item)}
          onDelete={(item) => void handleDelete('section', item.id)}
          renderItem={(section) => `${section.name} | ${getSemesterName(section.semesters)} | Capacity ${section.capacity}`}
        />

        <EntityCard
          title="Subjects"
          loading={loading}
          items={subjects}
          form={subjectForm}
          fields={['name', 'code', 'semester_id', 'credits']}
          onChange={(key, value) => setSubjectForm((current) => ({ ...current, [key]: value }))}
          onSave={() => void submitEntity('subject')}
          onEdit={(item) => startEditing('subject', item)}
          onDelete={(item) => void handleDelete('subject', item.id)}
          renderItem={(subject) => `${subject.name} (${subject.code}) | ${getSemesterName(subject.semesters)} | Credits ${subject.credits}`}
        />
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', color: '#1d4ed8' },
  subtitle: { marginTop: 6, fontSize: 14, color: '#475569' },
  successText: { color: '#1d4ed8', fontSize: 14, fontWeight: '600' },
  errorText: { color: '#b91c1c', fontSize: 14, fontWeight: '600' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: 10 },
  bodyText: { color: '#64748b', fontSize: 13 },
  form: { gap: 10 },
  label: { color: '#0f172a', fontWeight: '700' },
  input: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: '#fff' },
  primaryButton: { backgroundColor: '#2563eb', borderRadius: 14, alignItems: 'center', paddingVertical: 14 },
  primaryButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  itemList: { marginTop: 14 },
  listItem: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  listTitle: { fontSize: 14, fontWeight: '700', color: '#0f172a' },
  actionRow: { flexDirection: 'row', gap: 16, marginTop: 6 },
  linkText: { color: '#1d4ed8', fontWeight: '700' },
  deleteText: { color: '#b91c1c' },
});
