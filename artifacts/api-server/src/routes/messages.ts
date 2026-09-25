import { Router } from "express";
import { db, channelsTable, messagesTable, channelMembersTable, usersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { SendMessageBody, CreateChannelBody } from "@workspace/api-zod";
import { authMiddleware, type AuthRequest } from "../middlewares/auth.middleware";

const router = Router();

router.get("/channels", authMiddleware, async (req: AuthRequest, res) => {
  const channels = await db.select().from(channelsTable).limit(50);
  const enriched = await Promise.all(channels.map(async (ch) => {
    const [memberCount] = await db.select().from(channelMembersTable).where(eq(channelMembersTable.channelId, ch.id));
    const [lastMsg] = await db.select().from(messagesTable)
      .where(eq(messagesTable.channelId, ch.id))
      .orderBy(desc(messagesTable.createdAt)).limit(1);
    return {
      ...ch,
      memberCount: memberCount ? 1 : 0,
      lastMessage: lastMsg?.content ?? null,
      lastMessageAt: lastMsg?.createdAt?.toISOString() ?? null,
      createdAt: ch.createdAt.toISOString(),
    };
  }));
  res.json({ channels: enriched });
});

router.post("/channels", authMiddleware, async (req: AuthRequest, res) => {
  const parsed = CreateChannelBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid input" }); return; }

  const [channel] = await db.insert(channelsTable).values({
    name: parsed.data.name,
    nameAr: parsed.data.nameAr,
    type: parsed.data.type,
    courseId: parsed.data.courseId ?? null,
  }).returning();

  // Add creator as member
  await db.insert(channelMembersTable).values({ channelId: channel.id, userId: req.userId! });

  // Add other members
  if (parsed.data.memberIds?.length) {
    await db.insert(channelMembersTable).values(
      parsed.data.memberIds.map(uid => ({ channelId: channel.id, userId: uid }))
    );
  }

  res.status(201).json({ ...channel, memberCount: 1, createdAt: channel.createdAt.toISOString() });
});

router.get("/messages", authMiddleware, async (req, res) => {
  const { channelId, page = "1", limit = "50" } = req.query as Record<string, string>;
  if (!channelId) { res.status(400).json({ message: "channelId required" }); return; }

  const messages = await db.select().from(messagesTable)
    .where(eq(messagesTable.channelId, parseInt(channelId)))
    .orderBy(desc(messagesTable.createdAt))
    .limit(parseInt(limit))
    .offset((parseInt(page) - 1) * parseInt(limit));

  const enriched = await Promise.all(messages.reverse().map(async (m) => {
    const [sender] = await db.select({ name: usersTable.name, avatarUrl: usersTable.avatarUrl })
      .from(usersTable).where(eq(usersTable.id, m.senderId)).limit(1);
    return {
      ...m,
      senderName: sender?.name ?? "",
      senderAvatar: sender?.avatarUrl ?? null,
      createdAt: m.createdAt.toISOString(),
    };
  }));

  res.json({ messages: enriched, total: enriched.length });
});

router.post("/messages", authMiddleware, async (req: AuthRequest, res) => {
  const parsed = SendMessageBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid input" }); return; }

  const [message] = await db.insert(messagesTable).values({
    channelId: parsed.data.channelId,
    senderId: req.userId!,
    content: parsed.data.content,
    messageType: parsed.data.messageType ?? "text",
  }).returning();

  const [sender] = await db.select({ name: usersTable.name, avatarUrl: usersTable.avatarUrl })
    .from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);

  res.status(201).json({
    ...message,
    senderName: sender?.name ?? "",
    senderAvatar: sender?.avatarUrl ?? null,
    createdAt: message.createdAt.toISOString(),
  });
});

export default router;
