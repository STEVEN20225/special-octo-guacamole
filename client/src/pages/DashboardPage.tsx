import { Dashboard } from "@/components/Dashboard";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground" data-testid="text-page-title">Dashboard</h2>
          <p className="text-muted-foreground">Track your productivity and goals</p>
        </div>
      </div>
      <Dashboard />
    </div>
  );
}
