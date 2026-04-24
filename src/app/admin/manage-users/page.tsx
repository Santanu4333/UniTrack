'use client';

import { useEffect, useState, useCallback } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { RefreshCw, UserPlus, Search, AlertCircle, CheckCircle2, Users, GraduationCap } from 'lucide-react';

type UserRole = 'teacher' | 'student';

interface Teacher {
  id: string;
  name: string;
  email: string;
  role: 'teacher';
  employee_id?: string | null;
  department?: string | null;
  phone?: string | null;
  created_at?: string;
}

interface Student {
  id: string;
  name: string;
  email: string;
  role: 'student';
  student_id?: string | null;
  programme?: string | null;
  semester?: string | null;
  section?: string | null;
  created_at?: string;
}

interface FormData {
  name: string;
  email: string;
  phone: string;
  password: string;
  // Teacher fields
  employeeId: string;
  department: string;
  // Student fields
  enrollmentId: string;
  programme: string;
  semester: string;
  section: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  employeeId?: string;
  enrollmentId?: string;
}

const initialFormState: FormData = {
  name: '',
  email: '',
  phone: '',
  password: '',
  employeeId: '',
  department: '',
  enrollmentId: '',
  programme: '',
  semester: '',
  section: '',
};

export default function ManageUsers() {
  const [activeTab, setActiveTab] = useState<UserRole>('teacher');
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [showAddUserForm, setShowAddUserForm] = useState(false);
  const [formData, setFormData] = useState<FormData>(initialFormState);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [credentialsNotice, setCredentialsNotice] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      const endpoint = activeTab === 'teacher' ? '/api/admin/teachers' : '/api/admin/students';
      const response = await fetch(`${endpoint}?t=${Date.now()}`, {
        method: 'GET',
        credentials: 'include',
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || `Failed to load ${activeTab}s.`);
      }

      if (activeTab === 'teacher') {
        setTeachers(result.teachers ?? []);
      } else {
        setStudents(result.students ?? []);
      }
    } catch (error) {
      if (activeTab === 'teacher') setTeachers([]);
      else setStudents([]);
      
      setMessage(error instanceof Error ? error.message : `Failed to load ${activeTab}s.`);
      setIsError(true);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    if (errors[name as keyof FormErrors]) {
      setErrors((current) => ({
        ...current,
        [name]: '',
      }));
    }
  };

  const validateForm = () => {
    const nextErrors: FormErrors = {};

    if (!formData.name.trim()) nextErrors.name = 'Name is required.';
    if (!formData.email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!formData.password) {
      nextErrors.password = 'Password is required.';
    } else if (formData.password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.';
    }

    if (activeTab === 'teacher') {
      if (!formData.employeeId.trim()) nextErrors.employeeId = 'Employee ID is required.';
    } else {
      if (!formData.enrollmentId.trim()) nextErrors.enrollmentId = 'Enrollment ID is required.';
    }

    if (formData.phone.trim() && !/^[+\d\s-]{7,20}$/.test(formData.phone.trim())) {
      nextErrors.phone = 'Enter a valid phone number.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleAddUser = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setSubmitting(true);
      setMessage('');
      setIsError(false);
      setCredentialsNotice('');

      const endpoint = activeTab === 'teacher' ? '/api/admin/teachers' : '/api/admin/students';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || `Failed to create ${activeTab}.`);
      }

      setMessage(`${activeTab === 'teacher' ? 'Teacher' : 'Student'} account created successfully.`);
      setIsError(false);
      setCredentialsNotice(
        `Share these credentials securely: ${formData.email} / ${formData.password}`
      );
      setFormData(initialFormState);
      setShowAddUserForm(false);
      
      setTimeout(() => {
        loadUsers();
      }, 1000);
      
    } catch (error) {
      setMessage(error instanceof Error ? error.message : `Failed to create ${activeTab}.`);
      setIsError(true);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredTeachers = teachers.filter(t => 
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    t.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.employee_id?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.student_id?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout userType="admin">
      <div className="min-h-screen bg-gray-50/50 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          {/* Header & Tabs */}
          <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <h1 className="text-3xl font-black tracking-tight text-gray-900">
                User <span className="text-blue-600">Management</span>
              </h1>
              <p className="mt-1 text-sm font-medium text-gray-500">
                Provision and manage authenticated accounts for the university ecosystem.
              </p>
              
              {/* Tabs */}
              <div className="mt-6 flex gap-2 p-1 bg-gray-200/50 rounded-2xl w-fit">
                <button
                  onClick={() => { setActiveTab('teacher'); setShowAddUserForm(false); setMessage(''); }}
                  className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
                    activeTab === 'teacher' 
                      ? 'bg-white text-blue-600 shadow-sm' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Users className="h-4 w-4" />
                  Teachers
                </button>
                <button
                  onClick={() => { setActiveTab('student'); setShowAddUserForm(false); setMessage(''); }}
                  className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
                    activeTab === 'student' 
                      ? 'bg-white text-blue-600 shadow-sm' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <GraduationCap className="h-4 w-4" />
                  Students
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => loadUsers()}
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-gray-500 shadow-sm ring-1 ring-gray-200 transition-all hover:bg-gray-50 active:scale-95"
                title="Refresh List"
              >
                <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <button
                onClick={() => setShowAddUserForm(!showAddUserForm)}
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-700 active:scale-95"
              >
                <UserPlus className="h-4 w-4" />
                Add {activeTab === 'teacher' ? 'Teacher' : 'Student'}
              </button>
            </div>
          </div>

          {/* Messages */}
          {message && (
            <div
              className={`mb-6 flex items-center gap-3 rounded-2xl p-4 animate-in fade-in slide-in-from-top-4 ${
                isError ? 'bg-red-50 text-red-700 ring-1 ring-red-100' : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100'
              }`}
            >
              {isError ? <AlertCircle className="h-5 w-5" /> : <CheckCircle2 className="h-5 w-5" />}
              <p className="text-sm font-bold">{message}</p>
            </div>
          )}

          {credentialsNotice && (
            <div className="mb-6 rounded-2xl border border-blue-100 bg-blue-50 p-6 text-blue-800 shadow-sm animate-in zoom-in-95">
              <h4 className="mb-2 text-sm font-black uppercase tracking-widest text-blue-600">Credentials Generated</h4>
              <p className="text-lg font-bold">{credentialsNotice}</p>
              <p className="mt-2 text-xs font-medium text-blue-500">Ensure the user changes their password upon first login.</p>
            </div>
          )}

          {/* Add Form */}
          {showAddUserForm && (
            <div className="mb-10 overflow-hidden rounded-[32px] bg-white shadow-2xl ring-1 ring-gray-100 animate-in slide-in-from-top-10 duration-500">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6 text-white">
                <h2 className="text-xl font-bold">{activeTab === 'teacher' ? 'Teacher' : 'Student'} Provisioning</h2>
                <p className="text-sm opacity-80">Create a secure account for a new {activeTab}.</p>
              </div>
              <form onSubmit={handleAddUser} className="p-8">
                <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400">Full Name</label>
                    <input
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder={activeTab === 'teacher' ? "e.g. Dr. Sarah Connor" : "e.g. John Doe"}
                      className={`block w-full rounded-2xl border-0 bg-gray-50 px-4 py-4 text-gray-900 ring-1 ring-inset transition-all focus:ring-2 focus:ring-blue-600 ${
                        errors.name ? 'ring-red-500' : 'ring-gray-200'
                      }`}
                    />
                    {errors.name && <p className="text-xs font-bold text-red-500">{errors.name}</p>}
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400">Email Address</label>
                    <input
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="user@university.edu"
                      className={`block w-full rounded-2xl border-0 bg-gray-50 px-4 py-4 text-gray-900 ring-1 ring-inset transition-all focus:ring-2 focus:ring-blue-600 ${
                        errors.email ? 'ring-red-500' : 'ring-gray-200'
                      }`}
                    />
                    {errors.email && <p className="text-xs font-bold text-red-500">{errors.email}</p>}
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400">Temporary Password</label>
                    <input
                      name="password"
                      type="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder="Min. 8 characters"
                      className={`block w-full rounded-2xl border-0 bg-gray-50 px-4 py-4 text-gray-900 ring-1 ring-inset transition-all focus:ring-2 focus:ring-blue-600 ${
                        errors.password ? 'ring-red-500' : 'ring-gray-200'
                      }`}
                    />
                    {errors.password && <p className="text-xs font-bold text-red-500">{errors.password}</p>}
                  </div>

                  {activeTab === 'teacher' ? (
                    <>
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-gray-400">Employee ID</label>
                        <input
                          name="employeeId"
                          value={formData.employeeId}
                          onChange={handleInputChange}
                          placeholder="TCH-2024-001"
                          className={`block w-full rounded-2xl border-0 bg-gray-50 px-4 py-4 text-gray-900 ring-1 ring-inset transition-all focus:ring-2 focus:ring-blue-600 ${
                            errors.employeeId ? 'ring-red-500' : 'ring-gray-200'
                          }`}
                        />
                        {errors.employeeId && <p className="text-xs font-bold text-red-500">{errors.employeeId}</p>}
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-gray-400">Department</label>
                        <select
                          name="department"
                          value={formData.department}
                          onChange={handleInputChange}
                          className="block w-full rounded-2xl border-0 bg-gray-50 px-4 py-4 text-gray-900 ring-1 ring-inset ring-gray-200 focus:ring-2 focus:ring-blue-600"
                        >
                          <option value="">Select Department</option>
                          <option value="computer-science">Computer Science</option>
                          <option value="mathematics">Mathematics</option>
                          <option value="physics">Physics</option>
                          <option value="chemistry">Chemistry</option>
                          <option value="english">English</option>
                        </select>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-gray-400">Enrollment ID</label>
                        <input
                          name="enrollmentId"
                          value={formData.enrollmentId}
                          onChange={handleInputChange}
                          placeholder="STU-2024-500"
                          className={`block w-full rounded-2xl border-0 bg-gray-50 px-4 py-4 text-gray-900 ring-1 ring-inset transition-all focus:ring-2 focus:ring-blue-600 ${
                            errors.enrollmentId ? 'ring-red-500' : 'ring-gray-200'
                          }`}
                        />
                        {errors.enrollmentId && <p className="text-xs font-bold text-red-500">{errors.enrollmentId}</p>}
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-gray-400">Programme / Degree</label>
                        <input
                          name="programme"
                          value={formData.programme}
                          onChange={handleInputChange}
                          placeholder="e.g. B.Tech Computer Science"
                          className="block w-full rounded-2xl border-0 bg-gray-50 px-4 py-4 text-gray-900 ring-1 ring-inset ring-gray-200 focus:ring-2 focus:ring-blue-600"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-gray-400">Semester</label>
                        <select
                          name="semester"
                          value={formData.semester}
                          onChange={handleInputChange}
                          className="block w-full rounded-2xl border-0 bg-gray-50 px-4 py-4 text-gray-900 ring-1 ring-inset ring-gray-200 focus:ring-2 focus:ring-blue-600"
                        >
                          <option value="">Select Semester</option>
                          {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                            <option key={s} value={s.toString()}>Semester {s}</option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-gray-400">Section</label>
                        <input
                          name="section"
                          value={formData.section}
                          onChange={handleInputChange}
                          placeholder="e.g. A"
                          className="block w-full rounded-2xl border-0 bg-gray-50 px-4 py-4 text-gray-900 ring-1 ring-inset ring-gray-200 focus:ring-2 focus:ring-blue-600"
                        />
                      </div>
                    </>
                  )}
                  
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400">Phone Number</label>
                    <input
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="+1 234 567 890"
                      className={`block w-full rounded-2xl border-0 bg-gray-50 px-4 py-4 text-gray-900 ring-1 ring-inset transition-all focus:ring-2 focus:ring-blue-600 ${
                        errors.phone ? 'ring-red-500' : 'ring-gray-200'
                      }`}
                    />
                  </div>
                </div>

                <div className="mt-10 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowAddUserForm(false)}
                    className="rounded-xl px-6 py-3 text-sm font-bold text-gray-500 hover:bg-gray-100 transition-colors"
                  >
                    Discard
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-8 py-3 text-sm font-bold text-white shadow-xl shadow-blue-200 transition-all hover:bg-blue-700 disabled:opacity-50"
                  >
                    {submitting ? <RefreshCw className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                    {submitting ? 'Creating...' : `Finalize & Create ${activeTab === 'teacher' ? 'Teacher' : 'Student'}`}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* User List Table */}
          <div className="overflow-hidden rounded-[32px] bg-white shadow-sm ring-1 ring-gray-100">
            <div className="border-b border-gray-50 px-8 py-6">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <h3 className="text-lg font-bold text-gray-900">
                  Active {activeTab === 'teacher' ? 'Instructors' : 'Students'}
                </h3>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Quick search..."
                    className="rounded-xl border-0 bg-gray-50 pl-10 pr-4 py-2 text-sm ring-1 ring-gray-200 focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50/50">
                  <tr>
                    <th className="px-8 py-4 text-left text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">User Details</th>
                    <th className="px-8 py-4 text-left text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
                      {activeTab === 'teacher' ? 'Employee ID' : 'Enrollment ID'}
                    </th>
                    <th className="px-8 py-4 text-left text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
                      {activeTab === 'teacher' ? 'Department' : 'Programme / Sem'}
                    </th>
                    <th className="px-8 py-4 text-center text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {loading && (activeTab === 'teacher' ? teachers.length === 0 : students.length === 0) ? (
                    <tr>
                      <td colSpan={4} className="px-8 py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
                          <p className="text-sm font-bold text-gray-500">Synchronizing database...</p>
                        </div>
                      </td>
                    </tr>
                  ) : (activeTab === 'teacher' ? filteredTeachers.length > 0 : filteredStudents.length > 0) ? (
                    (activeTab === 'teacher' ? filteredTeachers : filteredStudents).map((user) => (
                      <tr key={user.id} className="group hover:bg-blue-50/30 transition-colors">
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 font-black text-blue-600 shadow-sm transition-transform group-hover:scale-110">
                              {user.name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="text-sm font-bold text-gray-900">{user.name}</div>
                              <div className="text-xs font-medium text-gray-400">{user.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <span className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-black text-gray-600 ring-1 ring-gray-200">
                            {activeTab === 'teacher' 
                              ? (user as Teacher).employee_id || 'N/A' 
                              : (user as Student).student_id || 'N/A'}
                          </span>
                        </td>
                        <td className="px-8 py-5">
                          {activeTab === 'teacher' ? (
                            <div className="text-sm font-bold text-gray-700 capitalize">
                              {(user as Teacher).department?.replace('-', ' ') || 'General'}
                            </div>
                          ) : (
                            <div>
                              <div className="text-sm font-bold text-gray-700">{(user as Student).programme || 'N/A'}</div>
                              <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                Sem {(user as Student).semester || '?'} • Sec {(user as Student).section || '?'}
                              </div>
                            </div>
                          )}
                        </td>
                        <td className="px-8 py-5">
                          <div className="flex justify-center">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-black text-emerald-600 ring-1 ring-emerald-100">
                              <div className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
                              ACTIVE
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="px-8 py-20 text-center">
                        <div className="mx-auto h-20 w-20 rounded-full bg-gray-50 flex items-center justify-center mb-4">
                          <Search className="h-10 w-10 text-gray-200" />
                        </div>
                        <h4 className="text-lg font-bold text-gray-900">No {activeTab === 'teacher' ? 'Teachers' : 'Students'} Found</h4>
                        <p className="text-sm text-gray-400 mt-1 max-w-xs mx-auto">
                          {searchQuery 
                            ? "No users match your current search criteria." 
                            : `Provision the first ${activeTab} account to get started.`}
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="bg-gray-50/50 px-8 py-4 border-t border-gray-50">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                System Records: {activeTab === 'teacher' ? filteredTeachers.length : filteredStudents.length} Active {activeTab}s
              </p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
