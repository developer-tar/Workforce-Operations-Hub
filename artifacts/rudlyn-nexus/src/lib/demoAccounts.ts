import type { Session, AdminRole } from "@/lib/auth";

export const DEMO_PASSWORD = "nexus123";

export const EMPLOYEE_ACCOUNTS: Record<string, Omit<Session, "role" | "email">> = {
  "arjun.patra@rudlyn.com": {
    name: "Arjun Patra", initials: "AP", org: "Rudlyn Marketing Pvt. Ltd.",
    empId: "RUD-2024-0847", designation: "Sr. Marketing Manager",
  },
  "priya.sharma@rudlyn.com": {
    name: "Priya Sharma", initials: "PS", org: "Rudlyn Marketing Pvt. Ltd.",
    empId: "RUD-2023-0512", designation: "Performance Marketing Lead",
  },
};

export const CLIENT_ACCOUNTS: Record<string, Omit<Session, "role" | "email">> = {
  "sarah.mitchell@horizonfoods.com": {
    name: "Sarah Mitchell", initials: "SM", org: "Horizon Foods International Ltd.",
    designation: "VP — Brand & Digital Strategy", clientCode: "HF",
  },
  "priya.kapoor@tanishq.com": {
    name: "Priya Kapoor", initials: "PK", org: "Tanishq · Titan Company Ltd.",
    designation: "Head of Brand & Digital", clientCode: "CL-TNQ-001",
  },
  "rajesh.iyer@hdfcbank.com": {
    name: "Rajesh Iyer", initials: "RI", org: "HDFC Bank Ltd.",
    designation: "VP — Marketing & Customer Experience", clientCode: "CL-HDB-014",
  },
  "anita.menon@maruti.co.in": {
    name: "Anita Menon", initials: "AM", org: "Maruti Suzuki India Ltd.",
    designation: "GM — Brand Communications", clientCode: "CL-MSI-008",
  },
};

type AdminMeta = Omit<Session, "role" | "email"> & { adminRole: AdminRole };

export const ADMIN_ACCOUNTS: Record<string, AdminMeta> = {
  "admin@rudlyn.com": {
    name: "Vikram Singh", initials: "VS", org: "Rudlyn Marketing Pvt. Ltd.",
    empId: "RUD-ADM-0001", designation: "Chief Operating Officer",
    adminRole: "full_admin",
  },
  "recruiter@rudlyn.com": {
    name: "Neha Gupta", initials: "NG", org: "Rudlyn Marketing Pvt. Ltd.",
    empId: "RUD-ADM-0102", designation: "Talent Acquisition Lead",
    adminRole: "recruiter",
  },
  "hr@rudlyn.com": {
    name: "Karthik Rao", initials: "KR", org: "Rudlyn Marketing Pvt. Ltd.",
    empId: "RUD-ADM-0204", designation: "HR Business Partner",
    adminRole: "hr",
  },
  "finance@rudlyn.com": {
    name: "Meera Iyer", initials: "MI", org: "Rudlyn Marketing Pvt. Ltd.",
    empId: "RUD-ADM-0307", designation: "Finance Controller",
    adminRole: "finance",
  },
};

export const ADMIN_ROLE_LABELS: Record<AdminRole, string> = {
  full_admin: "Full Admin",
  recruiter:  "Recruiter",
  hr:         "HR",
  finance:    "Finance",
};

export const DEMO_ACCOUNTS = {
  employees: Object.keys(EMPLOYEE_ACCOUNTS).map(email => ({ email, ...EMPLOYEE_ACCOUNTS[email] })),
  clients:   Object.keys(CLIENT_ACCOUNTS).map(email   => ({ email, ...CLIENT_ACCOUNTS[email] })),
  admins:    Object.keys(ADMIN_ACCOUNTS).map(email    => ({ email, ...ADMIN_ACCOUNTS[email] })),
  password:  DEMO_PASSWORD,
};
