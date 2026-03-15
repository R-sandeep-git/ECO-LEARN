import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useGetGoals, useCreateGoal, useUpdateGoal, useDeleteGoal } from "@workspace/api-client-react";
import { GoalCategory } from "@workspace/api-client-react";
import { CheckCircle2, Target, Plus, Trash2, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getGetGoalsQueryKey, getGetUserProgressQueryKey } from "@workspace/api-client-react";
import { format } from "date-fns";
import { CategoryBadge } from "@/components/shared/CategoryBadge";

export default function Progress() {
  const { data, isLoading } = useGetGoals();
  const [showForm, setShowForm] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Form state
  const [title, setTitle] = useState("");
  const [targetValue, setTargetValue] = useState("");
  const [unit, setUnit] = useState("");
  const [category, setCategory] = useState<GoalCategory>(GoalCategory.waste_reduction);

  const createMutation = useCreateGoal({
    mutation: {
      onSuccess: () => {
        toast({ title: "Goal Created", description: "You got this!" });
        queryClient.invalidateQueries({ queryKey: getGetGoalsQueryKey() });
        setShowForm(false);
        setTitle(""); setTargetValue(""); setUnit("");
      }
    }
  });

  const updateMutation = useUpdateGoal({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetGoalsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetUserProgressQueryKey() });
      }
    }
  });

  const deleteMutation = useDeleteGoal({
    mutation: {
      onSuccess: () => {
        toast({ title: "Goal Removed" });
        queryClient.invalidateQueries({ queryKey: getGetGoalsQueryKey() });
      }
    }
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      data: {
        title,
        targetValue: Number(targetValue),
        unit,
        category
      }
    });
  };

  return (
    <AppLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
        <div>
          <h1 className="text-4xl font-display font-bold text-foreground mb-3">
            My Eco Goals
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Set personal targets and track your real-world environmental impact.
          </p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-foreground text-background px-6 py-3 rounded-xl font-bold hover:bg-primary transition-colors flex items-center shadow-lg"
        >
          {showForm ? <><X className="w-5 h-5 mr-2" /> Cancel</> : <><Plus className="w-5 h-5 mr-2" /> New Goal</>}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-card p-6 rounded-3xl shadow-xl border border-border mb-10 max-w-2xl animate-in slide-in-from-top-4">
          <h3 className="font-display font-bold text-xl mb-4">Create a New Goal</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1">Goal Title</label>
              <input required value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Recycle plastic bottles" className="w-full px-4 py-2 rounded-lg border bg-background" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-1">Target Number</label>
                <input required type="number" value={targetValue} onChange={e => setTargetValue(e.target.value)} placeholder="e.g. 50" className="w-full px-4 py-2 rounded-lg border bg-background" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Unit</label>
                <input required value={unit} onChange={e => setUnit(e.target.value)} placeholder="e.g. bottles" className="w-full px-4 py-2 rounded-lg border bg-background" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Category</label>
              <select value={category} onChange={e => setCategory(e.target.value as GoalCategory)} className="w-full px-4 py-2 rounded-lg border bg-background">
                {Object.entries(GoalCategory).map(([k, v]) => (
                  <option key={k} value={v}>{k.replace('_', ' ').toUpperCase()}</option>
                ))}
              </select>
            </div>
            <button disabled={createMutation.isPending} className="bg-primary text-primary-foreground font-bold px-6 py-2.5 rounded-xl mt-4">
              Save Goal
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="flex justify-center"><Target className="animate-spin w-8 h-8 text-primary" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {data?.goals.map(goal => {
            const progress = Math.min(100, (goal.currentValue / goal.targetValue) * 100);
            return (
              <div key={goal.id} className={`bg-card rounded-3xl p-6 border shadow-sm transition-all relative overflow-hidden ${goal.isCompleted ? 'border-primary/50 bg-primary/5' : 'border-border/50'}`}>
                {goal.isCompleted && (
                  <div className="absolute top-4 right-4 text-primary">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                )}
                <div className="mb-4">
                  <CategoryBadge category={goal.category} />
                </div>
                <h3 className="font-display font-bold text-xl mb-1 pr-8">{goal.title}</h3>
                <p className="text-sm text-muted-foreground mb-6">
                  Started {format(new Date(goal.createdAt), 'MMM d, yyyy')}
                </p>

                <div className="space-y-2 mb-6">
                  <div className="flex justify-between text-sm font-semibold">
                    <span>{goal.currentValue} / {goal.targetValue} {goal.unit}</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <div className="h-4 w-full bg-secondary rounded-full overflow-hidden border border-border/50">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${goal.isCompleted ? 'bg-primary' : 'bg-accent'}`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-border/40">
                  <div className="flex gap-2">
                    {!goal.isCompleted && (
                      <button 
                        onClick={() => updateMutation.mutate({ 
                          id: goal.id, 
                          data: { currentValue: Math.min(goal.targetValue, goal.currentValue + 1) } 
                        })}
                        className="text-xs font-bold bg-secondary hover:bg-secondary/80 px-3 py-1.5 rounded-lg transition-colors"
                      >
                        +1 {goal.unit}
                      </button>
                    )}
                    {!goal.isCompleted && goal.currentValue >= goal.targetValue && (
                      <button 
                        onClick={() => updateMutation.mutate({ id: goal.id, data: { isCompleted: true } })}
                        className="text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 px-3 py-1.5 rounded-lg transition-colors shadow-md"
                      >
                        Mark Complete
                      </button>
                    )}
                  </div>
                  <button onClick={() => deleteMutation.mutate({ id: goal.id })} className="text-muted-foreground hover:text-destructive p-2">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AppLayout>
  );
}
