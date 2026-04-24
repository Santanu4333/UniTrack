import RouteLoadingScreen from '@/components/RouteLoadingScreen';

export default function StudentLoading() {
  return (
    <RouteLoadingScreen
      mode="student"
      title="Entering Student Portal"
      subtitle="Fetching your attendance records and academic progress data."
      accentClassName="from-violet-600 via-purple-500 to-violet-700"
    />
  );
}
