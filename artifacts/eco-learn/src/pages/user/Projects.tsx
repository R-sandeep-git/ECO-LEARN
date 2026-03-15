import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useGetProjects, useJoinProject } from "@workspace/api-client-react";
import { ProjectCard } from "@/components/shared/ProjectCard";
import { Search, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getGetProjectsQueryKey, getGetUserProgressQueryKey } from "@workspace/api-client-react";

export default function Projects() {
  const [search, setSearch] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useGetProjects({
    query: { search: search || undefined }
  });

  const joinMutation = useJoinProject({
    mutation: {
      onSuccess: () => {
        toast({ title: "Project Joined!", description: "Check your progress dashboard." });
        queryClient.invalidateQueries({ queryKey: getGetProjectsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetUserProgressQueryKey() });
      }
    }
  });

  return (
    <AppLayout>
      <div className="bg-primary/5 rounded-3xl p-8 md:p-12 mb-10 border border-primary/10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/10 to-transparent -z-10" />
        <h1 className="text-4xl font-display font-bold text-foreground mb-4">
          Community Projects
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mb-8">
          Join hands with the community. Participate in real-world environmental projects and make a tangible difference.
        </p>
        
        <div className="relative max-w-md bg-white rounded-2xl shadow-sm border border-border/50">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Find a project..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-transparent outline-none font-medium"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {data?.projects.map(project => (
            <ProjectCard 
              key={project.id} 
              project={project} 
              onJoin={(id) => joinMutation.mutate({ id })}
            />
          ))}
        </div>
      )}
    </AppLayout>
  );
}
