'use client';

import DashboardLayout from '@/components/DashboardLayout';
import { useState, useEffect } from 'react';
import { Bell, Shield, Globe, Lock, Eye, EyeOff } from 'lucide-react';
import { changeCurrentUserPassword, fetchOrCreateUserSettings, getCurrentSessionUser, updateCurrentUserSettings } from '@/lib/accountSettings';

interface UserSettings {
  id: string;
  email_notifications: boolean;
  push_notifications: boolean;
  theme: 'light' | 'dark';
  two_factor_auth: boolean;
  privacy_level: 'public' | 'friends' | 'private';
  auto_backup: boolean;
  language: string;
  attendance_notifications: boolean;
  grade_updates: boolean;
  assignment_reminders: boolean;
}

export default function StudentSettingsPage() {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const user = await getCurrentSessionUser();
      if (!user) return;

      const data = await fetchOrCreateUserSettings<Omit<UserSettings, 'id'>>(user.id, {
        email_notifications: true,
        push_notifications: true,
        theme: 'light',
        two_factor_auth: false,
        privacy_level: 'friends',
        auto_backup: true,
        language: 'en',
        attendance_notifications: true,
        grade_updates: true,
        assignment_reminders: true,
      });

      setSettings({ id: user.id, ...data });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to load settings.');
    } finally {
      setLoading(false);
    }
  };

  const handleSettingChange = (setting: keyof UserSettings, value: UserSettings[keyof UserSettings]) => {
    setSettings(prev => prev ? { ...prev, [setting]: value } : null);
  };

  const saveSettings = async () => {
    if (!settings) return;

    setSaving(true);
    try {
      const user = await getCurrentSessionUser();
      if (!user) return;

      await updateCurrentUserSettings(user.id, {
        email_notifications: settings.email_notifications,
        push_notifications: settings.push_notifications,
        theme: settings.theme,
        two_factor_auth: settings.two_factor_auth,
        privacy_level: settings.privacy_level,
        auto_backup: settings.auto_backup,
        language: settings.language,
        attendance_notifications: settings.attendance_notifications,
        grade_updates: settings.grade_updates,
        assignment_reminders: settings.assignment_reminders,
      });

      setMessage('Settings saved successfully.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Failed to save settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setMessage('New passwords do not match.');
      return;
    }

    if (passwordForm.new_password.length < 6) {
      setMessage('New password must be at least 6 characters.');
      return;
    }

    try {
      await changeCurrentUserPassword(passwordForm.current_password, passwordForm.new_password);
      
      setPasswordForm({
        current_password: '',
        new_password: '',
        confirm_password: ''
      });
      setMessage('Password changed successfully.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Failed to change password. Please try again.');
    }
  };

  if (loading) {
    return (
      <DashboardLayout userType="student">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userType="student">
      <div className="max-w-4xl mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600">Manage your account settings and preferences</p>
        </div>

        {message && (
          <div className={`mb-6 rounded-lg p-4 ${message.toLowerCase().includes('failed') || message.toLowerCase().includes('incorrect') || message.toLowerCase().includes('unable') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-white shadow rounded-lg p-6">
              <nav className="space-y-2">
                <a href="#account" className="flex items-center space-x-3 px-4 py-2 bg-purple-50 text-purple-700 rounded-md">
                  <Shield className="w-5 h-5" />
                  <span>Account Settings</span>
                </a>
                <a href="#security" className="flex items-center space-x-3 px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-md">
                  <Lock className="w-5 h-5" />
                  <span>Security</span>
                </a>
                <a href="#notifications" className="flex items-center space-x-3 px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-md">
                  <Bell className="w-5 h-5" />
                  <span>Notifications</span>
                </a>
                <a href="#academic-settings" className="flex items-center space-x-3 px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-md">
                  <Bell className="w-5 h-5" />
                  <span>Academic Notifications</span>
                </a>
                <a href="#privacy" className="flex items-center space-x-3 px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-md">
                  <Eye className="w-5 h-5" />
                  <span>Privacy</span>
                </a>
                <a href="#appearance" className="flex items-center space-x-3 px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-md">
                  <Globe className="w-5 h-5" />
                  <span>Appearance</span>
                </a>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Account Settings */}
            <div id="account" className="bg-white shadow rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Account Settings</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Language</label>
                  <select
                    value={settings?.language || 'en'}
                    onChange={(e) => handleSettingChange('language', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="en">English</option>
                    <option value="es">Spanish</option>
                    <option value="fr">French</option>
                    <option value="de">German</option>
                    <option value="zh">Chinese</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Auto Backup</label>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={settings?.auto_backup}
                      onChange={(e) => handleSettingChange('auto_backup', e.target.checked)}
                      className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-600">Automatically backup your data</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Security Settings */}
            <div id="security" className="bg-white shadow rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Security Settings</h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Two-Factor Authentication</label>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={settings?.two_factor_auth}
                      onChange={(e) => handleSettingChange('two_factor_auth', e.target.checked)}
                      className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-600">Enable two-factor authentication for added security</span>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Change Password</h3>
                  
                  <form onSubmit={handleChangePassword} className="space-y-4">
                    <div className="relative">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                      <input
                        type={showPasswords.current ? "text" : "password"}
                        value={passwordForm.current_password}
                        onChange={(e) => setPasswordForm({...passwordForm, current_password: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                        placeholder="Enter current password"
                        required
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                        onClick={() => setShowPasswords({...showPasswords, current: !showPasswords.current})}
                      >
                        {showPasswords.current ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>

                    <div className="relative">
                      <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                      <input
                        type={showPasswords.new ? "text" : "password"}
                        value={passwordForm.new_password}
                        onChange={(e) => setPasswordForm({...passwordForm, new_password: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                        placeholder="Enter new password"
                        required
                        minLength={6}
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                        onClick={() => setShowPasswords({...showPasswords, new: !showPasswords.new})}
                      >
                        {showPasswords.new ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>

                    <div className="relative">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                      <input
                        type={showPasswords.confirm ? "text" : "password"}
                        value={passwordForm.confirm_password}
                        onChange={(e) => setPasswordForm({...passwordForm, confirm_password: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                        placeholder="Confirm new password"
                        required
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                        onClick={() => setShowPasswords({...showPasswords, confirm: !showPasswords.confirm})}
                      >
                        {showPasswords.confirm ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                    >
                      Change Password
                    </button>
                  </form>
                </div>
              </div>
            </div>

            {/* Notification Settings */}
            <div id="notifications" className="bg-white shadow rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">General Notification Settings</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email Notifications</label>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={settings?.email_notifications}
                      onChange={(e) => handleSettingChange('email_notifications', e.target.checked)}
                      className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-600">Receive notifications via email</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Push Notifications</label>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={settings?.push_notifications}
                      onChange={(e) => handleSettingChange('push_notifications', e.target.checked)}
                      className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-600">Receive push notifications on your devices</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Academic Notification Settings */}
            <div id="academic-settings" className="bg-white shadow rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Academic Notification Settings</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Attendance Notifications</label>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={settings?.attendance_notifications}
                      onChange={(e) => handleSettingChange('attendance_notifications', e.target.checked)}
                      className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-600">Receive notifications about your attendance status</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Grade Updates</label>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={settings?.grade_updates}
                      onChange={(e) => handleSettingChange('grade_updates', e.target.checked)}
                      className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-600">Receive notifications when grades are updated</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Assignment Reminders</label>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={settings?.assignment_reminders}
                      onChange={(e) => handleSettingChange('assignment_reminders', e.target.checked)}
                      className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-600">Receive reminders for upcoming assignments</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Privacy Settings */}
            <div id="privacy" className="bg-white shadow rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Privacy Settings</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Privacy Level</label>
                  <select
                    value={settings?.privacy_level || 'friends'}
                    onChange={(e) => handleSettingChange('privacy_level', e.target.value as UserSettings['privacy_level'])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="public">Public - Everyone can see</option>
                    <option value="friends">Friends only</option>
                    <option value="private">Private - Only you can see</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Appearance Settings */}
            <div id="appearance" className="bg-white shadow rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Appearance Settings</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Theme</label>
                  <select
                    value={settings?.theme || 'light'}
                    onChange={(e) => handleSettingChange('theme', e.target.value as UserSettings['theme'])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Save Button */}
            <div className="bg-white shadow rounded-lg p-6">
              <button
                onClick={saveSettings}
                disabled={saving}
                className="bg-purple-600 text-white px-6 py-2 rounded-md hover:bg-purple-700 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save All Settings'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
