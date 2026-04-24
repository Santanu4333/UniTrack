import RouteLoadingScreen from '@/components/RouteLoadingScreen';

export default function AdminLoading() {
  return (
    <RouteLoadingScreen
      mode="admin"
      title="Initializing Admin Nexus"
      subtitle="Connecting to core academic databases and preparing system audit logs."
      accentClassName="from-indigo-600 via-blue-500 to-indigo-700"
    />
  );
}
