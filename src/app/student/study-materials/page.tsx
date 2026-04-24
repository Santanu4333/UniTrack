'use client';

import DashboardLayout from '@/components/DashboardLayout';
import { useState } from 'react';

interface Material {
  id: string;
  title: string;
  subject: string;
  type: 'lecture_notes' | 'assignment' | 'syllabus' | 'video' | 'other';
  date: string;
  size: string;
  downloads: number;
}

export default function StudyMaterials() {
  const [materials, setMaterials] = useState<Material[]>([
    {
      id: 'mat1',
      title: 'Calculus Lecture Notes - Chapter 1',
      subject: 'Mathematics',
      type: 'lecture_notes',
      date: '2023-12-10',
      size: '2.4 MB',
      downloads: 142
    },
    {
      id: 'mat2',
      title: 'Physics Assignment 3',
      subject: 'Physics',
      type: 'assignment',
      date: '2023-12-08',
      size: '1.1 MB',
      downloads: 98
    },
    {
      id: 'mat3',
      title: 'Chemistry Syllabus - Semester 3',
      subject: 'Chemistry',
      type: 'syllabus',
      date: '2023-09-15',
      size: '0.8 MB',
      downloads: 256
    },
    {
      id: 'mat4',
      title: 'Introduction to Algorithms Video',
      subject: 'Computer Science',
      type: 'video',
      date: '2023-12-05',
      size: '15.2 MB',
      downloads: 87
    },
    {
      id: 'mat5',
      title: 'Organic Chemistry Lab Manual',
      subject: 'Chemistry',
      type: 'other',
      date: '2023-11-20',
      size: '3.7 MB',
      downloads: 112
    }
  ]);

  const [filters, setFilters] = useState({
    subject: '',
    type: ''
  });

  const materialTypeIcons = {
    lecture_notes: '📘',
    assignment: '📝',
    syllabus: '📋',
    video: '🎥',
    other: '📄'
  };

  const filteredMaterials = materials.filter(material => {
    return (
      (filters.subject === '' || material.subject.toLowerCase().includes(filters.subject.toLowerCase())) &&
      (filters.type === '' || material.type === filters.type)
    );
  });

  return (
    <DashboardLayout userType="student">
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Study Materials</h1>
            <p className="mt-2 text-lg text-gray-600">Access course materials, assignments, and resources</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          {/* Filters */}
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Filter Materials</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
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
                  Material Type
                </label>
                <select
                  id="type"
                  value={filters.type}
                  onChange={(e) => setFilters({...filters, type: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  <option value="">All Types</option>
                  <option value="lecture_notes">Lecture Notes</option>
                  <option value="assignment">Assignment</option>
                  <option value="syllabus">Syllabus</option>
                  <option value="video">Video</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
          </div>

          {/* Materials Grid */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredMaterials.map((material) => (
              <div key={material.id} className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow">
                <div className="p-6">
                  <div className="flex items-start">
                    <div className="text-2xl mr-3">
                      {materialTypeIcons[material.type]}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-medium text-gray-900 mb-1">{material.title}</h3>
                      <p className="text-sm text-gray-500 mb-2">{material.subject}</p>
                      
                      <div className="flex items-center text-xs text-gray-500 mb-3">
                        <span>{material.date}</span>
                        <span className="mx-2">•</span>
                        <span>{material.size}</span>
                        <span className="mx-2">•</span>
                        <span>{material.downloads} downloads</span>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          material.type === 'lecture_notes' ? 'bg-blue-100 text-blue-800' :
                          material.type === 'assignment' ? 'bg-yellow-100 text-yellow-800' :
                          material.type === 'syllabus' ? 'bg-green-100 text-green-800' :
                          material.type === 'video' ? 'bg-purple-100 text-purple-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {material.type.replace('_', ' ').charAt(0).toUpperCase() + material.type.replace('_', ' ').slice(1)}
                        </span>
                        
                        <button className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                          Download
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredMaterials.length === 0 && (
            <div className="text-center py-12">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No materials found</h3>
              <p className="mt-1 text-sm text-gray-500">Try adjusting your filters to find what you&apos;re looking for.</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}