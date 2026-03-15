import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAdminGetLessons, useAdminCreateLesson, useAdminUpdateLesson, useAdminDeleteLesson } from "@workspace/api-client-react";
import { LessonCard } from "@/components/shared/LessonCard";
import { Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function ManageLessons() {
  const { data, isLoading } = useAdminGetLessons();
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const deleteMutation = useAdminDeleteLesson({
    mutation: {
      onSuccess: () => {
        toast({ title: "Lesson Deleted" });
        queryClient.invalidateQueries({ queryKey: ['/api/admin/lessons'] });
      }
    }
  });

  return (
    <AppLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold">Manage Lessons</h1>
          <p className="text-muted-foreground">Create and edit educational content.</p>
        </div>
        <button onClick={() => setIsOpen(true)} className="bg-primary text-white px-4 py-2 rounded-xl font-bold flex items-center shadow-md">
          <Plus className="w-4 h-4 mr-2" /> Add Lesson
        </button>
      </div>

      {isLoading ? <div>Loading...</div> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data?.lessons.map(lesson => (
            <LessonCard 
              key={lesson.id} 
              lesson={lesson} 
              isAdmin 
              onDelete={(id) => {
                if(confirm('Are you sure?')) deleteMutation.mutate({ id });
              }}
            />
          ))}
        </div>
      )}

      {/* Basic dialog for structural completeness. In reality, needs full form */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[600px] rounded-3xl">
          <DialogHeader>
            <DialogTitle>Create New Lesson (Form Stub)</DialogTitle>
          </DialogHeader>
          <div className="py-8 text-center text-muted-foreground">
            Form implementation would go here connecting to useAdminCreateLesson hook.
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
