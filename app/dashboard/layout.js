import { StudioStoreProvider } from '@/lib/context/StudioStoreContext';

export default function DashboardLayout({ children }) {
  return <StudioStoreProvider>{children}</StudioStoreProvider>;
}
