import { Router, type IRouter, Request, Response } from "express";
import { db, projectsTable, projectParticipantsTable, usersTable } from "@workspace/db";
import { eq, and, ilike, sql } from "drizzle-orm";

const router: IRouter = Router();

function parseProject(p: any) {
  return {
    ...p,
    steps: JSON.parse(p.steps || "[]"),
    materials: JSON.parse(p.materials || "[]"),
  };
}

router.get("/", async (req: Request, res: Response) => {
  const { category, search } = req.query as Record<string, string>;
  const conditions: any[] = [];
  if (category) conditions.push(eq(projectsTable.category, category));
  if (search) conditions.push(ilike(projectsTable.title, `%${search}%`));

  const projects = conditions.length
    ? await db.select().from(projectsTable).where(and(...conditions))
    : await db.select().from(projectsTable);

  const session = (req as any).session;
  let joinedIds = new Set<number>();
  if (session?.userId) {
    const joins = await db.select().from(projectParticipantsTable).where(eq(projectParticipantsTable.userId, session.userId));
    joinedIds = new Set(joins.map(j => j.projectId));
  }

  return res.json({
    projects: projects.map(p => ({ ...parseProject(p), isJoined: joinedIds.has(p.id) })),
    total: projects.length,
  });
});

router.get("/:id", async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const projects = await db.select().from(projectsTable).where(eq(projectsTable.id, id));
  if (!projects.length) {
    return res.status(404).json({ error: "Not Found", message: "Project not found" });
  }
  const session = (req as any).session;
  let isJoined = null;
  if (session?.userId) {
    const joins = await db.select().from(projectParticipantsTable).where(
      and(eq(projectParticipantsTable.userId, session.userId), eq(projectParticipantsTable.projectId, id))
    );
    isJoined = joins.length > 0;
  }
  return res.json({ ...parseProject(projects[0]), isJoined });
});

router.post("/:id/join", async (req: Request, res: Response) => {
  const session = (req as any).session;
  if (!session?.userId) {
    return res.status(401).json({ error: "Unauthorized", message: "Not authenticated" });
  }
  const projectId = parseInt(req.params.id);
  const projects = await db.select().from(projectsTable).where(eq(projectsTable.id, projectId));
  if (!projects.length) {
    return res.status(404).json({ error: "Not Found", message: "Project not found" });
  }
  const existing = await db.select().from(projectParticipantsTable).where(
    and(eq(projectParticipantsTable.userId, session.userId), eq(projectParticipantsTable.projectId, projectId))
  );
  if (!existing.length) {
    await db.insert(projectParticipantsTable).values({ userId: session.userId, projectId });
    await db.update(projectsTable).set({ participantsCount: sql`${projectsTable.participantsCount} + 1` }).where(eq(projectsTable.id, projectId));
    await db.update(usersTable).set({ ecoPoints: sql`${usersTable.ecoPoints} + ${projects[0].ecoPoints}` }).where(eq(usersTable.id, session.userId));
  }
  return res.json({ message: "Joined project" });
});

export default router;
