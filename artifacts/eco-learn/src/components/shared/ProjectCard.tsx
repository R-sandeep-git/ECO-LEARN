import { Users, Sprout, ChevronRight } from "lucide-react";
import { Project } from "@workspace/api-client-react";
import { CategoryBadge } from "./CategoryBadge";
import { DIFFICULTY_COLORS } from "@/lib/constants";
import { format } from "date-fns";

interface ProjectCardProps {
  project: Project;
  isAdmin?: boolean;
  onEdit?: (project: Project) => void;
  onDelete?: (id: number) => void;
  onJoin?: (id: number) => void;
}

export function ProjectCard({ project, isAdmin, onEdit, onDelete, onJoin }: ProjectCardProps) {
  return (
    <div className="group bg-card rounded-3xl p-6 border border-border/50 shadow-sm hover:shadow-xl transition-all duration-300 relative overflow-hidden flex flex-col h-full">
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -z-10 group-hover:scale-110 transition-transform" />
      
      <div className="flex justify-between items-start mb-4">
        <CategoryBadge category={project.category} />
        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider border ${DIFFICULTY_COLORS[project.difficulty]}`}>
          {project.difficulty}
        </span>
      </div>

      <h3 className="font-display font-bold text-2xl mb-2 text-foreground">
        {project.title}
      </h3>
      
      <p className="text-muted-foreground text-sm mb-6 line-clamp-3 flex-1">
        {project.description}
      </p>

      <div className="grid grid-cols-2 gap-4 mb-6 bg-secondary/30 p-4 rounded-2xl">
        <div>
          <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Duration</p>
          <p className="text-sm font-semibold">{project.duration}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Participants</p>
          <div className="flex items-center text-sm font-semibold">
            <Users className="w-4 h-4 mr-1.5 text-primary" />
            {project.participantsCount}
          </div>
        </div>
        <div className="col-span-2">
          <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Reward</p>
          <div className="flex items-center text-sm font-bold text-primary">
            <Sprout className="w-4 h-4 mr-1.5" />
            +{project.ecoPoints} Eco Points
          </div>
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between">
        {isAdmin ? (
          <div className="flex gap-4">
            <button onClick={() => onEdit?.(project)} className="text-sm font-semibold text-primary hover:underline">Edit</button>
            <button onClick={() => onDelete?.(project.id)} className="text-sm font-semibold text-destructive hover:underline">Delete</button>
          </div>
        ) : (
          <button 
            onClick={() => onJoin?.(project.id)}
            disabled={project.isJoined!}
            className={`w-full py-3 rounded-xl font-bold flex items-center justify-center transition-all ${
              project.isJoined 
                ? 'bg-secondary text-muted-foreground cursor-not-allowed' 
                : 'bg-foreground text-background hover:bg-primary hover:-translate-y-0.5 shadow-md hover:shadow-xl'
            }`}
          >
            {project.isJoined ? 'Already Joined' : 'Join Project'}
            {!project.isJoined && <ChevronRight className="w-4 h-4 ml-1" />}
          </button>
        )}
      </div>
    </div>
  );
}
