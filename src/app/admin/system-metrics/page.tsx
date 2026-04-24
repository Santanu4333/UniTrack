'use client';

import DashboardLayout from '@/components/DashboardLayout';
import { useState, useEffect } from 'react';

interface Metric {
  id: string;
  name: string;
  currentValue: number;
  previousValue: number;
  unit: string;
  trend: 'up' | 'down';
  description: string;
}

interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warning' | 'error';
  message: string;
  source: string;
}

export default function SystemMetrics() {
  const [metrics, setMetrics] = useState<Metric[]>([
    {
      id: '1',
      name: 'Server Uptime',
      currentValue: 99.9,
      previousValue: 99.7,
      unit: '%',
      trend: 'up',
      description: 'Percentage of time the system is operational'
    },
    {
      id: '2',
      name: 'Response Time',
      currentValue: 125,
      previousValue: 140,
      unit: 'ms',
      trend: 'down',
      description: 'Average response time for API requests'
    },
    {
      id: '3',
      name: 'Active Users',
      currentValue: 124,
      previousValue: 118,
      unit: 'users',
      trend: 'up',
      description: 'Number of active users in the last 15 minutes'
    },
    {
      id: '4',
      name: 'DB Connections',
      currentValue: 24,
      previousValue: 22,
      unit: 'connections',
      trend: 'up',
      description: 'Current database connections'
    }
  ]);

  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 'log1',
      timestamp: '2023-12-15 10:30:15',
      level: 'info',
      message: 'System started successfully',
      source: 'server'
    },
    {
      id: 'log2',
      timestamp: '2023-12-15 10:32:45',
      level: 'info',
      message: 'New user registered: john@example.com',
      source: 'auth'
    },
    {
      id: 'log3',
      timestamp: '2023-12-15 10:45:22',
      level: 'warning',
      message: 'High memory usage detected',
      source: 'monitoring'
    },
    {
      id: 'log4',
      timestamp: '2023-12-15 11:15:30',
      level: 'info',
      message: 'Database backup completed',
      source: 'backup'
    },
    {
      id: 'log5',
      timestamp: '2023-12-15 11:30:10',
      level: 'info',
      message: 'New attendance record created',
      source: 'api'
    }
  ]);

  const [timeRange, setTimeRange] = useState<'hour' | 'day' | 'week' | 'month'>('day');

  // Simulate live updates
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => prev.map(metric => {
        if (metric.id === '3') { // Active Users
          const change = Math.floor(Math.random() * 5) - 2; // Random change between -2 and +2
          const newValue = Math.max(0, metric.currentValue + change);
          return {
            ...metric,
            previousValue: metric.currentValue,
            currentValue: newValue,
            trend: change >= 0 ? 'up' : 'down'
          };
        }
        return metric;
      }));
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <DashboardLayout userType="admin">
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900">System Metrics</h1>
            <p className="mt-2 text-lg text-gray-600">Monitor system usage and performance</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          {/* Time Range Selector */}
          <div className="flex justify-end mb-6">
            <div className="inline-flex rounded-md shadow-sm" role="group">
              {(['hour', 'day', 'week', 'month'] as const).map(range => (
                <button
                  key={range}
                  type="button"
                  className={`px-4 py-2 text-sm font-medium ${
                    timeRange === range
                      ? 'z-10 bg-blue-600 border-blue-600 text-white'
                      : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                  } border-t border-b border-l first:rounded-l-lg last:rounded-r-lg last:border-r`}
                  onClick={() => setTimeRange(range)}
                >
                  {range.charAt(0).toUpperCase() + range.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* System Metrics Grid */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            {metrics.map((metric) => (
              <div key={metric.id} className="bg-white overflow-hidden shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 bg-blue-500 rounded-md p-3">
                      <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">{metric.name}</dt>
                        <dd className="flex items-baseline">
                          <div className="text-2xl font-semibold text-gray-900">
                            {metric.currentValue}{metric.unit}
                          </div>
                          <div className={`ml-2 flex items-center text-sm font-semibold ${
                            metric.trend === 'up' ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {metric.trend === 'up' ? (
                              <svg className="self-center flex-shrink-0 h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                              </svg>
                            ) : (
                              <svg className="self-center flex-shrink-0 h-5 w-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M14.707 10.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L9 12.586V5a1 1 0 012 0v7.586l2.293-2.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            )}
                            <span className="sr-only">
                              {metric.trend === 'up' ? 'Increased' : 'Decreased'} by
                            </span>
                            {Math.abs(metric.currentValue - metric.previousValue)}{metric.unit}
                          </div>
                        </dd>
                      </dl>
                    </div>
                  </div>
                  <div className="mt-4">
                    <p className="text-sm text-gray-500">{metric.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Performance Charts Placeholder */}
          <div className="bg-white shadow rounded-lg p-6 mb-8">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Performance Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-gray-200 rounded-lg p-4">
                <h3 className="text-md font-medium text-gray-900 mb-2">CPU Usage</h3>
                <div className="h-64 flex items-center justify-center bg-gray-50 rounded">
                  <p className="text-gray-500">CPU Usage Chart</p>
                </div>
              </div>
              <div className="border border-gray-200 rounded-lg p-4">
                <h3 className="text-md font-medium text-gray-900 mb-2">Memory Usage</h3>
                <div className="h-64 flex items-center justify-center bg-gray-50 rounded">
                  <p className="text-gray-500">Memory Usage Chart</p>
                </div>
              </div>
            </div>
          </div>

          {/* System Logs */}
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg leading-6 font-medium text-gray-900">System Logs</h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">Recent system events and error logs</p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Timestamp
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Level
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Source
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Message
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {log.timestamp}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          log.level === 'info' ? 'bg-blue-100 text-blue-800' :
                          log.level === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {log.level.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {log.source}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 max-w-md">
                        {log.message}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="bg-gray-50 px-4 py-4 border-t border-gray-200">
              <div className="flex justify-between">
                <div className="text-sm text-gray-700">
                  Showing <span className="font-medium">1</span> to <span className="font-medium">{logs.length}</span> of{' '}
                  <span className="font-medium">{logs.length}</span> results
                </div>
                <div className="flex space-x-2">
                  <button 
                    className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={() => {
                      alert('Previous page would load here. In a real application, this would show the previous set of log entries.');
                    }}
                    disabled={true}
                  >
                    Previous
                  </button>
                  <button 
                    className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={() => {
                      alert('Next page would load here. In a real application, this would show the next set of log entries.');
                    }}
                    disabled={true}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}