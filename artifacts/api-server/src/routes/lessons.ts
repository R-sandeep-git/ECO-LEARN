import { Router, type IRouter, Request, Response } from "express";
import { db, lessonsTable, lessonCompletionsTable, usersTable } from "@workspace/db";
import { eq, and, ilike, or, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req: Request, res: Response) => {
  const { category, difficulty, search } = req.query as Record<string, string>;
  let query = db.select().from(lessonsTable).where(eq(lessonsTable.status, "published")).$dynamic();

  const conditions = [eq(lessonsTable.status, "published")];
  if (category) conditions.push(eq(lessonsTable.category, category));
  if (difficulty) conditions.push(eq(lessonsTable.difficulty, difficulty));
  if (search) conditions.push(ilike(lessonsTable.title, `%${search}%`));

  const lessons = await db.select().from(lessonsTable).where(
    conditions.length > 1 ? and(...conditions) : conditions[0]
  );

  const session = (req as any).session;
  let completedIds = new Set<number>();
  if (session?.userId) {
    const completions = await db.select().from(lessonCompletionsTable).where(eq(lessonCompletionsTable.userId, session.userId));
    completedIds = new Set(completions.map(c => c.lessonId));
  }

  return res.json({
    lessons: lessons.map(l => ({ ...l, isCompleted: completedIds.has(l.id) })),
    total: lessons.length,
  });
});

router.get("/:id", async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const lessons = await db.select().from(lessonsTable).where(eq(lessonsTable.id, id));
  if (!lessons.length) {
    return res.status(404).json({ error: "Not Found", message: "Lesson not found" });
  }
  const lesson = lessons[0];
  if (lesson.status !== "published") {
    const session = (req as any).session;
    if (!session?.userId) {
      return res.status(404).json({ error: "Not Found", message: "Lesson not found" });
    }
    const users = await db.select().from(usersTable).where(eq(usersTable.id, session.userId));
    if (!users.length || users[0].role !== "admin") {
      return res.status(404).json({ error: "Not Found", message: "Lesson not found" });
    }
  }
  const session = (req as any).session;
  let isCompleted = null;
  if (session?.userId) {
    const completions = await db.select().from(lessonCompletionsTable).where(
      and(eq(lessonCompletionsTable.userId, session.userId), eq(lessonCompletionsTable.lessonId, id))
    );
    isCompleted = completions.length > 0;
  }
  return res.json({ ...lesson, isCompleted });
});

router.post("/:id/complete", async (req: Request, res: Response) => {
  const session = (req as any).session;
  if (!session?.userId) {
    return res.status(401).json({ error: "Unauthorized", message: "Not authenticated" });
  }
  const lessonId = parseInt(req.params.id);
  const lessons = await db.select().from(lessonsTable).where(eq(lessonsTable.id, lessonId));
  if (!lessons.length || lessons[0].status !== "published") {
    return res.status(404).json({ error: "Not Found", message: "Lesson not found" });
  }
  const existing = await db.select().from(lessonCompletionsTable).where(
    and(eq(lessonCompletionsTable.userId, session.userId), eq(lessonCompletionsTable.lessonId, lessonId))
  );
  if (!existing.length) {
    await db.insert(lessonCompletionsTable).values({ userId: session.userId, lessonId });
    await db.update(lessonsTable).set({ completionsCount: sql`${lessonsTable.completionsCount} + 1` }).where(eq(lessonsTable.id, lessonId));
    await db.update(usersTable).set({ ecoPoints: sql`${usersTable.ecoPoints} + ${lessons[0].ecoPoints}` }).where(eq(usersTable.id, session.userId));
  }
  return res.json({ message: "Lesson completed" });
});

export default router;
