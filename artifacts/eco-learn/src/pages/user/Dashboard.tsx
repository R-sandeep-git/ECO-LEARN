import { AppLayout } from "@/components/layout/AppLayout";
import { useGetUserProgress } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Award, Target, BookOpen, Users, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { LessonCard } from "@/components/shared/LessonCard";
import { ProjectCard } from "@/components/shared/ProjectCard";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: progress, isLoading } = useGetUserProgress();

  if (isLoading || !progress) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </AppLayout>
    );
  }

  const levelColors = {
    Seedling: "from-emerald-400 to-green-600",
    Explorer: "from-blue-400 to-indigo-600",
    Champion: "from-purple-400 to-pink-600",
    Guardian: "from-amber-400 to-orange-600",
    Hero: "from-rose-400 to-red-600",
  }[progress.level] || "from-primary to-accent";

  const progressPercent = Math.min(100, Math.round((progress.totalEcoPoints / progress.nextLevelPoints) * 100));

  return (
    <AppLayout>
      <div className="mb-10">
        <h1 className="text-4xl font-display font-bold text-foreground mb-2">
          Welcome back, {user?.name.split(' ')[0]}! 🌱
        </h1>
        <p className="text-lg text-muted-foreground">Here's your environmental impact summary.</p>
      </div>

      {/* Hero Stat Banner */}
      <div className="bg-card border border-border/60 rounded-3xl p-8 shadow-sm mb-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary/10 to-accent/10 rounded-full blur-3xl -z-10" />
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-1 border-b md:border-b-0 md:border-r border-border/50 pb-8 md:pb-0 md:pr-8">
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-1">Current Status</p>
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-5xl font-display font-bold text-foreground">{progress.totalEcoPoints}</span>
              <span className="text-primary font-bold">Eco Points</span>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm font-semibold">
                <span className={`bg-clip-text text-transparent bg-gradient-to-r ${levelColors}`}>
                  Level: {progress.level}
                </span>
                <span className="text-muted-foreground">{progress.nextLevelPoints} pts for next level</span>
              </div>
              <div className="h-3 w-full bg-secondary rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full bg-gradient-to-r ${levelColors} transition-all duration-1000 ease-out`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatBox icon={BookOpen} label="Lessons Done" value={progress.lessonsCompleted} />
            <StatBox icon={Users} label="Projects Joined" value={progress.projectsJoined} />
            <StatBox icon={Target} label="Goals Crushed" value={progress.goalsCompleted} />
          </div>
        </div>
      </div>

      {/* Recent Content */}
      <div className="grid lg:grid-cols-2 gap-10">
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-display font-bold flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-primary" /> 
              Recent Lessons
            </h2>
            <Link href="/lessons" className="text-primary font-semibold hover:underline flex items-center text-sm">
              View all <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
          
          <div className="space-y-4">
            {progress.recentLessons.length > 0 ? (
              progress.recentLessons.map(lesson => (
                <div key={lesson.id} className="transform scale-[0.98] origin-left">
                  <LessonCard lesson={lesson} />
                </div>
              ))
            ) : (
              <div className="bg-secondary/50 border border-border border-dashed rounded-2xl p-8 text-center text-muted-foreground">
                No lessons completed yet. Start learning to earn points!
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-display font-bold flex items-center gap-2">
              <Users className="w-6 h-6 text-accent" /> 
              Active Projects
            </h2>
            <Link href="/projects" className="text-accent font-semibold hover:underline flex items-center text-sm">
              Explore more <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>

          <div className="space-y-4">
            {progress.recentProjects.length > 0 ? (
              progress.recentProjects.map(project => (
                <ProjectCard key={project.id} project={project} />
              ))
            ) : (
              <div className="bg-secondary/50 border border-border border-dashed rounded-2xl p-8 text-center text-muted-foreground">
                You haven't joined any community projects yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function StatBox({ icon: Icon, label, value }: { icon: any, label: string, value: number }) {
  return (
    <div className="bg-background rounded-2xl p-5 border border-border/40 shadow-sm flex flex-col items-center justify-center text-center group hover:border-primary/30 transition-colors">
      <div className="bg-secondary p-3 rounded-full mb-3 group-hover:bg-primary/10 transition-colors">
        <Icon className="w-6 h-6 text-foreground group-hover:text-primary transition-colors" />
      </div>
      <span className="text-3xl font-display font-bold mb-1">{value}</span>
      <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{label}</span>
    </div>
  );
}
