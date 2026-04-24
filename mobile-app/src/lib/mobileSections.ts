export const adminSections = [
  'manage-academics',
  'manage-users',
  'reports',
] as const;

export const teacherSections = [
  'qr-generator',
  'reports',
  'schedule',
] as const;

export const studentSections = [
  'attendance',
  'records',
  'schedule',
] as const;

export function formatSectionName(section: string) {
  return section
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}
