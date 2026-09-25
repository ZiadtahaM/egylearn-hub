import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq, ilike, and, SQL } from "drizzle-orm";
import { UpdateUserBody } from "@workspace/api-zod";
import { authMiddleware, type AuthRequest } from "../middlewares/auth.middleware";

const router = Router();

function formatUser(u: typeof usersTable.$inferSelect) {
  const { passwordHash: _, ...rest } = u;
  return { ...rest, createdAt: rest.createdAt?.toISOString() };
}

router.get("/users", authMiddleware, async (req, res) => {
  const { role, search, page = "1", limit = "20" } = req.query as Record<string, string>;
  const conditions: SQL[] = [];
  if (role) conditions.push(eq(usersTable.role, role));
  if (search) conditions.push(ilike(usersTable.name, `%${search}%`));

  const users = await db.select().from(usersTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .limit(parseInt(limit))
    .offset((parseInt(page) - 1) * parseInt(limit));

  res.json({ users: users.map(formatUser), total: users.length, page: parseInt(page), limit: parseInt(limit) });
});

router.get("/users/:id", authMiddleware, async (req, res) => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, parseInt(req.params.id))).limit(1);
  if (!user) { res.status(404).json({ message: "User not found" }); return; }
  res.json(formatUser(user));
});

router.patch("/users/:id", authMiddleware, async (req: AuthRequest, res) => {
  const parsed = UpdateUserBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid input" }); return; }

  const [updated] = await db.update(usersTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(usersTable.id, parseInt(req.params.id)))
    .returning();

  if (!updated) { res.status(404).json({ message: "User not found" }); return; }
  res.json(formatUser(updated));
});

export default router;
