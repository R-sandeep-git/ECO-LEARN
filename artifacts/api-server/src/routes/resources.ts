import { Router, type IRouter, Request, Response } from "express";
import { db, resourcesTable } from "@workspace/db";
import { eq, and, ilike } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req: Request, res: Response) => {
  const { type, category, search } = req.query as Record<string, string>;
  const conditions: any[] = [];
  if (type) conditions.push(eq(resourcesTable.type, type));
  if (category) conditions.push(eq(resourcesTable.category, category));
  if (search) conditions.push(ilike(resourcesTable.title, `%${search}%`));

  const resources = conditions.length
    ? await db.select().from(resourcesTable).where(and(...conditions))
    : await db.select().from(resourcesTable);

  return res.json({ resources, total: resources.length });
});

export default router;
