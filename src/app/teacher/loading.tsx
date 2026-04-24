import RouteLoadingScreen from '@/components/RouteLoadingScreen';

export default function TeacherLoading() {
  return (
    <RouteLoadingScreen
      mode="teacher"
      title="Accessing Educator Tools"
      subtitle="Generating session keys and loading your upcoming class schedules."
      accentClassName="from-emerald-500 via-teal-400 to-emerald-600"
    />
  );
}
