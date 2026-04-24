import DashboardLayout from '@/components/DashboardLayout';

type DashboardUserType = 'admin' | 'teacher' | 'student';

interface RouteLoadingScreenProps {
  mode?: 'public' | DashboardUserType;
  title: string;
  subtitle: string;
  accentClassName?: string;
}

function PulseBlock({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-2xl bg-white/80 shadow-sm ring-1 ring-white/70 shimmer-wrapper ${className}`} />;
}

function PublicLoading({ title, subtitle, accentClassName = 'from-blue-500 via-cyan-400 to-indigo-500' }: RouteLoadingScreenProps) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(14,165,233,0.14),_transparent_38%),linear-gradient(180deg,_#f8fbff_0%,_#edf4ff_100%)]">
      <div className="mx-auto flex min-h-screen max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid w-full gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[32px] border border-white/70 bg-white/75 p-8 shadow-[0_24px_80px_rgba(59,130,246,0.12)] backdrop-blur">
            <div className="h-3 w-24 animate-pulse rounded-full bg-sky-100" />
            <div className={`mt-5 h-12 w-72 max-w-full animate-pulse rounded-full bg-gradient-to-r ${accentClassName}`} />
            <div className="mt-4 h-4 w-[32rem] max-w-full animate-pulse rounded-full bg-slate-100" />
            <div className="mt-2 h-4 w-[24rem] max-w-full animate-pulse rounded-full bg-slate-100" />
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <PulseBlock className="h-28" />
              <PulseBlock className="h-28" />
              <PulseBlock className="h-28 sm:col-span-2" />
            </div>
          </div>

          <div className="rounded-[32px] border border-white/70 bg-slate-950/[0.04] p-6 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur">
            <div className="flex items-center gap-4 rounded-3xl border border-white/70 bg-white/75 p-5">
              <div className="relative h-14 w-14">
                <div className="absolute inset-0 animate-ping rounded-full bg-sky-200/70" />
                <div className="absolute inset-2 rounded-full bg-sky-500" />
              </div>
              <div>
                <div className="text-base font-semibold text-slate-900">{title}</div>
                <div className="mt-1 text-sm text-slate-600">{subtitle}</div>
              </div>
            </div>
            <div className="mt-5 space-y-4">
              <PulseBlock className="h-24" />
              <PulseBlock className="h-24" />
              <PulseBlock className="h-40" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardLoading({
  mode,
  title,
  subtitle,
  accentClassName = 'from-blue-500 via-sky-400 to-indigo-500',
}: RouteLoadingScreenProps) {
  const userType = (mode === 'admin' || mode === 'teacher' || mode === 'student') ? mode : 'student';

  return (
    <DashboardLayout userType={userType}>
      <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.12),_transparent_42%),linear-gradient(180deg,_#f8fbff_0%,_#eef4ff_100%)] py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8">
          <div className="rounded-[28px] border border-white/70 bg-white/75 p-6 shadow-[0_20px_60px_rgba(59,130,246,0.08)] backdrop-blur">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-3">
                <div className="h-4 w-28 animate-pulse rounded-full bg-blue-100" />
                <div className={`h-10 w-72 max-w-full animate-pulse rounded-full bg-gradient-to-r ${accentClassName}`} />
                <div className="h-4 w-96 max-w-full animate-pulse rounded-full bg-blue-50" />
              </div>
              <div className="flex items-center gap-4 self-start rounded-2xl border border-white/70 bg-white/80 px-4 py-3">
                <div className="relative h-12 w-12">
                  <div className="absolute inset-0 animate-ping rounded-full bg-blue-200/70" />
                  <div className="absolute inset-2 rounded-full bg-blue-500" />
                </div>
                <div>
                  <div className="text-sm font-medium text-slate-900">{title}</div>
                  <div className="text-xs text-slate-600">{subtitle}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="grid gap-6 md:grid-cols-2 lg:col-span-3 lg:grid-cols-4">
              <PulseBlock className="h-32" />
              <PulseBlock className="h-32" />
              <PulseBlock className="h-32" />
              <PulseBlock className="h-32" />
            </div>
            <div className="space-y-6 lg:col-span-1">
              <PulseBlock className="h-72" />
              <PulseBlock className="h-72" />
            </div>
            <div className="space-y-6 lg:col-span-2">
              <PulseBlock className="h-64" />
              <PulseBlock className="h-64" />
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default function RouteLoadingScreen(props: RouteLoadingScreenProps) {
  if (props.mode === 'public' || !props.mode) {
    return <PublicLoading {...props} />;
  }

  return <DashboardLoading {...props} />;
}
