import RouteLoadingScreen from '@/components/RouteLoadingScreen';

export default function AppLoading() {
  return (
    <RouteLoadingScreen
      mode="public"
      title="Preparing your workspace"
      subtitle="Loading live attendance tools, access checks, and the latest app state."
      accentClassName="from-blue-500 via-cyan-400 to-indigo-500"
    />
  );
}
