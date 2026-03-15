import { Link } from "wouter";
import { Clock, CheckCircle2, ChevronRight, BookOpen } from "lucide-react";
import { Lesson } from "@workspace/api-client-react";
import { CategoryBadge } from "./CategoryBadge";
import { DIFFICULTY_COLORS } from "@/lib/constants";

interface LessonCardProps {
  lesson: Lesson;
  isAdmin?: boolean;
  onEdit?: (lesson: Lesson) => void;
  onDelete?: (id: number) => void;
}

export function LessonCard({ lesson, isAdmin, onEdit, onDelete }: LessonCardProps) {
  return (
    <div className="group bg-card rounded-3xl border border-border/50 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden relative overflow-hidden">
      {/* Status Indicators */}
      {lesson.isCompleted && !isAdmin && (
        <div className="absolute top-4 right-4 z-10 bg-white/90 backdrop-blur text-primary px-3 py-1.5 rounded-full shadow-sm text-xs font-bold flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4" /> Completed
        </div>
      )}
      
      {isAdmin && lesson.status === 'draft' && (
        <div className="absolute top-4 right-4 z-10 bg-amber-100 text-amber-800 px-3 py-1 text-xs font-bold rounded-full">
          Draft
        </div>
      )}

      {/* Image or Pattern fallback */}
      <div className="h-48 w-full bg-secondary/30 relative overflow-hidden">
        {lesson.imageUrl ? (
          <img src={lesson.imageUrl} alt={lesson.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center group-hover:scale-105 transition-transform duration-700">
            <BookOpen className="w-16 h-16 text-primary/30" />
          </div>
        )}
        <div className="absolute bottom-4 left-4 flex gap-2">
          <CategoryBadge category={lesson.category} />
        </div>
      </div>

      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-center justify-between mb-3 text-xs font-medium">
          <span className={`px-2.5 py-1 rounded-md border ${DIFFICULTY_COLORS[lesson.difficulty]} uppercase tracking-wider text-[10px]`}>
            {lesson.difficulty}
          </span>
          <span className="flex items-center text-muted-foreground">
            <Clock className="w-3.5 h-3.5 mr-1" />
            {lesson.duration} min
          </span>
        </div>

        <h3 className="font-display font-bold text-xl mb-2 text-foreground group-hover:text-primary transition-colors line-clamp-2">
          {lesson.title}
        </h3>
        
        <p className="text-muted-foreground text-sm line-clamp-2 mb-6 flex-1">
          {lesson.description}
        </p>

        <div className="flex items-center justify-between mt-auto pt-4 border-t border-border/40">
          <div className="flex items-center gap-1.5 font-bold text-primary">
            <span className="text-lg">+{lesson.ecoPoints}</span>
            <span className="text-xs text-primary/70 uppercase">pts</span>
          </div>
          
          {isAdmin ? (
            <div className="flex gap-2">
              <button onClick={() => onEdit?.(lesson)} className="text-sm font-semibold text-primary hover:underline">Edit</button>
              <button onClick={() => onDelete?.(lesson.id)} className="text-sm font-semibold text-destructive hover:underline">Delete</button>
            </div>
          ) : (
            <Link href={`/lessons/${lesson.id}`} className="inline-flex items-center justify-center bg-primary/10 hover:bg-primary text-primary hover:text-white rounded-xl px-4 py-2 text-sm font-bold transition-colors">
              {lesson.isCompleted ? 'Review' : 'Start'}
              <ChevronRight className="w-4 h-4 ml-1" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
