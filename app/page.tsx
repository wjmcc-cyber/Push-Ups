import { DashboardApp } from "@/components/dashboard-app";
import { Card } from "@/components/ui/card";
import { getDashboardData } from "@/lib/data";

export default async function HomePage() {
  if (!process.env.DATABASE_URL) {
    return (
      <main className="flex min-h-screen items-center justify-center px-5 py-10">
        <div className="w-full max-w-md">
          <Card className="space-y-3">
            <p className="font-space text-3xl font-bold">Push-Ups</p>
            <p className="text-sm text-zinc-300">
              Add your PostgreSQL connection string to <code>.env.local</code> as{" "}
              <code>DATABASE_URL</code>, then run <code>npm run db:push</code>.
            </p>
          </Card>
        </div>
      </main>
    );
  }

  const data = await getDashboardData("pushups");

  return <DashboardApp initialData={data} userEmail="james" />;
}
