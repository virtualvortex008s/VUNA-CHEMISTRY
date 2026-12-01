import { notFound } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { AdminDashboardView } from '@/features/admin/AdminDashboardView';
import { createServerSupabaseClient } from '@/lib/supabase/server';

/** Server-side route protection keeps the dashboard unavailable to non-admins. */
export default async function AdminPage() {
  const supabase = createServerSupabaseClient();
  if (!supabase) notFound();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) notFound();

  const { data: role } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id)
    .eq('role', 'admin')
    .maybeSingle();

  // The generated database type does not currently include user_roles.
  const accountRole = (role as { role?: string } | null)?.role;
  if (accountRole !== 'admin') notFound();

  return (
    <AppShell>
      <AdminDashboardView />
    </AppShell>
  );
}
