import { Router } from "express";
import { db } from "@workspace/db";
import { coursesTable, certificationsTable, enrollmentsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import {
  ListCoursesQueryParams,
  GetCourseParams,
} from "@workspace/api-zod";
import { scopedEmployeeId } from "../middlewares/auth";

const router = Router();

const EnrollBody = z.object({
  courseId: z.number().int().positive(),
});

const ProgressBody = z.object({
  progress: z.number().int().min(0).max(100),
});

const mapEnrollment = (e: typeof enrollmentsTable.$inferSelect) => ({
  ...e,
  progress: Number(e.progress),
});

const mapCourse = (c: typeof coursesTable.$inferSelect) => ({
  ...c,
  duration: Number(c.duration),
  completionPercent: Number(c.completionPercent),
  creditHours: Number(c.creditHours),
});

router.get("/learning/my-learning", async (req, res) => {
  try {
    const courses = await db.select().from(coursesTable);
    const inProgress = courses.filter(c => c.status === "in_progress").length;
    const completed = courses.filter(c => c.status === "completed").length;
    const mandatory = courses.filter(c => c.mandatory && c.status !== "completed").length;
    const certs = await db.select().from(certificationsTable);
    const certsDue = certs.filter(c => c.status === "expiring_soon").length;
    const totalHours = courses.reduce((sum, c) => sum + Number(c.creditHours), 0);

    return res.json({
      totalCourses: courses.length,
      inProgress,
      completed,
      mandatoryPending: mandatory,
      certificationsDue: certsDue,
      totalCreditHours: totalHours,
      learningHoursThisMonth: 14.5,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching learning dashboard");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/learning/courses", async (req, res) => {
  try {
    const queryParams = ListCoursesQueryParams.safeParse(req.query);
    let courses = await db.select().from(coursesTable);
    if (queryParams.success) {
      const { category, status } = queryParams.data;
      if (category) courses = courses.filter(c => c.category === category);
      if (status) courses = courses.filter(c => c.status === status);
    }
    return res.json(courses.map(mapCourse));
  } catch (err) {
    req.log.error({ err }, "Error listing courses");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/learning/courses/:id", async (req, res) => {
  try {
    const { id } = GetCourseParams.parse({ id: Number(req.params.id) });
    const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, id));
    if (!course) return res.status(404).json({ error: "Not found" });
    return res.json(mapCourse(course));
  } catch (err) {
    req.log.error({ err }, "Error fetching course");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/learning/enrollments", async (req, res) => {
  try {
    let rows;
    if (req.user?.role === "admin") {
      const q = Number((req.query as Record<string, unknown>)?.employeeId);
      if (Number.isInteger(q) && q > 0) {
        rows = await db.select().from(enrollmentsTable).where(eq(enrollmentsTable.employeeId, q));
      } else {
        rows = await db.select().from(enrollmentsTable);
      }
    } else {
      rows = await db.select().from(enrollmentsTable).where(eq(enrollmentsTable.employeeId, scopedEmployeeId(req)));
    }
    return res.json(rows.map(mapEnrollment));
  } catch (err) {
    req.log.error({ err }, "Error listing enrollments");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/learning/enrollments", async (req, res) => {
  try {
    const parsed = EnrollBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid request" });
    const employeeId = scopedEmployeeId(req);
    const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, parsed.data.courseId));
    if (!course) return res.status(404).json({ error: "Course not found" });

    const existing = await db.select().from(enrollmentsTable).where(and(
      eq(enrollmentsTable.employeeId, employeeId),
      eq(enrollmentsTable.courseId, parsed.data.courseId),
    ));
    if (existing.length > 0) return res.status(409).json({ error: "Already enrolled" });

    const [enrollment] = await db.insert(enrollmentsTable).values({
      employeeId,
      courseId: parsed.data.courseId,
      status: "in_progress",
      progress: "0",
      enrolledAt: new Date().toISOString(),
    }).returning();
    return res.status(201).json(mapEnrollment(enrollment));
  } catch (err) {
    req.log.error({ err }, "Error creating enrollment");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.patch("/learning/courses/:id/progress", async (req, res) => {
  try {
    const courseId = Number(req.params.id);
    if (!Number.isInteger(courseId) || courseId <= 0) return res.status(400).json({ error: "Invalid id" });
    const parsed = ProgressBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid request" });
    const employeeId = scopedEmployeeId(req);

    const updateData: Record<string, unknown> = { progress: parsed.data.progress.toString() };
    if (parsed.data.progress >= 100) {
      updateData.status = "completed";
      updateData.completedAt = new Date().toISOString();
    } else {
      updateData.status = "in_progress";
      updateData.completedAt = null;
    }

    const [updated] = await db.update(enrollmentsTable)
      .set(updateData)
      .where(and(
        eq(enrollmentsTable.courseId, courseId),
        eq(enrollmentsTable.employeeId, employeeId),
      ))
      .returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    return res.json(mapEnrollment(updated));
  } catch (err) {
    req.log.error({ err }, "Error updating progress");
    return res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/learning/certificates", async (req, res) => {
  try {
    const employeeId = scopedEmployeeId(req);
    const rows = await db.select().from(enrollmentsTable).where(and(
      eq(enrollmentsTable.employeeId, employeeId),
      eq(enrollmentsTable.status, "completed"),
    ));
    const courses = await db.select().from(coursesTable);
    const courseById = new Map(courses.map(c => [c.id, c]));
    const certificates = rows.map(e => {
      const course = courseById.get(e.courseId);
      return {
        enrollmentId: e.id,
        courseId: e.courseId,
        courseTitle: course?.title ?? "Unknown course",
        category: course?.category ?? null,
        provider: course?.provider ?? null,
        issuedAt: e.completedAt,
        certificateId: `CERT-${e.employeeId}-${e.courseId}`,
      };
    });
    return res.json(certificates);
  } catch (err) {
    req.log.error({ err }, "Error listing certificates");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/learning/mandatory", async (req, res) => {
  try {
    const employeeId = scopedEmployeeId(req);
    const courses = await db.select().from(coursesTable).where(eq(coursesTable.mandatory, true));
    const enrollments = await db.select().from(enrollmentsTable).where(eq(enrollmentsTable.employeeId, employeeId));
    const enrollByCourse = new Map(enrollments.map(e => [e.courseId, e]));
    const result = courses.map(c => {
      const e = enrollByCourse.get(c.id);
      return {
        ...mapCourse(c),
        enrolled: !!e,
        completed: e?.status === "completed",
        progress: e ? Number(e.progress) : 0,
        completedAt: e?.completedAt ?? null,
      };
    });
    return res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error listing mandatory courses");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/learning/certifications", async (req, res) => {
  try {
    const certs = await db.select().from(certificationsTable);
    return res.json(certs);
  } catch (err) {
    req.log.error({ err }, "Error listing certifications");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
