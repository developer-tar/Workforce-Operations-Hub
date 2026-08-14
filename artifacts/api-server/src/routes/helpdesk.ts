import { Router } from "express";
import type { Request } from "express";
import { db } from "@workspace/db";
import {
  ticketsTable,
  ticketCommentsTable,
  ticketCategoriesTable,
  slaPoliciesTable,
} from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod";
import {
  ListTicketsQueryParams,
  CreateTicketBody,
  GetTicketParams,
  UpdateTicketBody,
  UpdateTicketParams,
} from "@workspace/api-zod";
import { requireRole, scopedEmployeeId } from "../middlewares/auth";

const router = Router();

const CommentBody = z.object({
  comment: z.string().min(1).max(4000),
});

const PRIORITY_LADDER = ["low", "medium", "high", "critical"] as const;

/** Ticket owner = the reporting user account (works for clients too), the
 *  reporter's employee record, or any admin. */
function ownsTicket(req: Request, ticket: typeof ticketsTable.$inferSelect): boolean {
  if (req.user?.role === "admin") return true;
  if (ticket.reportedByUserId != null && ticket.reportedByUserId === req.user?.userId) return true;
  const ownId = scopedEmployeeId(req);
  return ownId > 0 && ticket.reportedByEmployeeId === ownId;
}

router.get("/helpdesk/tickets", async (req, res) => {
  try {
    const queryParams = ListTicketsQueryParams.safeParse(req.query);
    let tickets = await db.select().from(ticketsTable).orderBy(ticketsTable.createdAt);
    // Non-admins only see their own tickets.
    if (req.user?.role !== "admin") {
      tickets = tickets.filter(t => ownsTicket(req, t));
    }
    if (queryParams.success) {
      const { status, category } = queryParams.data;
      if (status) tickets = tickets.filter(t => t.status === status);
      if (category) tickets = tickets.filter(t => t.category === category);
    }
    return res.json(tickets);
  } catch (err) {
    req.log.error({ err }, "Error listing tickets");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/helpdesk/tickets", async (req, res) => {
  try {
    const body = CreateTicketBody.parse(req.body);
    const ticketNumber = `RDL-${Date.now().toString().slice(-6)}`;
    const slaHours = body.priority === "critical" ? 4 : body.priority === "high" ? 8 : body.priority === "medium" ? 24 : 72;
    const slaDeadline = new Date(Date.now() + slaHours * 3600 * 1000).toISOString();
    const [ticket] = await db.insert(ticketsTable).values({
      ...body,
      ticketNumber,
      reportedBy: req.user?.name ?? "Unknown",
      reportedByEmployeeId: scopedEmployeeId(req) > 0 ? scopedEmployeeId(req) : null,
      reportedByUserId: req.user?.userId ?? null,
      assignedTo: "IT Support Team",
      slaDeadline,
      createdAt: new Date(),
    }).returning();
    return res.status(201).json(ticket);
  } catch (err) {
    req.log.error({ err }, "Error creating ticket");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/helpdesk/tickets/:id", async (req, res) => {
  try {
    const { id } = GetTicketParams.parse({ id: Number(req.params.id) });
    const [ticket] = await db.select().from(ticketsTable).where(eq(ticketsTable.id, id));
    if (!ticket || !ownsTicket(req, ticket)) return res.status(404).json({ error: "Not found" });
    return res.json(ticket);
  } catch (err) {
    req.log.error({ err }, "Error fetching ticket");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/helpdesk/tickets/:id", requireRole("admin"), async (req, res) => {
  try {
    const { id } = UpdateTicketParams.parse({ id: Number(req.params.id) });
    const body = UpdateTicketBody.parse(req.body);
    const updateData: any = { ...body };
    if (body.status === "resolved") updateData.resolvedAt = new Date().toISOString();
    const [updated] = await db.update(ticketsTable).set(updateData).where(eq(ticketsTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Error updating ticket");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/helpdesk/categories", async (req, res) => {
  try {
    const categories = await db.select().from(ticketCategoriesTable).orderBy(ticketCategoriesTable.id);
    return res.json(categories);
  } catch (err) {
    req.log.error({ err }, "Error listing categories");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/helpdesk/sla-policies", async (req, res) => {
  try {
    const policies = await db.select().from(slaPoliciesTable).orderBy(slaPoliciesTable.id);
    return res.json(policies);
  } catch (err) {
    req.log.error({ err }, "Error listing SLA policies");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/helpdesk/tickets/:id/comments", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid id" });
    const [ticket] = await db.select().from(ticketsTable).where(eq(ticketsTable.id, id));
    if (!ticket || !ownsTicket(req, ticket)) return res.status(404).json({ error: "Not found" });
    const comments = await db.select().from(ticketCommentsTable)
      .where(eq(ticketCommentsTable.ticketId, id))
      .orderBy(ticketCommentsTable.id);
    return res.json(comments);
  } catch (err) {
    req.log.error({ err }, "Error listing ticket comments");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/helpdesk/tickets/:id/comments", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid id" });
    const parsed = CommentBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid request" });
    const [ticket] = await db.select().from(ticketsTable).where(eq(ticketsTable.id, id));
    if (!ticket || !ownsTicket(req, ticket)) return res.status(404).json({ error: "Not found" });
    const [comment] = await db.insert(ticketCommentsTable).values({
      ticketId: id,
      author: req.user?.name ?? "Unknown",
      comment: parsed.data.comment,
    }).returning();
    return res.status(201).json(comment);
  } catch (err) {
    req.log.error({ err }, "Error creating ticket comment");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.patch("/helpdesk/tickets/:id/escalate", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid id" });
    const [ticket] = await db.select().from(ticketsTable).where(eq(ticketsTable.id, id));
    if (!ticket || !ownsTicket(req, ticket)) return res.status(404).json({ error: "Not found" });

    const currentIdx = PRIORITY_LADDER.indexOf(ticket.priority as typeof PRIORITY_LADDER[number]);
    if (ticket.escalated || ticket.status === "escalated" || currentIdx >= PRIORITY_LADDER.length - 1) {
      return res.status(409).json({ error: "Ticket is already at maximum priority or escalated" });
    }
    const nextPriority = PRIORITY_LADDER[currentIdx + 1];
    const [updated] = await db.update(ticketsTable)
      .set({ priority: nextPriority, status: "escalated", escalated: true })
      .where(eq(ticketsTable.id, id))
      .returning();
    return res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Error escalating ticket");
    return res.status(400).json({ error: "Invalid request" });
  }
});

export default router;
