import RouteLoadingScreen from '@/components/RouteLoadingScreen';

export default function RegisterLoading() {
  return (
    <RouteLoadingScreen
      mode="public"
      title="Preparing registration"
      subtitle="Loading the student onboarding flow and validating connected services."
      accentClassName="from-emerald-500 via-teal-400 to-cyan-500"
    />
  );
}
