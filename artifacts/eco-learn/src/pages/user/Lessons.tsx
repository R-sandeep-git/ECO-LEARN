import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useGetLessons, useCompleteLesson } from "@workspace/api-client-react";
import { LessonCard } from "@/components/shared/LessonCard";
import { Search, Filter, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getGetLessonsQueryKey, getGetUserProgressQueryKey } from "@workspace/api-client-react";

export default function Lessons() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useGetLessons({
    query: {
      search: search || undefined,
      category: category || undefined,
    }
  });

  const completeMutation = useCompleteLesson({
    mutation: {
      onSuccess: () => {
        toast({ title: "Lesson Completed! 🎉", description: "You've earned eco points!" });
        queryClient.invalidateQueries({ queryKey: getGetLessonsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetUserProgressQueryKey() });
      }
    }
  });

  return (
    <AppLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
        <div>
          <h1 className="text-4xl font-display font-bold text-foreground mb-3">
            Educational Library
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Expand your knowledge on sustainable living. Complete lessons to earn Eco Points and level up!
          </p>
        </div>

        <div className="flex w-full md:w-auto gap-3">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search lessons..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-border bg-card focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm transition-all"
            />
          </div>
          <select 
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-border bg-card focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm font-medium appearance-none"
          >
            <option value="">All Categories</option>
            <option value="renewable_energy">Renewable Energy</option>
            <option value="waste_reduction">Waste Reduction</option>
            <option value="eco_lifestyle">Eco Lifestyle</option>
            <option value="water_conservation">Water Conservation</option>
            <option value="sustainable_food">Sustainable Food</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
        </div>
      ) : (
        <>
          {data?.lessons.length === 0 ? (
            <div className="text-center py-20 bg-secondary/30 rounded-3xl border border-border border-dashed">
              <p className="text-lg text-muted-foreground font-medium">No lessons found matching your criteria.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {data?.lessons.map(lesson => (
                <div key={lesson.id} onClick={() => {
                  // In a real app this would route to a single lesson page
                  // For demo, clicking the card completes it if not already
                  if (!lesson.isCompleted) {
                    completeMutation.mutate({ id: lesson.id });
                  }
                }} className="cursor-pointer">
                  <LessonCard lesson={lesson} />
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </AppLayout>
  );
}
