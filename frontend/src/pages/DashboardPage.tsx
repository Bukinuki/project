import { Dashboard } from "../components/Dashboard";
import type { User } from "../interface/auth";

interface DashboardPageProps {
  user: User | null;
  onLogout: () => void;
}

export function DashboardPage({ user, onLogout }: DashboardPageProps) {
  return <Dashboard username={user?.username} onLogout={onLogout} />;
}

export default DashboardPage;