'use client';

import DashboardLayout from '@/components/DashboardLayout';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Camera, Edit3, Save, X } from 'lucide-react';

interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: string;
  avatar_url?: string;
  bio?: string;
  department?: string;
  phone?: string;
  enrollment_id?: string;
  semester?: string;
  section?: string;
  created_at: string;
}

type EditableProfileField =
  | 'name'
  | 'department'
  | 'phone'
  | 'bio'
  | 'avatar_url'
  | 'enrollment_id'
  | 'semester'
  | 'section';

export default function StudentProfilePage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState<Partial<UserProfile>>({});
  const [uploading, setUploading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      // Get current user session
      const sessionResult = await supabase.auth.getSession();
      const session = sessionResult.data?.session;
      if (!session?.user) return;

      // Fetch user profile from database
      const { data, error } = await supabase
        .from('users')
        .select('id, email, name, role, avatar_url, bio, phone, enrollment_id, semester, section, created_at')
        .eq('id', session.user.id)
        .maybeSingle<UserProfile>();

      if (error) throw error;

      setUser(data);
      setEditData(data ?? {});
    } catch {
      // Silently handle profile fetch error
    } finally {
      setLoading(false);
    }
  };

  const handleEditToggle = () => {
    setEditing(!editing);
    if (!editing) {
      setEditData({ ...user } as Partial<UserProfile>);
      setAvatarPreview(null);
    }
  };

  const handleInputChange = (field: EditableProfileField, value: string) => {
    setEditData(prev => ({ ...prev, [field]: value }));
  };

  const handleSaveProfile = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return;

      const { error } = await supabase
        .from('users')
        .update({
          name: editData.name,
          bio: editData.bio,
          phone: editData.phone,
          enrollment_id: editData.enrollment_id,
          semester: editData.semester,
          section: editData.section,
        })
        .eq('id', session.user.id);

      if (error) throw error;

      setUser(prev => (prev ? { ...prev, ...editData } : prev));
      setEditing(false);
    } catch {
      // Silently handle profile update error
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0]) return;

    const file = e.target.files[0];
    const fileName = `${user?.id}/avatar/${Date.now()}_${file.name}`;
    
    setUploading(true);
    
    try {
      // Upload file to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL
      const {
        data: { publicUrl },
      } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      // Update user profile with avatar URL
      const sessionResult = await supabase.auth.getSession();
      const session = sessionResult.data?.session;
      if (!session?.user) return;

      const { error: updateError } = await supabase
        .from('users')
        .update({ avatar_url: publicUrl })
        .eq('id', session.user.id);

      if (updateError) throw updateError;

      // Update local state
      setUser(prev => ({ ...prev!, avatar_url: publicUrl } as UserProfile));
      setEditData(prev => ({ ...prev, avatar_url: publicUrl } as Partial<UserProfile>));
      
      // Set preview
      setAvatarPreview(publicUrl);
    } catch {
      // Silently handle avatar upload error
    } finally {
      setUploading(false);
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

  if (!user) {
    return (
      <DashboardLayout userType="student">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
          <strong className="font-bold">Error! </strong>
          <span className="block sm:inline">Could not load user profile.</span>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userType="student">
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white shadow rounded-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-indigo-700 p-6 text-white">
            <div className="flex items-center space-x-6">
              <div className="relative">
                <div className="w-24 h-24 rounded-full bg-gray-200 border-4 border-white flex items-center justify-center overflow-hidden">
                  {user.avatar_url || avatarPreview ? (
                    <img 
                      src={avatarPreview || user.avatar_url!} 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-300 flex items-center justify-center">
                      <span className="text-3xl font-bold text-gray-600">
                        {user.name?.charAt(0)?.toUpperCase() || 'U'}
                      </span>
                    </div>
                  )}
                </div>
                {editing && (
                  <label className="absolute bottom-0 right-0 bg-blue-500 rounded-full p-2 cursor-pointer hover:bg-blue-600 transition-colors">
                    <Camera className="w-4 h-4 text-white" />
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
              <div>
                <h1 className="text-2xl font-bold">{user.name}</h1>
                <p className="opacity-90">@{user.email}</p>
                <div className="mt-2 flex items-center space-x-4">
                  <span className="bg-purple-500 bg-opacity-30 px-3 py-1 rounded-full text-sm">
                    {user.role?.toUpperCase()}
                  </span>
                  <span className="text-sm opacity-80">
                    Enrollment ID: {user.enrollment_id || 'N/A'}
                  </span>
                  <span className="text-sm opacity-80">
                    {user.semester && user.section ? `${user.semester} ${user.section}` : 'N/A'}
                  </span>
                  <span className="text-sm opacity-80">
                    Member since {new Date(user.created_at).getFullYear()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-800">Profile Information</h2>
              <button
                onClick={handleEditToggle}
                className={`flex items-center space-x-2 px-4 py-2 rounded-md ${
                  editing 
                    ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' 
                    : 'bg-purple-600 text-white hover:bg-purple-700'
                }`}
              >
                {editing ? (
                  <>
                    <X className="w-4 h-4" />
                    <span>Cancel</span>
                  </>
                ) : (
                  <>
                    <Edit3 className="w-4 h-4" />
                    <span>Edit Profile</span>
                  </>
                )}
              </button>
            </div>

            {editing ? (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={editData.name || ''}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={user.email}
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Enrollment ID</label>
                  <input
                    type="text"
                    value={editData.enrollment_id || ''}
                    onChange={(e) => handleInputChange('enrollment_id', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Semester</label>
                    <input
                      type="text"
                      value={editData.semester || ''}
                      onChange={(e) => handleInputChange('semester', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Section</label>
                    <input
                      type="text"
                      value={editData.section || ''}
                      onChange={(e) => handleInputChange('section', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                  <input
                    type="text"
                    value={editData.department || ''}
                    onChange={(e) => handleInputChange('department', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={editData.phone || ''}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                  <textarea
                    value={editData.bio || ''}
                    onChange={(e) => handleInputChange('bio', e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={handleSaveProfile}
                    disabled={uploading}
                    className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    <span>{uploading ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                  <button
                    onClick={handleEditToggle}
                    className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Full Name</h3>
                    <p className="text-gray-900">{user.name}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Email</h3>
                    <p className="text-gray-900">{user.email}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Role</h3>
                    <p className="text-gray-900 capitalize">{user.role}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Enrollment ID</h3>
                    <p className="text-gray-900">{user.enrollment_id || 'N/A'}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Semester</h3>
                    <p className="text-gray-900">{user.semester || 'Not specified'}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Section</h3>
                    <p className="text-gray-900">{user.section || 'Not specified'}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Department</h3>
                    <p className="text-gray-900">{user.department || 'Not specified'}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Phone</h3>
                    <p className="text-gray-900">{user.phone || 'Not provided'}</p>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500">Bio</h3>
                  <p className="text-gray-900 mt-1">{user.bio || 'No bio provided'}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Additional Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Account Security</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Password</span>
                <a href="/student/settings" className="text-purple-600 hover:text-purple-800">Change</a>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Two-factor Authentication</span>
                <span className="text-gray-400">Disabled</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Login History</span>
                <a href="#" className="text-purple-600 hover:text-purple-800">View</a>
              </div>
            </div>
          </div>

          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Preferences</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Email Notifications</span>
                <span className="text-green-600">On</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Push Notifications</span>
                <span className="text-green-600">On</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Theme</span>
                <span className="text-gray-600">Light</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
