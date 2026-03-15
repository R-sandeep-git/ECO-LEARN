import { Router, type IRouter, Request, Response } from "express";
import { db, lessonsTable, projectsTable, resourcesTable, usersTable, lessonCompletionsTable, projectParticipantsTable } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";

const router: IRouter = Router();

async function requireAdmin(req: any, res: Response): Promise<boolean> {
  if (!req.session?.userId) {
    res.status(401).json({ error: "Unauthorized", message: "Not authenticated" });
    return false;
  }
  const users = await db.select().from(usersTable).where(eq(usersTable.id, req.session.userId));
  if (!users.length || users[0].role !== "admin") {
    res.status(403).json({ error: "Forbidden", message: "Admin access required" });
    return false;
  }
  return true;
}

router.get("/stats", async (req: Request, res: Response) => {
  if (!(await requireAdmin(req, res))) return;

  const [allLessons, allProjects, allResources, allUsers, completions, joins] = await Promise.all([
    db.select().from(lessonsTable),
    db.select().from(projectsTable),
    db.select().from(resourcesTable),
    db.select().from(usersTable),
    db.select().from(lessonCompletionsTable),
    db.select().from(projectParticipantsTable),
  ]);

  const popularLessons = [...allLessons].sort((a, b) => b.completionsCount - a.completionsCount).slice(0, 5);
  const popularProjects = [...allProjects].sort((a, b) => b.participantsCount - a.participantsCount).slice(0, 5);

  return res.json({
    totalUsers: allUsers.length,
    totalLessons: allLessons.length,
    totalProjects: allProjects.length,
    totalResources: allResources.length,
    totalLessonCompletions: completions.length,
    totalProjectJoins: joins.length,
    activeUsers: allUsers.filter(u => u.ecoPoints > 0).length,
    popularLessons,
    popularProjects: popularProjects.map(p => ({
      ...p,
      steps: JSON.parse(p.steps || "[]"),
      materials: JSON.parse(p.materials || "[]"),
    })),
  });
});

router.get("/users", async (req: Request, res: Response) => {
  if (!(await requireAdmin(req, res))) return;
  const users = await db.select().from(usersTable).orderBy(desc(usersTable.joinedAt));
  return res.json({
    users: users.map(u => ({
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role,
      ecoPoints: u.ecoPoints,
      joinedAt: u.joinedAt,
    })),
  });
});

router.get("/lessons", async (req: Request, res: Response) => {
  if (!(await requireAdmin(req, res))) return;
  const lessons = await db.select().from(lessonsTable).orderBy(desc(lessonsTable.createdAt));
  return res.json({ lessons, total: lessons.length });
});

router.post("/lessons", async (req: Request, res: Response) => {
  if (!(await requireAdmin(req, res))) return;
  const { title, description, content, category, difficulty, duration, ecoPoints, imageUrl, status } = req.body;
  const inserted = await db.insert(lessonsTable).values({
    title, description, content, category, difficulty,
    duration, ecoPoints, imageUrl: imageUrl || null, status,
  }).returning();
  return res.status(201).json(inserted[0]);
});

router.put("/lessons/:id", async (req: Request, res: Response) => {
  if (!(await requireAdmin(req, res))) return;
  const id = parseInt(req.params.id);
  const { title, description, content, category, difficulty, duration, ecoPoints, imageUrl, status } = req.body;
  const updates: any = {};
  if (title !== undefined) updates.title = title;
  if (description !== undefined) updates.description = description;
  if (content !== undefined) updates.content = content;
  if (category !== undefined) updates.category = category;
  if (difficulty !== undefined) updates.difficulty = difficulty;
  if (duration !== undefined) updates.duration = duration;
  if (ecoPoints !== undefined) updates.ecoPoints = ecoPoints;
  if (imageUrl !== undefined) updates.imageUrl = imageUrl || null;
  if (status !== undefined) updates.status = status;

  const updated = await db.update(lessonsTable).set(updates).where(eq(lessonsTable.id, id)).returning();
  if (!updated.length) return res.status(404).json({ error: "Not Found", message: "Lesson not found" });
  return res.json(updated[0]);
});

router.delete("/lessons/:id", async (req: Request, res: Response) => {
  if (!(await requireAdmin(req, res))) return;
  const id = parseInt(req.params.id);
  await db.delete(lessonsTable).where(eq(lessonsTable.id, id));
  return res.json({ message: "Lesson deleted" });
});

router.post("/projects", async (req: Request, res: Response) => {
  if (!(await requireAdmin(req, res))) return;
  const { title, description, category, difficulty, duration, ecoPoints, imageUrl, steps, materials } = req.body;
  const inserted = await db.insert(projectsTable).values({
    title, description, category, difficulty, duration, ecoPoints,
    imageUrl: imageUrl || null,
    steps: JSON.stringify(steps || []),
    materials: JSON.stringify(materials || []),
  }).returning();
  const p = inserted[0];
  return res.status(201).json({ ...p, steps: JSON.parse(p.steps), materials: JSON.parse(p.materials) });
});

router.put("/projects/:id", async (req: Request, res: Response) => {
  if (!(await requireAdmin(req, res))) return;
  const id = parseInt(req.params.id);
  const { title, description, category, difficulty, duration, ecoPoints, imageUrl, steps, materials } = req.body;
  const updates: any = {};
  if (title !== undefined) updates.title = title;
  if (description !== undefined) updates.description = description;
  if (category !== undefined) updates.category = category;
  if (difficulty !== undefined) updates.difficulty = difficulty;
  if (duration !== undefined) updates.duration = duration;
  if (ecoPoints !== undefined) updates.ecoPoints = ecoPoints;
  if (imageUrl !== undefined) updates.imageUrl = imageUrl || null;
  if (steps !== undefined) updates.steps = JSON.stringify(steps);
  if (materials !== undefined) updates.materials = JSON.stringify(materials);

  const updated = await db.update(projectsTable).set(updates).where(eq(projectsTable.id, id)).returning();
  if (!updated.length) return res.status(404).json({ error: "Not Found", message: "Project not found" });
  const p = updated[0];
  return res.json({ ...p, steps: JSON.parse(p.steps), materials: JSON.parse(p.materials) });
});

router.delete("/projects/:id", async (req: Request, res: Response) => {
  if (!(await requireAdmin(req, res))) return;
  await db.delete(projectsTable).where(eq(projectsTable.id, parseInt(req.params.id)));
  return res.json({ message: "Project deleted" });
});

router.post("/resources", async (req: Request, res: Response) => {
  if (!(await requireAdmin(req, res))) return;
  const { title, description, type, category, url, imageUrl } = req.body;
  const inserted = await db.insert(resourcesTable).values({
    title, description, type, category, url, imageUrl: imageUrl || null,
  }).returning();
  return res.status(201).json(inserted[0]);
});

router.put("/resources/:id", async (req: Request, res: Response) => {
  if (!(await requireAdmin(req, res))) return;
  const id = parseInt(req.params.id);
  const { title, description, type, category, url, imageUrl } = req.body;
  const updates: any = {};
  if (title !== undefined) updates.title = title;
  if (description !== undefined) updates.description = description;
  if (type !== undefined) updates.type = type;
  if (category !== undefined) updates.category = category;
  if (url !== undefined) updates.url = url;
  if (imageUrl !== undefined) updates.imageUrl = imageUrl || null;

  const updated = await db.update(resourcesTable).set(updates).where(eq(resourcesTable.id, id)).returning();
  if (!updated.length) return res.status(404).json({ error: "Not Found", message: "Resource not found" });
  return res.json(updated[0]);
});

router.delete("/resources/:id", async (req: Request, res: Response) => {
  if (!(await requireAdmin(req, res))) return;
  await db.delete(resourcesTable).where(eq(resourcesTable.id, parseInt(req.params.id)));
  return res.json({ message: "Resource deleted" });
});

export default router;
