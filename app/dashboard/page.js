import DashboardOverview from '@/components/dashboard/DashboardOverview';

export const metadata = {
  title: 'Dashboard — DubFlow AI',
  description: 'Manage your DubFlow AI video localization projects and open the movie dubbing editor.',
};

export default async function DashboardPage({ searchParams }) {
  const params = await searchParams;
  const initialView = typeof params?.view === 'string' ? params.view : 'overview';

  return <DashboardOverview initialView={initialView} />;
}
