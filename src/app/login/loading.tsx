import RouteLoadingScreen from '@/components/RouteLoadingScreen';

export default function LoginLoading() {
  return (
    <RouteLoadingScreen
      mode="public"
      title="Opening secure sign in"
      subtitle="Checking authentication state and preparing your role-based access."
      accentClassName="from-blue-500 via-sky-400 to-indigo-500"
    />
  );
}
