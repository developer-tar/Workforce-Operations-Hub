// ── Misc State Stores ───────────────────────────────────────────────────────
// localStorage-backed stores for secondary state-only mutations that previously
// lived only in component useState and were lost on remount.
//
// Each store follows the known-good pattern used by travelRequestStore /
// documentRequestStore / paymentStore:
//   STORAGE_KEY + STORAGE_VER + VER_KEY, load() with version check + seed
//   fallback, save() with try/catch, a module-level _store = load(), and
//   mutations that update _store AND save AND emit a window CustomEvent.
// Pages read via getters and subscribe to the event to re-render.

// Small helper: versioned load/save for a single JSON blob.
function makeLoad<T>(storageKey: string, verKey: string, ver: string, seed: () => T) {
  return function load(): T {
    try {
      const stored = localStorage.getItem(verKey);
      if (stored !== ver) {
        localStorage.removeItem(storageKey);
        localStorage.setItem(verKey, ver);
        return seed();
      }
      const raw = localStorage.getItem(storageKey);
      if (raw) return JSON.parse(raw) as T;
    } catch { /* fallback */ }
    return seed();
  };
}

function makeSave<T>(storageKey: string, eventName: string) {
  return function save(data: T): void {
    try { localStorage.setItem(storageKey, JSON.stringify(data)); } catch { /* noop */ }
    try { window.dispatchEvent(new CustomEvent(eventName)); } catch { /* noop */ }
  };
}

// ── Admin Contracts ─────────────────────────────────────────────────────────

export type ContractType = "MSA" | "SOW" | "DPA";
export type ContractStatus = "Active" | "Expiring Soon" | "Expired" | "Under Review";
export type RateCard = { L3: number; L4: number; L5: number; L6: number };

export type Contract = {
  id: string; client: string; clientInitials: string; type: ContractType; title: string;
  value: string; start: string; end: string; status: ContractStatus; signedBy: string;
  rateCard?: RateCard;
};

const CONTRACTS_KEY = "rudlyn_admin_contracts";
const CONTRACTS_VER = "v1";
const CONTRACTS_VER_KEY = "rudlyn_admin_contracts_ver";
export const CONTRACTS_EVENT = "adminContractsStoreChange";

let _contractsSeed: Contract[] = [];
export function initContractsSeed(seed: Contract[]): Contract[] {
  _contractsSeed = seed;
  _contracts = loadContracts();
  return getContracts();
}

const loadContracts = makeLoad<Contract[]>(
  CONTRACTS_KEY, CONTRACTS_VER_KEY, CONTRACTS_VER,
  () => _contractsSeed.map(c => ({ ...c })),
);
const saveContracts = makeSave<Contract[]>(CONTRACTS_KEY, CONTRACTS_EVENT);

let _contracts: Contract[] = loadContracts();

export function getContracts(): Contract[] {
  return [..._contracts];
}

export function addContract(contract: Contract): void {
  _contracts = [contract, ..._contracts];
  saveContracts(_contracts);
}

export function setContractStatus(id: string, status: ContractStatus): void {
  _contracts = _contracts.map(c => c.id === id ? { ...c, status } : c);
  saveContracts(_contracts);
}

// ── Admin Invoices ──────────────────────────────────────────────────────────

export type InvStatus = "Draft" | "Sent" | "Viewed" | "Paid" | "Overdue" | "Credit Note";

export type Invoice = {
  id: string; client: string; clientInitials: string; period: string;
  amount: number; gst: number; total: number; issued: string; due: string;
  status: InvStatus; type: "Tax Invoice" | "Statement" | "Credit Note"; irn: string | null;
};

const INVOICES_KEY = "rudlyn_admin_invoices";
const INVOICES_VER = "v1";
const INVOICES_VER_KEY = "rudlyn_admin_invoices_ver";
export const INVOICES_EVENT = "adminInvoicesStoreChange";

let _invoicesSeed: Invoice[] = [];
export function initInvoicesSeed(seed: Invoice[]): Invoice[] {
  _invoicesSeed = seed;
  _invoices = loadInvoices();
  return getInvoices();
}

const loadInvoices = makeLoad<Invoice[]>(
  INVOICES_KEY, INVOICES_VER_KEY, INVOICES_VER,
  () => _invoicesSeed.map(i => ({ ...i })),
);
const saveInvoices = makeSave<Invoice[]>(INVOICES_KEY, INVOICES_EVENT);

let _invoices: Invoice[] = loadInvoices();

export function getInvoices(): Invoice[] {
  return [..._invoices];
}

export function addInvoice(invoice: Invoice): void {
  _invoices = [invoice, ..._invoices];
  saveInvoices(_invoices);
}

export function setInvoiceStatus(id: string, status: InvStatus): void {
  _invoices = _invoices.map(i => i.id === id ? { ...i, status } : i);
  saveInvoices(_invoices);
}

// ── Ideas Lab ───────────────────────────────────────────────────────────────

export type IdeaStatus = "Open" | "Shortlisted" | "Funded" | "Live";
export type LabIdea = {
  id: number; title: string; body: string; author: string; dept: string;
  tag: string; votes: number; comments: number; status: IdeaStatus; date: string;
};

const IDEAS_KEY = "rudlyn_ideas_lab";
const IDEAS_VER = "v1";
const IDEAS_VER_KEY = "rudlyn_ideas_lab_ver";
const IDEAS_VOTES_KEY = "rudlyn_ideas_lab_votes";
export const IDEAS_EVENT = "ideasLabStoreChange";

let _ideasSeed: LabIdea[] = [];
export function initIdeasSeed(seed: LabIdea[]): LabIdea[] {
  _ideasSeed = seed;
  _ideas = loadIdeas();
  return getIdeas();
}

const loadIdeas = makeLoad<LabIdea[]>(
  IDEAS_KEY, IDEAS_VER_KEY, IDEAS_VER,
  () => _ideasSeed.map(i => ({ ...i })),
);
const loadIdeaVotes = makeLoad<Record<number, boolean>>(
  IDEAS_VOTES_KEY, IDEAS_VER_KEY, IDEAS_VER,
  () => ({}),
);
const saveIdeas = makeSave<LabIdea[]>(IDEAS_KEY, IDEAS_EVENT);
const saveIdeaVotes = makeSave<Record<number, boolean>>(IDEAS_VOTES_KEY, IDEAS_EVENT);

let _ideas: LabIdea[] = loadIdeas();
let _ideaVotes: Record<number, boolean> = loadIdeaVotes();

export function getIdeas(): LabIdea[] {
  return [..._ideas];
}

export function getIdeaVotes(): Record<number, boolean> {
  return { ..._ideaVotes };
}

export function addIdea(idea: LabIdea): void {
  _ideas = [idea, ..._ideas];
  saveIdeas(_ideas);
}

export function toggleIdeaVote(id: number): void {
  const has = _ideaVotes[id];
  _ideas = _ideas.map(i => i.id === id ? { ...i, votes: i.votes + (has ? -1 : 1) } : i);
  _ideaVotes = { ..._ideaVotes, [id]: !has };
  saveIdeas(_ideas);
  saveIdeaVotes(_ideaVotes);
}

// ── Innovation Hub ──────────────────────────────────────────────────────────

export type InnoStage = "Idea" | "Shortlisted" | "In Build" | "Launched";
export type InnoComment = { author: string; text: string; date: string };
export type InnoIdea = {
  id: number; title: string; summary: string; author: string; team: string;
  stage: InnoStage; votes: number; comments: InnoComment[]; tags: string[]; voted?: boolean;
};

const INNO_KEY = "rudlyn_innovation";
const INNO_VER = "v1";
const INNO_VER_KEY = "rudlyn_innovation_ver";
export const INNO_EVENT = "innovationStoreChange";

let _innoSeed: InnoIdea[] = [];
export function initInnoSeed(seed: InnoIdea[]): InnoIdea[] {
  _innoSeed = seed;
  _inno = loadInno();
  return getInnoIdeas();
}

const loadInno = makeLoad<InnoIdea[]>(
  INNO_KEY, INNO_VER_KEY, INNO_VER,
  () => _innoSeed.map(i => ({ ...i, comments: i.comments.map(c => ({ ...c })), tags: [...i.tags] })),
);
const saveInno = makeSave<InnoIdea[]>(INNO_KEY, INNO_EVENT);

let _inno: InnoIdea[] = loadInno();

export function getInnoIdeas(): InnoIdea[] {
  return _inno.map(i => ({ ...i, comments: i.comments.map(c => ({ ...c })), tags: [...i.tags] }));
}

export function addInnoIdea(idea: InnoIdea): void {
  _inno = [idea, ..._inno];
  saveInno(_inno);
}

export function toggleInnoVote(id: number): void {
  _inno = _inno.map(i => i.id === id ? { ...i, voted: !i.voted, votes: i.votes + (i.voted ? -1 : 1) } : i);
  saveInno(_inno);
}

export function addInnoComment(id: number, comment: InnoComment): void {
  _inno = _inno.map(i => i.id === id ? { ...i, comments: [...i.comments, comment] } : i);
  saveInno(_inno);
}

// ── Approval Detail · discussion thread ─────────────────────────────────────

export type ThreadMessage = { author: string; text: string; at: string };

const THREAD_KEY = "rudlyn_approval_threads";
const THREAD_VER = "v1";
const THREAD_VER_KEY = "rudlyn_approval_threads_ver";
export const THREAD_EVENT = "approvalThreadStoreChange";

// Threads keyed by approval id. A missing key means "use the provided seed".
const loadThreads = makeLoad<Record<string, ThreadMessage[]>>(
  THREAD_KEY, THREAD_VER_KEY, THREAD_VER,
  () => ({}),
);
const saveThreads = makeSave<Record<string, ThreadMessage[]>>(THREAD_KEY, THREAD_EVENT);

let _threads: Record<string, ThreadMessage[]> = loadThreads();

export function getApprovalThread(id: string, seed: ThreadMessage[]): ThreadMessage[] {
  const existing = _threads[id];
  if (existing) return existing.map(m => ({ ...m }));
  return seed.map(m => ({ ...m }));
}

export function addApprovalThreadMessage(id: string, seed: ThreadMessage[], message: ThreadMessage): ThreadMessage[] {
  const base = _threads[id] ?? seed.map(m => ({ ...m }));
  const next = [...base, message];
  _threads = { ..._threads, [id]: next };
  saveThreads(_threads);
  return next.map(m => ({ ...m }));
}

// ── AppCenter · dismissed "My Today" approvals ──────────────────────────────

const DISMISSED_KEY = "rudlyn_appcenter_dismissed_approvals";
const DISMISSED_VER = "v1";
const DISMISSED_VER_KEY = "rudlyn_appcenter_dismissed_approvals_ver";
export const DISMISSED_EVENT = "appCenterDismissedStoreChange";

const loadDismissed = makeLoad<number[]>(
  DISMISSED_KEY, DISMISSED_VER_KEY, DISMISSED_VER,
  () => [],
);
const saveDismissed = makeSave<number[]>(DISMISSED_KEY, DISMISSED_EVENT);

let _dismissed: number[] = loadDismissed();

export function getDismissedApprovals(): Set<number> {
  return new Set(_dismissed);
}

export function dismissApproval(id: number): void {
  if (!_dismissed.includes(id)) {
    _dismissed = [..._dismissed, id];
    saveDismissed(_dismissed);
  }
}

// ── Policy acknowledgements (compliance library) ────────────────────────────

const POLICY_ACK_KEY = "rudlyn_policy_acks";
const POLICY_ACK_VER = "v1";
const POLICY_ACK_VER_KEY = "rudlyn_policy_acks_ver";
export const POLICY_ACK_EVENT = "policyAckStoreChange";

const loadPolicyAcks = makeLoad<string[]>(
  POLICY_ACK_KEY, POLICY_ACK_VER_KEY, POLICY_ACK_VER,
  () => [],
);
const savePolicyAcks = makeSave<string[]>(POLICY_ACK_KEY, POLICY_ACK_EVENT);

let _policyAcks: string[] = loadPolicyAcks();

export function isPolicyAcknowledged(slug: string): boolean {
  return _policyAcks.includes(slug);
}

export function acknowledgePolicy(slug: string): void {
  if (!_policyAcks.includes(slug)) {
    _policyAcks = [..._policyAcks, slug];
    savePolicyAcks(_policyAcks);
  }
}
