'use client';

import DashboardLayout from '@/components/DashboardLayout';
import { useState } from 'react';

interface Grade {
  id: string;
  subject: string;
  subjectCode: string;
  assignment: string;
  type: 'exam' | 'quiz' | 'assignment' | 'project' | 'participation';
  score: number;
  maxScore: number;
  percentage: number;
  date: string;
  status: 'graded' | 'pending' | 'submitted';
}

export default function Grades() {
  const [grades, setGrades] = useState<Grade[]>([
    {
      id: 'g1',
      subject: 'Mathematics',
      subjectCode: 'MATH-101',
      assignment: 'Midterm Exam',
      type: 'exam',
      score: 85,
      maxScore: 100,
      percentage: 85,
      date: '2023-11-15',
      status: 'graded'
    },
    {
      id: 'g2',
      subject: 'Physics',
      subjectCode: 'PHYS-101',
      assignment: 'Quiz #3',
      type: 'quiz',
      score: 22,
      maxScore: 25,
      percentage: 88,
      date: '2023-12-05',
      status: 'graded'
    },
    {
      id: 'g3',
      subject: 'Chemistry',
      subjectCode: 'CHEM-101',
      assignment: 'Lab Report',
      type: 'assignment',
      score: 42,
      maxScore: 50,
      percentage: 84,
      date: '2023-12-10',
      status: 'graded'
    },
    {
      id: 'g4',
      subject: 'Computer Science',
      subjectCode: 'CS-101',
      assignment: 'Programming Project',
      type: 'project',
      score: 0,
      maxScore: 100,
      percentage: 0,
      date: '2023-12-15',
      status: 'pending'
    },
    {
      id: 'g5',
      subject: 'English',
      subjectCode: 'ENG-101',
      assignment: 'Essay Submission',
      type: 'assignment',
      score: 0,
      maxScore: 100,
      percentage: 0,
      date: '2023-12-12',
      status: 'submitted'
    }
  ]);

  const [filters, setFilters] = useState({
    subject: '',
    type: '',
    status: ''
  });

  const calculateGPA = (): number => {
    const gradedGrades = grades.filter(g => g.status === 'graded');
    if (gradedGrades.length === 0) return 0;
    
    const totalPoints = gradedGrades.reduce((sum, grade) => sum + grade.percentage, 0);
    return parseFloat((totalPoints / gradedGrades.length).toFixed(2));
  };

  const filteredGrades = grades.filter(grade => {
    return (
      (filters.subject === '' || grade.subject.toLowerCase().includes(filters.subject.toLowerCase())) &&
      (filters.type === '' || grade.type === filters.type) &&
      (filters.status === '' || grade.status === filters.status)
    );
  });

  return (
    <DashboardLayout userType="student">
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Grades</h1>
            <p className="mt-2 text-lg text-gray-600">View your academic performance and scores</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          {/* GPA Summary */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-6">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-blue-500 rounded-md p-3">
                    <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Current GPA</dt>
                      <dd className="flex items-baseline">
                        <div className="text-2xl font-semibold text-gray-900">{calculateGPA()}</div>
                        <div className="ml-2 text-sm text-gray-500">/ 100</div>
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-green-500 rounded-md p-3">
                    <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Completed</dt>
                      <dd className="flex items-baseline">
                        <div className="text-2xl font-semibold text-gray-900">
                          {grades.filter(g => g.status === 'graded').length}
                        </div>
                        <div className="ml-2 text-sm text-gray-500">assignments</div>
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-yellow-500 rounded-md p-3">
                    <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Pending</dt>
                      <dd className="flex items-baseline">
                        <div className="text-2xl font-semibold text-gray-900">
                          {grades.filter(g => g.status === 'pending').length}
                        </div>
                        <div className="ml-2 text-sm text-gray-500">to grade</div>
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-purple-500 rounded-md p-3">
                    <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10m-9 4H7a2 2 0 01-2-2V9a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2h-4" />
                    </svg>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Submitted</dt>
                      <dd className="flex items-baseline">
                        <div className="text-2xl font-semibold text-gray-900">
                          {grades.filter(g => g.status === 'submitted').length}
                        </div>
                        <div className="ml-2 text-sm text-gray-500">assignments</div>
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Filter Grades</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  id="subject"
                  value={filters.subject}
                  onChange={(e) => setFilters({...filters, subject: e.target.value})}
                  placeholder="Filter by subject"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">
                  Assignment Type
                </label>
                <select
                  id="type"
                  value={filters.type}
                  onChange={(e) => setFilters({...filters, type: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  <option value="">All Types</option>
                  <option value="exam">Exam</option>
                  <option value="quiz">Quiz</option>
                  <option value="assignment">Assignment</option>
                  <option value="project">Project</option>
                  <option value="participation">Participation</option>
                </select>
              </div>

              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  id="status"
                  value={filters.status}
                  onChange={(e) => setFilters({...filters, status: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  <option value="">All Statuses</option>
                  <option value="graded">Graded</option>
                  <option value="pending">Pending</option>
                  <option value="submitted">Submitted</option>
                </select>
              </div>
            </div>
          </div>

          {/* Grades Table */}
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Grade Details</h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">
                Showing {filteredGrades.length} of {grades.length} assignments
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Subject
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Assignment
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Score
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Percentage
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredGrades.map((grade) => (
                    <tr key={grade.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{grade.subject}</div>
                        <div className="text-sm text-gray-500">{grade.subjectCode}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{grade.assignment}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          grade.type === 'exam' ? 'bg-blue-100 text-blue-800' :
                          grade.type === 'quiz' ? 'bg-green-100 text-green-800' :
                          grade.type === 'assignment' ? 'bg-yellow-100 text-yellow-800' :
                          grade.type === 'project' ? 'bg-purple-100 text-purple-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {grade.type.charAt(0).toUpperCase() + grade.type.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {grade.score}/{grade.maxScore}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{grade.percentage}%</div>
                        <div className="mt-1 w-full bg-gray-200 rounded-full h-1.5">
                          <div 
                            className={`h-1.5 rounded-full ${
                              grade.percentage >= 90 ? 'bg-green-600' :
                              grade.percentage >= 80 ? 'bg-blue-600' :
                              grade.percentage >= 70 ? 'bg-yellow-500' :
                              grade.percentage >= 60 ? 'bg-orange-500' :
                              'bg-red-600'
                            }`} 
                            style={{ width: `${grade.percentage}%` }}
                          ></div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {grade.date}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          grade.status === 'graded' ? 'bg-green-100 text-green-800' :
                          grade.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {grade.status.charAt(0).toUpperCase() + grade.status.slice(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredGrades.length === 0 && (
              <div className="text-center py-12">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900">No grades found</h3>
                <p className="mt-1 text-sm text-gray-500">Try adjusting your filters to find what you&apos;re looking for.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}