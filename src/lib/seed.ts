import { addDays, isoDate } from "./logic";
import type { Project, Studio, TaskStatus } from "./types";

export const STUDIO: Studio = { name: "Northfield Studio", owner: "Basil" };

/** Sample data for the demo. Dates are relative to today so timers always look alive. */
export function seedProjects(today = isoDate()): Project[] {
  const d = (n: number) => addDays(today, n);
  const t = (title: string, owner: string, due: number, status: TaskStatus) => ({ id: title, title, owner, due: d(due), status });
  return [
    {
      id: "lumen",
      client: { company: "Lumen Coffee", contact: "Meera Nair", email: "meera@lumen.example" },
      title: "Website redesign",
      sector: "web",
      total: 120000,
      startDate: d(-12),
      launchDate: d(12),
      lead: "Riya",
      signedAt: d(-12),
      tasks: [
        t("Sitemap", "Riya", -8, "done"),
        t("Homepage design", "Riya", -4, "done"),
        t("Brand colours", "Basil", -2, "done"),
        t("Menu page build", "Arjun", 4, "doing"),
        t("Online order flow", "Riya", 6, "doing"),
        t("Blog page layout", "Riya", 8, "todo"),
        t("SEO setup", "Arjun", 10, "todo"),
      ],
      approvals: [
        { id: "a1", title: "Homepage design", sentAt: d(-2), state: "pending" },
        { id: "a2", title: "Menu page copy", sentAt: d(-1), state: "pending" },
        { id: "a3", title: "Sitemap", sentAt: d(-9), state: "approved", resolvedAt: d(-7) },
        { id: "a4", title: "Brand colours", sentAt: d(-3), state: "approved", resolvedAt: d(-2) },
      ],
      invoices: [
        { id: "i1", number: "INV-0141", label: "Deposit", percent: 40, due: d(-12), paidAt: d(-11) },
        { id: "i2", number: "INV-0142", label: "Design milestone", percent: 30, due: d(2) },
        { id: "i3", number: "INV-0143", label: "On launch", percent: 30, due: d(12), dueLabel: "On launch" },
      ],
      files: [
        { id: "f1", title: "Brand guidelines", kind: "PDF", href: "#" },
        { id: "f2", title: "Homepage design", kind: "Figma", href: "#" },
        { id: "f3", title: "Staging website", kind: "Link", href: "#" },
        { id: "f4", title: "Photo library", kind: "Drive folder", href: "#" },
        { id: "f5", title: "Signed contract", kind: "PDF", href: "#" },
      ],
      updates: [],
    },
    {
      id: "aster",
      client: { company: "Aster Health", contact: "Dev Menon", email: "dev@aster.example" },
      title: "Brand identity",
      sector: "brand",
      total: 85000,
      startDate: d(-6),
      launchDate: d(20),
      lead: "Basil",
      signedAt: d(-6),
      tasks: [
        t("Research and moodboard", "Basil", -2, "done"),
        t("Logo concepts", "Riya", 5, "doing"),
        t("Refinement", "Riya", 12, "todo"),
        t("Brand guidelines", "Basil", 18, "todo"),
      ],
      approvals: [{ id: "b1", title: "Moodboard", sentAt: d(-3), state: "approved", resolvedAt: d(-2) }],
      invoices: [
        { id: "j1", number: "INV-0138", label: "Deposit", percent: 40, due: d(-6), paidAt: d(-6) },
        { id: "j2", number: "INV-0139", label: "Concept choice", percent: 30, due: d(8) },
        { id: "j3", number: "INV-0140", label: "Final files", percent: 30, due: d(20), dueLabel: "On delivery" },
      ],
      files: [{ id: "g1", title: "Moodboard", kind: "PDF", href: "#" }],
      updates: [],
    },
    {
      id: "kite",
      client: { company: "Kite Running Co.", contact: "Sana Iqbal", email: "sana@kite.example" },
      title: "Spring campaign",
      sector: "marketing",
      total: 60000,
      startDate: d(-30),
      launchDate: d(3),
      lead: "Arjun",
      signedAt: d(-30),
      tasks: [
        t("Audit and strategy", "Arjun", -24, "done"),
        t("Content calendar", "Arjun", -16, "done"),
        t("Campaign launch", "Riya", -6, "done"),
        t("Monthly report", "Arjun", 3, "doing"),
      ],
      approvals: [
        { id: "c1", title: "Strategy", sentAt: d(-25), state: "approved", resolvedAt: d(-24) },
        { id: "c2", title: "Ad creatives", sentAt: d(-10), state: "approved", resolvedAt: d(-9) },
      ],
      invoices: [
        { id: "k1", number: "INV-0131", label: "Deposit", percent: 40, due: d(-30), paidAt: d(-29) },
        { id: "k2", number: "INV-0132", label: "Campaign launch", percent: 30, due: d(-6), paidAt: d(-5) },
        { id: "k3", number: "INV-0133", label: "Final report", percent: 30, due: d(3), dueLabel: "On report" },
      ],
      files: [],
      updates: [],
    },
    {
      id: "orbit",
      client: { company: "Orbit Labs", contact: "Kabir Shah", email: "kabir@orbit.example" },
      title: "Product launch film",
      sector: "video",
      total: 150000,
      startDate: d(-8),
      launchDate: d(24),
      lead: "Riya",
      signedAt: d(-8),
      tasks: [
        t("Script and storyboard", "Riya", -1, "doing"),
        t("Shoot", "Arjun", 8, "todo"),
        t("Edit", "Arjun", 16, "todo"),
        t("Final delivery", "Riya", 24, "todo"),
      ],
      approvals: [{ id: "d1", title: "Script", sentAt: d(-5), state: "pending" }],
      invoices: [
        { id: "l1", number: "INV-0136", label: "Deposit", percent: 40, due: d(-8), paidAt: d(-7) },
        { id: "l2", number: "INV-0137", label: "After shoot", percent: 30, due: d(9) },
        { id: "l3", number: "INV-0144", label: "Final film", percent: 30, due: d(24), dueLabel: "On delivery" },
      ],
      files: [],
      updates: [],
    },
  ];
}
