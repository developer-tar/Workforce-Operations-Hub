import bcrypt from "bcryptjs";
import { db, usersTable } from "@workspace/db";
import { sql } from "drizzle-orm";

// Idempotent demo-account seed: only runs when the users table is empty
// (e.g. a freshly published production database). Never touches existing data.
const DEMO_PASSWORD = "nexus123";

const DEMO_USERS = [
  { email: "arjun.patra@rudlyn.com", role: "employee", adminRole: null, name: "Arjun Patra", initials: "AP", org: "Rudlyn Marketing Pvt. Ltd.", empId: "RUD-2024-0847", designation: "Sr. Marketing Manager", clientCode: null, employeeId: 1 },
  { email: "priya.sharma@rudlyn.com", role: "employee", adminRole: null, name: "Priya Sharma", initials: "PS", org: "Rudlyn Marketing Pvt. Ltd.", empId: "RUD-2023-0512", designation: "Performance Marketing Lead", clientCode: null, employeeId: 2 },
  { email: "sarah.mitchell@horizonfoods.com", role: "client", adminRole: null, name: "Sarah Mitchell", initials: "SM", org: "Horizon Foods International Ltd.", empId: null, designation: "VP — Brand & Digital Strategy", clientCode: "HF", employeeId: null },
  { email: "priya.kapoor@tanishq.com", role: "client", adminRole: null, name: "Priya Kapoor", initials: "PK", org: "Tanishq · Titan Company Ltd.", empId: null, designation: "Head of Brand & Digital", clientCode: "CL-TNQ-001", employeeId: null },
  { email: "rajesh.iyer@hdfcbank.com", role: "client", adminRole: null, name: "Rajesh Iyer", initials: "RI", org: "HDFC Bank Ltd.", empId: null, designation: "VP — Marketing & Customer Experience", clientCode: "CL-HDB-014", employeeId: null },
  { email: "anita.menon@maruti.co.in", role: "client", adminRole: null, name: "Anita Menon", initials: "AM", org: "Maruti Suzuki India Ltd.", empId: null, designation: "GM — Brand Communications", clientCode: "CL-MSI-008", employeeId: null },
  { email: "admin@rudlyn.com", role: "admin", adminRole: "full_admin", name: "Vikram Singh", initials: "VS", org: "Rudlyn Marketing Pvt. Ltd.", empId: "RUD-ADM-0001", designation: "Chief Operating Officer", clientCode: null, employeeId: null },
  { email: "recruiter@rudlyn.com", role: "admin", adminRole: "recruiter", name: "Neha Gupta", initials: "NG", org: "Rudlyn Marketing Pvt. Ltd.", empId: "RUD-ADM-0102", designation: "Talent Acquisition Lead", clientCode: null, employeeId: null },
  { email: "hr@rudlyn.com", role: "admin", adminRole: "hr", name: "Karthik Rao", initials: "KR", org: "Rudlyn Marketing Pvt. Ltd.", empId: "RUD-ADM-0204", designation: "HR Business Partner", clientCode: null, employeeId: null },
  { email: "finance@rudlyn.com", role: "admin", adminRole: "finance", name: "Meera Iyer", initials: "MI", org: "Rudlyn Marketing Pvt. Ltd.", empId: "RUD-ADM-0307", designation: "Finance Controller", clientCode: null, employeeId: null },
] as const;

export async function seedDemoUsersIfEmpty(log: { info: (msg: string) => void; error: (obj: unknown, msg: string) => void }): Promise<void> {
  try {
    const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(usersTable);
    if (count > 0) return;
    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
    await db
      .insert(usersTable)
      .values(DEMO_USERS.map((u) => ({ ...u, passwordHash })))
      .onConflictDoNothing();
    log.info(`Seeded ${DEMO_USERS.length} demo users (users table was empty)`);
  } catch (err) {
    log.error({ err }, "Demo user seed failed");
  }
}
