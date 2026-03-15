import { Router, type IRouter, Request, Response } from "express";
import bcrypt from "bcryptjs";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/me", async (req: Request, res: Response) => {
  const session = (req as any).session;
  if (!session?.userId) {
    return res.status(401).json({ error: "Unauthorized", message: "Not authenticated" });
  }
  const users = await db.select().from(usersTable).where(eq(usersTable.id, session.userId));
  if (!users.length) {
    return res.status(401).json({ error: "Unauthorized", message: "User not found" });
  }
  const user = users[0];
  return res.json({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    ecoPoints: user.ecoPoints,
    joinedAt: user.joinedAt,
  });
});

router.post("/login", async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Bad Request", message: "Email and password required" });
  }
  const users = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!users.length) {
    return res.status(401).json({ error: "Unauthorized", message: "Invalid credentials" });
  }
  const user = users[0];
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: "Unauthorized", message: "Invalid credentials" });
  }
  (req as any).session.userId = user.id;
  return res.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      ecoPoints: user.ecoPoints,
      joinedAt: user.joinedAt,
    },
    message: "Login successful",
  });
});

router.post("/register", async (req: Request, res: Response) => {
  const { email, password, name } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ error: "Bad Request", message: "Email, password and name required" });
  }
  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (existing.length) {
    return res.status(400).json({ error: "Bad Request", message: "Email already registered" });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const inserted = await db.insert(usersTable).values({ email, passwordHash, name, role: "user", ecoPoints: 0 }).returning();
  const user = inserted[0];
  (req as any).session.userId = user.id;
  return res.status(201).json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      ecoPoints: user.ecoPoints,
      joinedAt: user.joinedAt,
    },
    message: "Registration successful",
  });
});

router.post("/logout", (req: Request, res: Response) => {
  (req as any).session.destroy();
  return res.json({ message: "Logged out" });
});

export default router;
