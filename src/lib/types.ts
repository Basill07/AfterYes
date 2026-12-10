export type SectorId = "web" | "brand" | "marketing" | "video" | "custom";

export type SectorPack = {
  id: SectorId;
  name: string;
  blurb: string;
  milestones: string[];
  approvals: string[];
  deliverables: string[];
  clauses: { title: string; body: string }[];
};

export type TaskStatus = "todo" | "doing" | "done";
export type Task = { id: string; title: string; owner: string; due: string; status: TaskStatus };

export type ApprovalState = "pending" | "approved" | "changes";
export type Approval = {
  id: string;
  title: string;
  sentAt: string; // ISO date (yyyy-mm-dd)
  state: ApprovalState;
  resolvedAt?: string;
  note?: string;
};

export type Invoice = {
  id: string;
  number: string;
  label: string;
  percent: number;
  due: string; // ISO date, or "" when tied to a milestone
  dueLabel?: string;
  paidAt?: string;
};

export type FileLink = { id: string; title: string; kind: string; href: string };

export type Project = {
  id: string;
  client: { company: string; contact: string; email: string };
  title: string;
  sector: SectorId;
  total: number; // in rupees
  startDate: string;
  launchDate: string;
  lead: string;
  signedAt?: string;
  signedBy?: string;
  completedAt?: string;
  tasks: Task[];
  approvals: Approval[];
  invoices: Invoice[];
  files: FileLink[];
  updates: { id: string; date: string; text: string }[];
};

export type Studio = { name: string; owner: string };
