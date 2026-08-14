import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { clientsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { requireRole } from "../middlewares/auth";

const router: IRouter = Router();

const CreateClientBody = z.object({
  clientCode: z.string().min(1),
  name: z.string().min(1),
  industry: z.string().min(1),
  location: z.string().min(1),
  accountManager: z.string().optional(),
  contactName: z.string().optional(),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().optional(),
  status: z.string().optional(),
});

const UpdateClientBody = z.object({
  name: z.string().min(1).optional(),
  industry: z.string().min(1).optional(),
  location: z.string().min(1).optional(),
  accountManager: z.string().optional(),
  contactName: z.string().optional(),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().optional(),
  status: z.string().optional(),
});

router.get("/clients", async (req, res) => {
  try {
    const clients = await db.select().from(clientsTable);
    return res.json(clients);
  } catch (err) {
    req.log.error({ err }, "Error listing clients");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/clients", requireRole("admin"), async (req, res) => {
  try {
    const body = CreateClientBody.parse(req.body);
    const [client] = await db.insert(clientsTable).values(body).returning();
    return res.status(201).json(client);
  } catch (err) {
    req.log.error({ err }, "Error creating client");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.patch("/clients/:id", requireRole("admin"), async (req, res) => {
  try {
    const idParam = String(req.params.id);
    if (!/^\d+$/.test(idParam)) return res.status(404).json({ error: "Not found" });
    const id = Number(idParam);
    const body = UpdateClientBody.parse(req.body);
    const [updated] = await db.update(clientsTable).set(body).where(eq(clientsTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Error updating client");
    return res.status(400).json({ error: "Invalid request" });
  }
});

export default router;
