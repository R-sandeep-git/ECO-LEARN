import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useGetProjects, useAdminCreateProject, useAdminUpdateProject, useAdminDeleteProject } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetProjectsQueryKey } from "@workspace/api-client-react";
import { Plus, Pencil, Trash2, Users, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { CategoryBadge } from "@/components/shared/CategoryBadge";

const CATEGORIES = ["renewable_energy", "waste_reduction", "eco_lifestyle", "water_conservation", "sustainable_food"];
const DIFFICULTIES = ["beginner", "intermediate", "advanced"];

function ProjectForm({ initial, onSave, onCancel, isSaving }: any) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [category, setCategory] = useState(initial?.category ?? "waste_reduction");
  const [difficulty, setDifficulty] = useState(initial?.difficulty ?? "beginner");
  const [duration, setDuration] = useState(initial?.duration ?? "");
  const [ecoPoints, setEcoPoints] = useState(initial?.ecoPoints ?? 30);
  const [steps, setSteps] = useState<string[]>(initial?.steps ?? [""]);
  const [materials, setMaterials] = useState<string[]>(initial?.materials ?? [""]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      title, description, category, difficulty, duration,
      ecoPoints: Number(ecoPoints),
      steps: steps.filter(Boolean),
      materials: materials.filter(Boolean),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">Title</label>
          <input required value={title} onChange={e => setTitle(e.target.value)} className="w-full px-3 py-2 rounded-lg border bg-background" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea required rows={3} value={description} onChange={e => setDescription(e.target.value)} className="w-full px-3 py-2 rounded-lg border bg-background resize-none" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Category</label>
          <select value={category} onChange={e => setCategory(e.target.value)} className="w-full px-3 py-2 rounded-lg border bg-background">
            {CATEGORIES.map(c => <option key={c} value={c}>{c.replace(/_/g, " ")}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Difficulty</label>
          <select value={difficulty} onChange={e => setDifficulty(e.target.value)} className="w-full px-3 py-2 rounded-lg border bg-background">
            {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Duration (e.g. "2-3 weeks")</label>
          <input required value={duration} onChange={e => setDuration(e.target.value)} className="w-full px-3 py-2 rounded-lg border bg-background" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Eco Points</label>
          <input type="number" min={1} required value={ecoPoints} onChange={e => setEcoPoints(e.target.value)} className="w-full px-3 py-2 rounded-lg border bg-background" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">Steps</label>
          {steps.map((s, i) => (
            <div key={i} className="flex gap-2 mb-2">
              <input value={s} onChange={e => { const a = [...steps]; a[i] = e.target.value; setSteps(a); }} placeholder={`Step ${i + 1}`} className="flex-1 px-3 py-2 rounded-lg border bg-background" />
              <button type="button" onClick={() => setSteps(steps.filter((_, j) => j !== i))} className="text-destructive hover:bg-destructive/10 p-2 rounded-lg"><X className="h-4 w-4" /></button>
            </div>
          ))}
          <button type="button" onClick={() => setSteps([...steps, ""])} className="text-primary text-sm hover:underline">+ Add step</button>
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">Materials</label>
          {materials.map((m, i) => (
            <div key={i} className="flex gap-2 mb-2">
              <input value={m} onChange={e => { const a = [...materials]; a[i] = e.target.value; setMaterials(a); }} placeholder={`Material ${i + 1}`} className="flex-1 px-3 py-2 rounded-lg border bg-background" />
              <button type="button" onClick={() => setMaterials(materials.filter((_, j) => j !== i))} className="text-destructive hover:bg-destructive/10 p-2 rounded-lg"><X className="h-4 w-4" /></button>
            </div>
          ))}
          <button type="button" onClick={() => setMaterials([...materials, ""])} className="text-primary text-sm hover:underline">+ Add material</button>
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={isSaving} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50">
          {isSaving ? "Saving..." : (initial ? "Update" : "Create")} Project
        </button>
        <button type="button" onClick={onCancel} className="px-4 py-2 rounded-lg border text-sm font-medium hover:bg-secondary">Cancel</button>
      </div>
    </form>
  );
}

export default function ManageProjects() {
  const { data, isLoading } = useGetProjects();
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getGetProjectsQueryKey() });

  const createMutation = useAdminCreateProject({
    mutation: { onSuccess: () => { toast({ title: "Project created" }); invalidate(); setShowForm(false); } }
  });
  const updateMutation = useAdminUpdateProject({
    mutation: { onSuccess: () => { toast({ title: "Project updated" }); invalidate(); setEditingProject(null); } }
  });
  const deleteMutation = useAdminDeleteProject({
    mutation: { onSuccess: () => { toast({ title: "Project deleted" }); invalidate(); } }
  });

  const projects = data?.projects ?? [];

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Manage Projects</h1>
            <p className="text-muted-foreground mt-1">{projects.length} total projects</p>
          </div>
          <button onClick={() => { setShowForm(true); setEditingProject(null); }} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90">
            <Plus className="h-4 w-4" /> New Project
          </button>
        </div>

        {(showForm || editingProject) && (
          <div className="bg-card border border-border rounded-2xl p-6 mb-8">
            <h2 className="text-lg font-semibold mb-4">{editingProject ? "Edit Project" : "New Project"}</h2>
            <ProjectForm
              initial={editingProject}
              isSaving={createMutation.isPending || updateMutation.isPending}
              onCancel={() => { setShowForm(false); setEditingProject(null); }}
              onSave={(data: any) => {
                if (editingProject) {
                  updateMutation.mutate({ id: editingProject.id, data });
                } else {
                  createMutation.mutate({ data });
                }
              }}
            />
          </div>
        )}

        {isLoading ? (
          <div className="space-y-4">{[...Array(4)].map((_, i) => <div key={i} className="h-24 rounded-2xl bg-muted animate-pulse" />)}</div>
        ) : (
          <div className="space-y-4">
            {projects.map(project => (
              <div key={project.id} className="bg-card border border-border rounded-2xl p-5 flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-semibold text-foreground truncate">{project.title}</h3>
                    <CategoryBadge category={project.category} />
                    <span className="text-xs text-muted-foreground capitalize">{project.difficulty}</span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">{project.description}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" />{project.participantsCount} participants</span>
                    <span>{project.duration}</span>
                    <span className="text-primary font-semibold">+{project.ecoPoints} pts</span>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => { setEditingProject(project); setShowForm(false); }} className="p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => { if (confirm("Delete this project?")) deleteMutation.mutate({ id: project.id }); }} className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
