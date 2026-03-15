import { Router, type IRouter, Request, Response } from "express";
import { db, usersTable, lessonsTable, lessonCompletionsTable, projectsTable, projectParticipantsTable, goalsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";

const router: IRouter = Router();

function requireAuth(req: any, res: Response): boolean {
  if (!req.session?.userId) {
    res.status(401).json({ error: "Unauthorized", message: "Not authenticated" });
    return false;
  }
  return true;
}

function getLevel(points: number): { level: string; nextLevelPoints: number } {
  if (points < 100) return { level: "Eco Seedling", nextLevelPoints: 100 };
  if (points < 300) return { level: "Eco Explorer", nextLevelPoints: 300 };
  if (points < 700) return { level: "Eco Champion", nextLevelPoints: 700 };
  if (points < 1500) return { level: "Eco Guardian", nextLevelPoints: 1500 };
  return { level: "Eco Hero", nextLevelPoints: 1500 };
}

router.get("/progress", async (req: Request, res: Response) => {
  if (!requireAuth(req, res)) return;
  const userId = (req as any).session.userId;

  const [users, completions, joins, goals] = await Promise.all([
    db.select().from(usersTable).where(eq(usersTable.id, userId)),
    db.select().from(lessonCompletionsTable).where(eq(lessonCompletionsTable.userId, userId)),
    db.select().from(projectParticipantsTable).where(eq(projectParticipantsTable.userId, userId)),
    db.select().from(goalsTable).where(eq(goalsTable.userId, userId)),
  ]);

  const user = users[0];
  const { level, nextLevelPoints } = getLevel(user.ecoPoints);

  const recentLessonIds = completions.slice(-3).map(c => c.lessonId);
  const recentProjectIds = joins.slice(-3).map(j => j.projectId);

  const recentLessons = recentLessonIds.length
    ? await Promise.all(recentLessonIds.map(id => db.select().from(lessonsTable).where(eq(lessonsTable.id, id)).then(r => r[0])))
    : [];

  const recentProjects = recentProjectIds.length
    ? await Promise.all(recentProjectIds.map(id => db.select().from(projectsTable).where(eq(projectsTable.id, id)).then(r => {
        if (!r[0]) return null;
        return { ...r[0], steps: JSON.parse(r[0].steps || "[]"), materials: JSON.parse(r[0].materials || "[]") };
      })))
    : [];

  return res.json({
    totalEcoPoints: user.ecoPoints,
    lessonsCompleted: completions.length,
    projectsJoined: joins.length,
    goalsCompleted: goals.filter(g => g.isCompleted).length,
    recentLessons: recentLessons.filter(Boolean).map(l => ({ ...l, isCompleted: true })),
    recentProjects: recentProjects.filter(Boolean),
    level,
    nextLevelPoints,
  });
});

router.get("/goals", async (req: Request, res: Response) => {
  if (!requireAuth(req, res)) return;
  const userId = (req as any).session.userId;
  const goals = await db.select().from(goalsTable).where(eq(goalsTable.userId, userId)).orderBy(desc(goalsTable.createdAt));
  return res.json({ goals });
});

router.post("/goals", async (req: Request, res: Response) => {
  if (!requireAuth(req, res)) return;
  const userId = (req as any).session.userId;
  const { title, description, targetValue, unit, category, dueDate } = req.body;
  const inserted = await db.insert(goalsTable).values({
    userId,
    title,
    description: description || null,
    targetValue,
    currentValue: 0,
    unit,
    category,
    isCompleted: false,
    dueDate: dueDate ? new Date(dueDate) : null,
  }).returning();
  return res.status(201).json(inserted[0]);
});

router.patch("/goals/:id", async (req: Request, res: Response) => {
  if (!requireAuth(req, res)) return;
  const userId = (req as any).session.userId;
  const id = parseInt(req.params.id);
  const goals = await db.select().from(goalsTable).where(and(eq(goalsTable.id, id), eq(goalsTable.userId, userId)));
  if (!goals.length) {
    return res.status(404).json({ error: "Not Found", message: "Goal not found" });
  }
  const { title, description, currentValue, targetValue, isCompleted, dueDate } = req.body;
  const updates: any = {};
  if (title !== undefined) updates.title = title;
  if (description !== undefined) updates.description = description;
  if (currentValue !== undefined) updates.currentValue = currentValue;
  if (targetValue !== undefined) updates.targetValue = targetValue;
  if (isCompleted !== undefined) updates.isCompleted = isCompleted;
  if (dueDate !== undefined) updates.dueDate = dueDate ? new Date(dueDate) : null;

  const updated = await db.update(goalsTable).set(updates).where(eq(goalsTable.id, id)).returning();
  return res.json(updated[0]);
});

router.delete("/goals/:id", async (req: Request, res: Response) => {
  if (!requireAuth(req, res)) return;
  const userId = (req as any).session.userId;
  const id = parseInt(req.params.id);
  const goals = await db.select().from(goalsTable).where(and(eq(goalsTable.id, id), eq(goalsTable.userId, userId)));
  if (!goals.length) {
    return res.status(404).json({ error: "Not Found", message: "Goal not found" });
  }
  await db.delete(goalsTable).where(eq(goalsTable.id, id));
  return res.json({ message: "Goal deleted" });
});

export default router;
