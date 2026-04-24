import RouteLoadingScreen from '@/components/RouteLoadingScreen';

export default function SelectRoleLoading() {
  return (
    <RouteLoadingScreen
      mode="public"
      title="Loading access options"
      subtitle="Getting the right route ready for admin, teacher, and student sign in."
      accentClassName="from-fuchsia-500 via-pink-400 to-rose-500"
    />
  );
}
