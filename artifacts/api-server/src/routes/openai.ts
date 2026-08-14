import { Router } from "express";
import type { Request } from "express";
import { db, conversations, messages } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import {
  CreateOpenaiConversationBody,
  GetOpenaiConversationParams,
  DeleteOpenaiConversationParams,
  ListOpenaiMessagesParams,
  SendOpenaiMessageParams,
  SendOpenaiMessageBody,
} from "@workspace/api-zod";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();

const SYSTEM_PROMPT = `You are Nexus AI, a premium enterprise AI copilot for Rudlyn Technology Pvt. Ltd.
You assist employees with their day-to-day work tasks including:
- Drafting professional emails, leave requests, status reports
- Analysing project delivery risks, timesheets, and utilisation
- Answering questions about HR policies, payroll, compliance training
- Recommending learning paths and certifications
- Providing insights on team performance and goal tracking

Employee context:
- Name: Arjun Patra (ID: RUD-2024-0847)
- Role: Sr. Marketing Manager
- Current Project: Project Nexus Alpha (client: Horizon Foods, UK, code: PNA-2024)
- Manager: Priya Menon (Delivery Manager)
- HR Partner: Neha Agarwal
- Client Manager: Sarah Mitchell

Always respond in a professional, concise, and helpful manner. Use markdown formatting where appropriate (bold for key points, bullet lists for structured info). Sign off suggestions or drafts clearly.`;

/** Conversation owner = the user who created it; admins see everything. */
function ownsConversation(req: Request, conv: typeof conversations.$inferSelect): boolean {
  if (req.user?.role === "admin") return true;
  return conv.userId != null && conv.userId === req.user?.userId;
}

router.get("/openai/conversations", async (req, res) => {
  try {
    let convs = await db.select().from(conversations).orderBy(asc(conversations.createdAt));
    if (req.user?.role !== "admin") {
      convs = convs.filter(c => c.userId != null && c.userId === req.user?.userId);
    }
    return res.json(convs);
  } catch (err) {
    req.log.error({ err }, "Error listing conversations");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/openai/conversations", async (req, res) => {
  try {
    const body = CreateOpenaiConversationBody.parse(req.body);
    const [conv] = await db.insert(conversations)
      .values({ title: body.title, userId: req.user?.userId ?? null })
      .returning();
    return res.status(201).json(conv);
  } catch (err) {
    req.log.error({ err }, "Error creating conversation");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/openai/conversations/:id", async (req, res) => {
  try {
    const { id } = GetOpenaiConversationParams.parse({ id: Number(req.params.id) });
    const [conv] = await db.select().from(conversations).where(eq(conversations.id, id));
    if (!conv || !ownsConversation(req, conv)) return res.status(404).json({ error: "Not found" });
    const msgs = await db.select().from(messages).where(eq(messages.conversationId, id)).orderBy(asc(messages.createdAt));
    return res.json({ ...conv, messages: msgs });
  } catch (err) {
    req.log.error({ err }, "Error fetching conversation");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/openai/conversations/:id", async (req, res) => {
  try {
    const { id } = DeleteOpenaiConversationParams.parse({ id: Number(req.params.id) });
    const [conv] = await db.select().from(conversations).where(eq(conversations.id, id));
    if (!conv) return res.status(404).json({ error: "Not found" });
    if (!ownsConversation(req, conv)) return res.status(403).json({ error: "Insufficient permissions" });
    await db.delete(conversations).where(eq(conversations.id, id));
    return res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Error deleting conversation");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/openai/conversations/:id/messages", async (req, res) => {
  try {
    const { id } = ListOpenaiMessagesParams.parse({ id: Number(req.params.id) });
    const [conv] = await db.select().from(conversations).where(eq(conversations.id, id));
    if (!conv || !ownsConversation(req, conv)) return res.status(404).json({ error: "Not found" });
    const msgs = await db.select().from(messages).where(eq(messages.conversationId, id)).orderBy(asc(messages.createdAt));
    return res.json(msgs);
  } catch (err) {
    req.log.error({ err }, "Error listing messages");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/openai/conversations/:id/messages", async (req, res) => {
  try {
    const { id } = SendOpenaiMessageParams.parse({ id: Number(req.params.id) });
    const body = SendOpenaiMessageBody.parse(req.body);
    if (!openai) {
  return res.status(503).json({
    error: "AI service is not configured",
  });
}
    const [conv] = await db.select().from(conversations).where(eq(conversations.id, id));
    if (!conv || !ownsConversation(req, conv)) return res.status(404).json({ error: "Conversation not found" });

    await db.insert(messages).values({
      conversationId: id,
      role: "user",
      content: body.content,
    });

    const history = await db.select().from(messages).where(eq(messages.conversationId, id)).orderBy(asc(messages.createdAt));

    const chatMessages = [
      { role: "system" as const, content: SYSTEM_PROMPT },
      ...history.map(m => ({ role: m.role as "user" | "assistant", content: m.content })),
    ];

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();

    let fullResponse = "";

    const stream = await openai.chat.completions.create({
      model: "gpt-5.4",
      max_completion_tokens: 8192,
      messages: chatMessages,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        fullResponse += content;
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    await db.insert(messages).values({
      conversationId: id,
      role: "assistant",
      content: fullResponse,
    });

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    return res.end();
  } catch (err) {
    req.log.error({ err }, "Error streaming AI message");
    if (!res.headersSent) {
      return res.status(500).json({ error: "Internal server error" });
    } else {
      res.write(`data: ${JSON.stringify({ error: "Stream error" })}\n\n`);
      return res.end();
    }
  }
});

export default router;
