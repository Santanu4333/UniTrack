'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';

interface Section {
  id: string;
  name: string;
}

interface NotificationItem {
  id: string;
  title: string;
  content: string;
  type: 'announcement' | 'alert' | 'reminder' | 'info' | 'credentials';
  recipients: 'All Students' | 'All Teachers' | 'All Users' | 'Specific Section';
  status: 'draft' | 'sent' | 'scheduled';
  created_at: string;
  sent_at?: string | null;
  section_id?: string | null;
  sections?: { name: string } | { name: string }[] | null;
}

interface NotificationFormState {
  title: string;
  content: string;
  type: NotificationItem['type'];
  recipients: NotificationItem['recipients'];
  sectionId: string;
}

const initialForm: NotificationFormState = {
  title: '',
  content: '',
  type: 'announcement',
  recipients: 'All Students',
  sectionId: '',
};

function getSectionName(value: NotificationItem['sections']) {
  return Array.isArray(value) ? value[0]?.name ?? '' : value?.name ?? '';
}

export default function Notifications() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [showCompose, setShowCompose] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const loadNotifications = async () => {
    try {
      setLoading(true);

      const [notificationsResponse, academicsResponse] = await Promise.all([
        fetch('/api/admin/notifications', { credentials: 'include' }),
        fetch('/api/admin/academics', { credentials: 'include' }),
      ]);

      const notificationsResult = await notificationsResponse.json();
      const academicsResult = await academicsResponse.json();

      if (!notificationsResponse.ok) {
        throw new Error(notificationsResult.error || 'Failed to load notifications.');
      }

      if (!academicsResponse.ok) {
        throw new Error(academicsResult.error || 'Failed to load sections.');
      }

      setNotifications(notificationsResult.notifications ?? []);
      setSections((academicsResult.sections ?? []).map((section: { id: string; name: string }) => ({ id: section.id, name: section.name })));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Failed to load notifications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadNotifications();
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      setMessage('');

      const response = await fetch('/api/admin/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(form),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Failed to create notification.');
      }

      setForm(initialForm);
      setShowCompose(false);
      setMessage('Notification stored successfully.');
      await loadNotifications();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Failed to create notification.');
    } finally {
      setSubmitting(false);
    }
  };

  const resendNotification = async (notificationId: string) => {
    try {
      setMessage('');
      const response = await fetch('/api/admin/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ mode: 'resend', notificationId }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Failed to resend notification.');
      }

      setMessage('Notification resent and logged successfully.');
      await loadNotifications();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Failed to resend notification.');
    }
  };

  return (
    <DashboardLayout userType="admin">
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
            <p className="mt-2 text-lg text-gray-600">Create persistent announcements and keep an audit trail in Supabase.</p>
          </div>

          {message && (
            <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 p-4 text-blue-800">
              {message}
            </div>
          )}
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-800">Notification History</h2>
            <button
              onClick={() => setShowCompose((current) => !current)}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              {showCompose ? 'Close Composer' : 'Compose Notification'}
            </button>
          </div>

          {showCompose && (
            <div className="mb-8 rounded-lg border border-gray-200 bg-white p-6 shadow">
              <h3 className="text-lg font-medium text-gray-900">Compose New Notification</h3>
              <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
                <input
                  value={form.title}
                  onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                  placeholder="Title"
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-black"
                  required
                />
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <select
                    value={form.type}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        type: event.target.value as typeof current.type,
                      }))
                    }
                    className="rounded-md border border-gray-300 px-3 py-2 text-black bg-white"
                  >
                    <option value="announcement">Announcement</option>
                    <option value="alert">Alert</option>
                    <option value="reminder">Reminder</option>
                    <option value="info">Information</option>
                    <option value="credentials">Credentials</option>
                  </select>
                  <select
                    value={form.recipients}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        recipients: event.target.value as typeof current.recipients,
                        sectionId: event.target.value === 'Specific Section' ? current.sectionId : '',
                      }))
                    }
                    className="rounded-md border border-gray-300 px-3 py-2 text-black bg-white"
                  >
                    <option value="All Students">All Students</option>
                    <option value="All Teachers">All Teachers</option>
                    <option value="All Users">All Users</option>
                    <option value="Specific Section">Specific Section</option>
                  </select>
                </div>

                {form.recipients === 'Specific Section' && (
                  <select
                    value={form.sectionId}
                    onChange={(event) => setForm((current) => ({ ...current, sectionId: event.target.value }))}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-black bg-white"
                    required
                  >
                    <option value="">Select section</option>
                    {sections.map((section) => (
                      <option key={section.id} value={section.id}>
                        {section.name}
                      </option>
                    ))}
                  </select>
                )}

                <textarea
                  value={form.content}
                  onChange={(event) => setForm((current) => ({ ...current, content: event.target.value }))}
                  placeholder="Notification content"
                  rows={5}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-black"
                  required
                />

                <div className="flex gap-3">
                  <button
                    disabled={submitting}
                    className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                  >
                    {submitting ? 'Sending...' : 'Send Notification'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setForm(initialForm);
                      setShowCompose(false);
                    }}
                    className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="space-y-4">
            {loading ? (
              <div className="rounded-lg bg-white p-6 shadow text-gray-500">Loading notifications...</div>
            ) : notifications.length ? (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`rounded-lg border p-6 shadow-sm ${
                    notification.type === 'announcement'
                      ? 'border-blue-200 bg-blue-50'
                      : notification.type === 'alert'
                        ? 'border-red-200 bg-red-50'
                        : notification.type === 'reminder'
                          ? 'border-yellow-200 bg-yellow-50'
                          : notification.type === 'credentials'
                            ? 'border-purple-200 bg-purple-50'
                            : 'border-gray-200 bg-gray-50'
                  }`}
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-white/80 px-2.5 py-1 text-xs font-medium text-gray-800 capitalize">
                          {notification.type}
                        </span>
                        <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-800 capitalize">
                          {notification.status}
                        </span>
                      </div>
                      <h3 className="mt-2 text-lg font-medium text-gray-900">{notification.title}</h3>
                    </div>
                    <div className="text-sm text-gray-500">
                      {new Date(notification.sent_at || notification.created_at).toLocaleString()}
                    </div>
                  </div>

                  <p className="mt-4 text-gray-700">{notification.content}</p>

                  <div className="mt-4 flex flex-col gap-2 text-sm text-gray-600 md:flex-row md:items-center md:justify-between">
                    <div>
                      Recipients: {notification.recipients}
                      {notification.recipients === 'Specific Section' && getSectionName(notification.sections)
                        ? ` (${getSectionName(notification.sections)})`
                        : ''}
                    </div>
                    <button
                      onClick={() => void resendNotification(notification.id)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      Resend
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-lg bg-white p-10 text-center shadow">
                <h3 className="text-lg font-medium text-gray-900">No notifications yet</h3>
                <p className="mt-2 text-sm text-gray-500">Compose your first notification to start building a persistent history.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
