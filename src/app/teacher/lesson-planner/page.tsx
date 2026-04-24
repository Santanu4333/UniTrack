'use client';

import DashboardLayout from '@/components/DashboardLayout';
import { useState } from 'react';

interface LessonPlan {
  id: string;
  title: string;
  subject: string;
  date: string;
  duration: string;
  topic: string;
  objectives: string[];
  resources: string[];
  status: 'draft' | 'published' | 'archived';
}

export default function LessonPlanner() {
  const [lessonPlans, setLessonPlans] = useState<LessonPlan[]>([
    {
      id: '1',
      title: 'Introduction to Algebra',
      subject: 'Mathematics',
      date: '2023-12-15',
      duration: '50 minutes',
      topic: 'Basic Algebraic Expressions',
      objectives: [
        'Understand variables and constants',
        'Learn to simplify algebraic expressions',
        'Practice solving basic equations'
      ],
      resources: [
        'Textbook Chapter 3',
        'Algebra worksheet',
        'Interactive whiteboard'
      ],
      status: 'published'
    },
    {
      id: '2',
      title: 'Newton\'s Laws of Motion',
      subject: 'Physics',
      date: '2023-12-16',
      duration: '75 minutes',
      topic: 'Fundamental Principles of Mechanics',
      objectives: [
        'State Newton\'s three laws of motion',
        'Apply the laws to real-world examples',
        'Calculate forces using Newton\'s second law'
      ],
      resources: [
        'Physics textbook Chapter 5',
        'Video demonstrations',
        'Laboratory equipment'
      ],
      status: 'draft'
    }
  ]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newLesson, setNewLesson] = useState({
    title: '',
    subject: '',
    date: '',
    duration: '50 minutes',
    topic: '',
    objectives: [''],
    resources: ['']
  });

  const addObjective = () => {
    setNewLesson({
      ...newLesson,
      objectives: [...newLesson.objectives, '']
    });
  };

  const updateObjective = (index: number, value: string) => {
    const updatedObjectives = [...newLesson.objectives];
    updatedObjectives[index] = value;
    setNewLesson({
      ...newLesson,
      objectives: updatedObjectives
    });
  };

  const addResource = () => {
    setNewLesson({
      ...newLesson,
      resources: [...newLesson.resources, '']
    });
  };

  const updateResource = (index: number, value: string) => {
    const updatedResources = [...newLesson.resources];
    updatedResources[index] = value;
    setNewLesson({
      ...newLesson,
      resources: updatedResources
    });
  };

  const handleAddLesson = (e: React.FormEvent) => {
    e.preventDefault();
    
    const lessonPlan: LessonPlan = {
      id: `lesson-${Date.now()}`,
      ...newLesson,
      status: 'draft'
    };

    setLessonPlans([lessonPlan, ...lessonPlans]);
    setNewLesson({
      title: '',
      subject: '',
      date: '',
      duration: '50 minutes',
      topic: '',
      objectives: [''],
      resources: ['']
    });
    setShowAddForm(false);
  };

  return (
    <DashboardLayout userType="teacher">
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Lesson Planner</h1>
            <p className="mt-2 text-lg text-gray-600">Create, manage, and organize your lesson plans</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 mt-6">
          <div className="bg-white shadow rounded-lg p-6">
            {/* Add Lesson Button */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-800">Your Lesson Plans</h2>
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                + Add New Lesson
              </button>
            </div>

            {/* Add Lesson Form */}
            {showAddForm && (
              <div className="mb-8 bg-gray-50 rounded-lg p-6 border border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Lesson Plan</h3>
                <form onSubmit={handleAddLesson}>
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                        Lesson Title
                      </label>
                      <input
                        type="text"
                        id="title"
                        value={newLesson.title}
                        onChange={(e) => setNewLesson({...newLesson, title: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        placeholder="Enter lesson title"
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
                        Subject
                      </label>
                      <input
                        type="text"
                        id="subject"
                        value={newLesson.subject}
                        onChange={(e) => setNewLesson({...newLesson, subject: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        placeholder="Enter subject"
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
                        Date
                      </label>
                      <input
                        type="date"
                        id="date"
                        value={newLesson.date}
                        onChange={(e) => setNewLesson({...newLesson, date: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="duration" className="block text-sm font-medium text-gray-700 mb-1">
                        Duration
                      </label>
                      <select
                        id="duration"
                        value={newLesson.duration}
                        onChange={(e) => setNewLesson({...newLesson, duration: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      >
                        <option value="30 minutes">30 minutes</option>
                        <option value="45 minutes">45 minutes</option>
                        <option value="50 minutes">50 minutes</option>
                        <option value="60 minutes">60 minutes</option>
                        <option value="75 minutes">75 minutes</option>
                        <option value="90 minutes">90 minutes</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="topic" className="block text-sm font-medium text-gray-700 mb-1">
                        Topic
                      </label>
                      <input
                        type="text"
                        id="topic"
                        value={newLesson.topic}
                        onChange={(e) => setNewLesson({...newLesson, topic: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        placeholder="Enter lesson topic"
                        required
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Learning Objectives
                      </label>
                      {newLesson.objectives.map((objective, index) => (
                        <div key={index} className="flex mb-2">
                          <input
                            type="text"
                            value={objective}
                            onChange={(e) => updateObjective(index, e.target.value)}
                            className="flex-grow block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            placeholder={`Objective ${index + 1}`}
                          />
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={addObjective}
                        className="mt-2 inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-sm font-medium rounded text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                      >
                        + Add Objective
                      </button>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Resources Needed
                      </label>
                      {newLesson.resources.map((resource, index) => (
                        <div key={index} className="flex mb-2">
                          <input
                            type="text"
                            value={resource}
                            onChange={(e) => updateResource(index, e.target.value)}
                            className="flex-grow block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            placeholder={`Resource ${index + 1}`}
                          />
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={addResource}
                        className="mt-2 inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-sm font-medium rounded text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                      >
                        + Add Resource
                      </button>
                    </div>
                  </div>

                  <div className="mt-6 flex justify-end space-x-3">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      Save Lesson Plan
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Lesson Plans List */}
            <div className="space-y-6">
              {lessonPlans.map((lesson) => (
                <div key={lesson.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">{lesson.title}</h3>
                      <div className="mt-1 flex items-center space-x-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {lesson.subject}
                        </span>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          {lesson.date}
                        </span>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                          {lesson.duration}
                        </span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          lesson.status === 'published' 
                            ? 'bg-green-100 text-green-800' 
                            : lesson.status === 'draft' 
                              ? 'bg-yellow-100 text-yellow-800' 
                              : 'bg-gray-100 text-gray-800'
                        }`}>
                          {lesson.status.charAt(0).toUpperCase() + lesson.status.slice(1)}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-gray-600">
                        <span className="font-medium">Topic:</span> {lesson.topic}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <button className="inline-flex items-center px-3 py-1 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                        Edit
                      </button>
                      <button className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
                        Share
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Learning Objectives</h4>
                      <ul className="list-disc pl-5 space-y-1">
                        {lesson.objectives.map((obj, idx) => (
                          <li key={idx} className="text-sm text-gray-600">{obj}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Resources</h4>
                      <ul className="list-disc pl-5 space-y-1">
                        {lesson.resources.map((res, idx) => (
                          <li key={idx} className="text-sm text-gray-600">{res}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="flex justify-between items-center">
                      <div className="text-sm text-gray-500">
                        Created for: {lesson.subject} class
                      </div>
                      <div className="flex space-x-2">
                        <button className="text-sm text-blue-600 hover:text-blue-900">
                          Print Plan
                        </button>
                        <button className="text-sm text-blue-600 hover:text-blue-900">
                          Export
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {lessonPlans.length === 0 && (
              <div className="text-center py-12">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900">No lesson plans</h3>
                <p className="mt-1 text-sm text-gray-500">Get started by creating a new lesson plan.</p>
                <div className="mt-6">
                  <button
                    onClick={() => setShowAddForm(true)}
                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    Create your first lesson plan
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}