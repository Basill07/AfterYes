export type SectorId = "web" | "brand" | "marketing" | "video" | "custom";

export type Clause = { title: string; body: string };

export type SectorPack = {
  id: SectorId;
  name: string;
  blurb: string;
  milestones: string[];
  approvals: string[];
  deliverables: string[];
  clauses: Clause[];
};

export type Studio = { name: string; owner: string };

/** A client company with one login. One client can hold several projects. */
export type Client = {
  id: string;
  company: string;
  contact: string;
  email: string;
  phone?: string;
  /** invite: the client gets a link and sets their own password. password: the studio created the account with a temporary password. */
  access: "invite" | "password";
  inviteCode: string;
  invitedAt: string; // ISO datetime
  joinedAt?: string; // ISO datetime, set on the client's first sign-in
  /** Demo only: kept in browser storage so the sign-in flow can be tried. A real backend would hash it. */
  password?: string;
  tempPassword?: boolean;
};

export type TaskStatus = "todo" | "doing" | "done";
export type Task = { id: string; title: string; owner: string; due: string; status: TaskStatus; fromRequest?: string };

export type Invoice = {
  id: string;
  number: string;
  label: string;
  amount: number; // rupees
  due: string; // yyyy-mm-dd
  dueLabel?: string;
  paidAt?: string;
  fromRequest?: string;
};

export type Signature = {
  name: string;
  method: "drawn" | "typed";
  image: string; // PNG data URL
  at: string; // ISO datetime
  hash: string; // SHA-256 of the contract content that was signed
};

export type Contract = {
  /** template: built from the sector pack. ai: written by Claude from the studio's instructions. upload: the studio's own PDF. */
  source: "template" | "ai" | "upload";
  status: "draft" | "sent" | "signed";
  clauses: Clause[];
  instructions?: string;
  file?: { name: string; url: string; size: number };
  sentAt?: string;
  signature?: Signature;
};

/** A progress report the studio posts to the client, with optional images. */
export type Update = { id: string; at: string; title: string; text: string; images: string[]; author: string };

/** One deliverable on the handover checklist. The studio marks it handed over, the client marks it received. */
export type HandoverItem = { id: string; label: string; link?: string; handedAt?: string; receivedAt?: string };

export type Testimonial = { rating: number; text: string; name: string; role?: string; publish: boolean; at: string };

/** The wrap-up stage: what gets handed over, how long support lasts, and the testimonial ask. */
export type Handover = {
  items: HandoverItem[];
  supportDays: number;
  testimonialAskedAt?: string; // ISO datetime, set automatically when the project is completed
  testimonial?: Testimonial;
};

export type Project = {
  id: string;
  clientId: string;
  title: string;
  sector: SectorId;
  total: number;
  startDate: string;
  launchDate: string;
  lead: string;
  contract: Contract;
  tasks: Task[];
  invoices: Invoice[];
  updates: Update[];
  completedAt?: string;
  fromRequest?: string;
  handover?: Handover;
};

export type ConfirmState = "pending" | "approved" | "changes";
export type Confirm = { title: string; state: ConfirmState; note?: string; resolvedAt?: string };

/**
 * One message in the client's chat. There is one chat per client; each message can be tagged with a project.
 * A message is plain text (with images), a confirmation card, a request or quote card, or a small event line.
 */
export type Message = {
  id: string;
  clientId: string;
  projectId?: string;
  from: "agency" | "client";
  author: string;
  at: string; // ISO datetime
  text?: string;
  images?: string[];
  confirm?: Confirm;
  requestId?: string;
  kind?: "request" | "quote" | "testimonial";
  event?: string;
};

export type QuoteItem = { label: string; amount: number };
export type Quote = { summary: string; items: QuoteItem[]; tasks: string[]; days: number; sentAt: string; respondedAt?: string; source: "ai" | "template" | "manual" };

export type RequestStatus = "open" | "quoted" | "accepted" | "declined";
/** A change request on an existing project, or a request for a quote on new work. */
export type ClientRequest = {
  id: string;
  clientId: string;
  projectId?: string;
  kind: "change" | "new";
  title: string;
  details: string;
  budget?: string;
  at: string;
  status: RequestStatus;
  quote?: Quote;
  resultProjectId?: string;
};

export type Data = {
  clients: Client[];
  projects: Project[];
  messages: Message[];
  requests: ClientRequest[];
  seq: number; // next invoice number
};
