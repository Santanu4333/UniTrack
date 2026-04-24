import { useState } from 'react';
import { Redirect } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Screen } from '../src/components/Screen';
import { Card } from '../src/components/Card';
import { useAuth } from '../src/providers/AuthProvider';

export default function LoginScreen() {
  const { user, loading, signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (user?.role === 'admin') {
    return <Redirect href="/admin" />;
  }

  if (user?.role === 'teacher') {
    return <Redirect href="/teacher" />;
  }

  if (user?.role === 'student') {
    return <Redirect href="/student" />;
  }

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }

    setSubmitting(true);
    const result = await signIn(email.trim(), password);
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
    }
  };

  return (
    <Screen contentStyle={styles.screenContent}>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>University Attendance</Text>
        <Text style={styles.title}>Mobile Login</Text>
        <Text style={styles.subtitle}>Use the same Supabase account you already use on the web app.</Text>
      </View>

      <Card>
        <Text style={styles.label}>Email</Text>
        <TextInput
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={(value) => {
            if (error) {
              setError('');
            }
            setEmail(value);
          }}
          placeholder="you@example.com"
          style={styles.input}
        />

        <Text style={[styles.label, styles.passwordLabel]}>Password</Text>
        <TextInput
          secureTextEntry
          value={password}
          onChangeText={(value) => {
            if (error) {
              setError('');
            }
            setPassword(value);
          }}
          placeholder="Enter password"
          style={styles.input}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable onPress={handleLogin} disabled={submitting} style={[styles.button, submitting && styles.buttonDisabled]}>
          <Text style={styles.buttonText}>{submitting ? 'Signing in...' : 'Sign In'}</Text>
        </Pressable>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f6f8fc',
  },
  screenContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  hero: {
    gap: 6,
    marginBottom: 8,
  },
  eyebrow: {
    color: '#2563eb',
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#0f172a',
  },
  subtitle: {
    fontSize: 15,
    color: '#475569',
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 8,
  },
  passwordLabel: {
    marginTop: 14,
  },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: '#0f172a',
    backgroundColor: '#f8fafc',
  },
  error: {
    marginTop: 12,
    color: '#b91c1c',
    fontSize: 14,
  },
  button: {
    marginTop: 18,
    backgroundColor: '#2563eb',
    borderRadius: 14,
    alignItems: 'center',
    paddingVertical: 15,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
});
