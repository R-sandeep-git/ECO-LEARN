import { AppLayout } from "@/components/layout/AppLayout";
import { useAdminGetStats } from "@workspace/api-client-react";
import { Users, BookOpen, Target, FileText } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminDashboard() {
  const { data: stats, isLoading } = useAdminGetStats();

  if (isLoading || !stats) return <AppLayout><div className="animate-pulse flex space-x-4">Loading...</div></AppLayout>;

  // Dummy chart data for visualization based on totals
  const chartData = [
    { name: 'Lessons', count: stats.totalLessonCompletions },
    { name: 'Projects', count: stats.totalProjectJoins * 3 },
  ];

  return (
    <AppLayout>
      <div className="mb-10">
        <h1 className="text-3xl font-display font-bold text-foreground">Admin Overview</h1>
        <p className="text-muted-foreground">Platform engagement and content statistics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <StatCard title="Total Users" value={stats.totalUsers} icon={<Users />} color="bg-blue-500/10 text-blue-600" />
        <StatCard title="Lesson Completions" value={stats.totalLessonCompletions} icon={<BookOpen />} color="bg-emerald-500/10 text-emerald-600" />
        <StatCard title="Project Joins" value={stats.totalProjectJoins} icon={<Target />} color="bg-purple-500/10 text-purple-600" />
        <StatCard title="Resources" value={stats.totalResources} icon={<FileText />} color="bg-amber-500/10 text-amber-600" />
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-card p-6 rounded-3xl border shadow-sm">
          <h3 className="font-display font-bold text-lg mb-6">Engagement Overview</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}} />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-card p-6 rounded-3xl border shadow-sm">
          <h3 className="font-display font-bold text-lg mb-6">Popular Content</h3>
          <div className="space-y-4">
            {stats.popularLessons.slice(0,3).map(lesson => (
              <div key={lesson.id} className="flex items-center justify-between p-4 rounded-xl bg-secondary/30">
                <div className="flex items-center gap-3">
                  <div className="bg-primary/10 p-2 rounded-lg text-primary"><BookOpen className="w-4 h-4"/></div>
                  <span className="font-semibold text-sm">{lesson.title}</span>
                </div>
                <span className="text-xs font-bold bg-white px-2 py-1 rounded-md shadow-sm">{lesson.completionsCount} completions</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function StatCard({ title, value, icon, color }: any) {
  return (
    <div className="bg-card p-6 rounded-3xl border border-border/50 shadow-sm flex items-center gap-4">
      <div className={`p-4 rounded-2xl ${color}`}>{icon}</div>
      <div>
        <p className="text-sm font-semibold text-muted-foreground">{title}</p>
        <p className="text-3xl font-display font-bold">{value}</p>
      </div>
    </div>
  );
}
