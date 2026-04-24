'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';

interface HistoryItem {
  id: string;
  action: 'import' | 'export';
  entity_type: 'students' | 'teachers' | 'attendance';
  file_name?: string | null;
  records_processed: number;
  records_succeeded: number;
  records_failed: number;
  created_at: string;
}

type ImportEntity = 'students' | 'teachers';
type ExportEntity = 'students' | 'teachers' | 'attendance';

function parseCsv(text: string) {
  const rows: string[][] = [];
  let current = '';
  let row: string[] = [];
  let insideQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const nextChar = text[index + 1];

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        current += '"';
        index += 1;
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === ',' && !insideQuotes) {
      row.push(current.trim());
      current = '';
    } else if ((char === '\n' || char === '\r') && !insideQuotes) {
      if (char === '\r' && nextChar === '\n') {
        index += 1;
      }
      row.push(current.trim());
      current = '';
      if (row.some((cell) => cell.length > 0)) {
        rows.push(row);
      }
      row = [];
    } else {
      current += char;
    }
  }

  if (current.length > 0 || row.length > 0) {
    row.push(current.trim());
    if (row.some((cell) => cell.length > 0)) {
      rows.push(row);
    }
  }

  if (!rows.length) {
    return [];
  }

  const headers = rows[0];
  return rows.slice(1).map((values) =>
    headers.reduce<Record<string, string>>((accumulator, header, index) => {
      accumulator[header] = values[index] ?? '';
      return accumulator;
    }, {})
  );
}

function downloadTextFile(filename: string, text: string) {
  const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function buildTemplate(entity: ImportEntity) {
  if (entity === 'students') {
    return 'name,email,password,student_id,semester,section,programme\nJohn Student,john.student@example.com,TempPass123,STU001,1,A,BCA';
  }

  return 'name,email,password,employee_id,department,phone\nJane Teacher,jane.teacher@example.com,TempPass123,EMP001,Computer Science,+91-9876543210';
}

export default function BulkImportExport() {
  const [activeTab, setActiveTab] = useState<'import' | 'export'>('import');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const loadHistory = async () => {
    const response = await fetch('/api/admin/import-export?history=1', { credentials: 'include' });
    const result = await response.json();
    setHistory(result.history ?? []);
  };

  useEffect(() => {
    void loadHistory();
  }, []);

  const handleFileUpload = async (entityType: ImportEntity, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      setLoading(true);
      setStatus(`Parsing ${file.name}...`);

      const text = await file.text();
      const rows = parseCsv(text);

      if (!rows.length) {
        throw new Error('The CSV file is empty or invalid.');
      }

      setStatus(`Importing ${rows.length} ${entityType} row(s)...`);
      const response = await fetch('/api/admin/import-export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ entityType, rows, fileName: file.name }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Import failed.');
      }

      setStatus(
        `Imported ${result.successCount} row(s) successfully. ${result.failureCount} row(s) failed.${
          result.errors?.length ? ` First issue: ${result.errors[0]}` : ''
        }`
      );
      await loadHistory();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Import failed.');
    } finally {
      setLoading(false);
      event.target.value = '';
    }
  };

  const handleExport = async (type: ExportEntity) => {
    try {
      setLoading(true);
      setStatus(`Exporting ${type}...`);

      const response = await fetch(`/api/admin/import-export?type=${type}`, { credentials: 'include' });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || 'Export failed.');
      }

      const csv = await response.text();
      downloadTextFile(`${type}-export.csv`, csv);
      setStatus(`${type.charAt(0).toUpperCase() + type.slice(1)} export completed.`);
      await loadHistory();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Export failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout userType="admin">
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Bulk Import/Export</h1>
            <p className="mt-2 text-lg text-gray-600">Use real CSV imports for users and export live data from Supabase.</p>
          </div>

          {status && (
            <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 p-4 text-blue-800">
              {status}
            </div>
          )}
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('import')}
                className={`${activeTab === 'import' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500'} whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium`}
              >
                Import Data
              </button>
              <button
                onClick={() => setActiveTab('export')}
                className={`${activeTab === 'export' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500'} whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium`}
              >
                Export Data
              </button>
            </nav>
          </div>

          {activeTab === 'import' && (
            <div className="mt-6 rounded-lg bg-white p-6 shadow">
              <h2 className="text-xl font-semibold text-gray-800">Import Users</h2>
              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                {(['students', 'teachers'] as ImportEntity[]).map((entity) => (
                  <div key={entity} className="rounded-lg border border-gray-200 p-6">
                    <h3 className="text-lg font-medium text-gray-900">
                      Import {entity.charAt(0).toUpperCase() + entity.slice(1)}
                    </h3>
                    <p className="mt-2 text-sm text-gray-500">
                      Upload a CSV file with the required columns for {entity}. Auth users and profile rows will be created together.
                    </p>

                    <label className="mt-4 flex h-32 w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100">
                      <span className="text-sm font-medium text-gray-700">Click to upload CSV</span>
                      <span className="mt-1 text-xs text-gray-500">MAX 10MB</span>
                      <input
                        type="file"
                        className="hidden"
                        accept=".csv"
                        disabled={loading}
                        onChange={(event) => void handleFileUpload(entity, event)}
                      />
                    </label>

                    <button
                      onClick={() => downloadTextFile(`${entity}-template.csv`, buildTemplate(entity))}
                      className="mt-4 rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      Download Template
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'export' && (
            <div className="mt-6 rounded-lg bg-white p-6 shadow">
              <h2 className="text-xl font-semibold text-gray-800">Export Data</h2>
              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
                {([
                  ['students', 'Students', 'Export all student profile records'],
                  ['teachers', 'Teachers', 'Export all teacher profile records'],
                  ['attendance', 'Attendance', 'Export attendance records with class metadata'],
                ] as Array<[ExportEntity, string, string]>).map(([type, title, description]) => (
                  <div key={type} className="rounded-lg border border-gray-200 p-6 text-center">
                    <h3 className="text-lg font-medium text-gray-900">{title}</h3>
                    <p className="mt-2 text-sm text-gray-500">{description}</p>
                    <button
                      disabled={loading}
                      onClick={() => void handleExport(type)}
                      className="mt-4 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                      Export {title}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 rounded-lg bg-white p-6 shadow">
            <h3 className="text-lg font-medium text-gray-900">Import/Export History</h3>
            <div className="mt-4 overflow-x-auto">
              {history.length ? (
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Action</th>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Entity</th>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">File</th>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Processed</th>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Succeeded</th>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Failed</th>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Created</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {history.map((item) => (
                      <tr key={item.id}>
                        <td className="px-4 py-3 text-sm text-gray-900 capitalize">{item.action}</td>
                        <td className="px-4 py-3 text-sm text-gray-600 capitalize">{item.entity_type}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{item.file_name || 'N/A'}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{item.records_processed}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{item.records_succeeded}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{item.records_failed}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{new Date(item.created_at).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-sm text-gray-500">History will appear here after your first import or export.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
