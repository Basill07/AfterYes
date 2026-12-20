import { addDays, isoDate } from "./logic";
import { SECTORS } from "./sectors";
import type { Clause, Data, Message, Studio, TaskStatus } from "./types";

export const STUDIO: Studio = { name: "Northfield Studio", owner: "Basil" };

/** Sample data for the demo. Dates are relative to today so timers always look alive. */
export function seedData(today = isoDate()): Data {
  const d = (n: number) => addDays(today, n);
  /** ISO datetime n days from today at hh:mm local time. */
  const at = (n: number, hh: number, mm = 0) => {
    const x = new Date(`${d(n)}T00:00:00`);
    x.setHours(hh, mm);
    return x.toISOString();
  };
  const t = (title: string, owner: string, due: number, status: TaskStatus, fromRequest?: string) => ({ id: title, title, owner, due: d(due), status, fromRequest });
  const typed = (name: string, n: number) => ({ name, method: "typed" as const, image: "", at: at(n, 11, 24), hash: "9f2c4e7a1b8d3f60c5e2a9b7d4f1e8c3a6b0d9e2f5c8a1b4d7e0f3a6c9b2e5d8" });

  const photoClauses: Clause[] = [
    { title: "Scope", body: "One half-day shoot at the Lumen Coffee café covering 24 menu items and 6 interior shots, followed by colour grading and retouching of 30 final images." },
    { title: "Schedule", body: "The shoot happens within 10 days of signing, on a date agreed in the chat. Final images are delivered within 7 working days after the shoot." },
    { title: "Client responsibilities", body: "The client prepares each dish on the agreed shot list and keeps the café closed to guests during the shoot window." },
    { title: "Usage rights", body: "The client may use the final images on its website, menus, social media and print without time limit. The studio may show up to 5 images in its portfolio." },
    { title: "Payment", body: "50% on signing and 50% on delivery of the final images, each payable within 7 days of the invoice." },
    { title: "Cancellation", body: "Shoots moved with less than 48 hours notice may be charged a ₹5,000 rebooking fee." },
  ];

  const messages: Message[] = [
    // Lumen Coffee: one chat across both projects
    { id: "m1", clientId: "lumen", projectId: "lumen-site", from: "agency", author: "Riya", at: at(-12, 10, 5), event: "Contract signed for Website redesign" },
    { id: "m2", clientId: "lumen", projectId: "lumen-site", from: "agency", author: "Riya", at: at(-9, 11, 30), text: "The sitemap is ready. Seven pages, with the online order flow living under Menu.", confirm: { title: "Sitemap", state: "approved", resolvedAt: at(-7, 9, 12) } },
    { id: "m3", clientId: "lumen", from: "client", author: "Meera Nair", at: at(-7, 18, 40), requestId: "r-photo", kind: "request" },
    { id: "m4", clientId: "lumen", from: "agency", author: "Basil", at: at(-6, 12, 15), requestId: "r-photo", kind: "quote" },
    { id: "m5", clientId: "lumen", projectId: "lumen-photo", from: "client", author: "Meera Nair", at: at(-5, 9, 2), event: "Quote accepted. Menu photography is now a project" },
    { id: "m6", clientId: "lumen", projectId: "lumen-site", from: "agency", author: "Basil", at: at(-3, 16, 20), text: "Two palettes from the moodboard. We lean towards the warm one for the menus.", images: ["/demo/lumen-palette.svg"], confirm: { title: "Brand colours", state: "approved", resolvedAt: at(-2, 10, 3) } },
    { id: "m7", clientId: "lumen", projectId: "lumen-site", from: "client", author: "Meera Nair", at: at(-2, 10, 4), text: "Warm one, definitely. It feels like the café." },
    { id: "m8", clientId: "lumen", projectId: "lumen-site", from: "agency", author: "Riya", at: at(-2, 15, 45), text: "The homepage design is ready for your review. The mobile version is in the second frame.", images: ["/demo/lumen-homepage.svg"], confirm: { title: "Homepage design", state: "pending" } },
    { id: "m9", clientId: "lumen", projectId: "lumen-site", from: "client", author: "Meera Nair", at: at(-2, 19, 10), text: "Love the direction! Checking one thing with my partner tonight." },
    { id: "m10", clientId: "lumen", projectId: "lumen-photo", from: "agency", author: "Basil", at: at(-1, 10, 0), event: "Contract sent for Menu photography" },
    { id: "m11", clientId: "lumen", projectId: "lumen-site", from: "agency", author: "Riya", at: at(-1, 12, 30), text: "Menu page copy, with the new seasonal drinks section.", images: ["/demo/lumen-menu.svg"], confirm: { title: "Menu page copy", state: "pending" } },
    { id: "m12", clientId: "lumen", projectId: "lumen-site", from: "client", author: "Meera Nair", at: at(-1, 17, 5), requestId: "r-gift", kind: "request" },
    { id: "m13", clientId: "lumen", projectId: "lumen-site", from: "agency", author: "Basil", at: at(0, 9, 40), requestId: "r-gift", kind: "quote" },

    // Aster Health
    { id: "n1", clientId: "aster", projectId: "aster-brand", from: "agency", author: "Basil", at: at(-6, 9, 0), event: "Contract signed for Brand identity" },
    { id: "n2", clientId: "aster", projectId: "aster-brand", from: "agency", author: "Basil", at: at(-3, 14, 0), text: "Moodboard for the new identity: calm, clinical, but human.", confirm: { title: "Moodboard", state: "approved", resolvedAt: at(-2, 11, 0) } },
    { id: "n3", clientId: "aster", projectId: "aster-brand", from: "agency", author: "Riya", at: at(-1, 16, 10), text: "First pass at the three logo directions. Final concepts on Friday.", images: ["/demo/aster-logos.svg"] },
    { id: "n4", clientId: "aster", projectId: "aster-brand", from: "client", author: "Dev Menon", at: at(-1, 18, 22), text: "The middle one is already my favourite." },
    { id: "n5", clientId: "aster", projectId: "aster-brand", from: "client", author: "Dev Menon", at: at(0, 8, 50), requestId: "r-anim", kind: "request" },

    // Kite Running Co.
    { id: "k1", clientId: "kite", projectId: "kite-camp", from: "agency", author: "Arjun", at: at(-10, 10, 0), text: "Ad creatives for the spring push.", images: ["/demo/kite-ads.svg"], confirm: { title: "Ad creatives", state: "approved", resolvedAt: at(-9, 9, 30) } },
    { id: "k0a", clientId: "kite", projectId: "kite-landing", from: "agency", author: "Studio", at: at(-12, 17, 0), event: "Store launch page is complete. Support runs 30 days" },
    { id: "k0b", clientId: "kite", projectId: "kite-landing", from: "agency", author: "Riya", at: at(-12, 17, 1), kind: "testimonial", text: "Thank you for trusting us with the store launch page, Sana. If you have a minute, a few words about working with us would mean a lot." },
    { id: "k0c", clientId: "kite", projectId: "kite-landing", from: "client", author: "Sana Iqbal", at: at(-11, 9, 20), event: "Live landing page received" },
    { id: "k0d", clientId: "kite", projectId: "kite-landing", from: "client", author: "Sana Iqbal", at: at(-11, 9, 21), event: "Design files received" },
    { id: "k2", clientId: "kite", from: "client", author: "Sana Iqbal", at: at(0, 11, 15), requestId: "r-summer", kind: "request" },

    // Orbit Labs
    { id: "o1", clientId: "orbit", projectId: "orbit-film", from: "client", author: "Kabir Shah", at: at(-8, 9, 30), event: "Contract signed for Product launch film" },
    { id: "o2", clientId: "orbit", projectId: "orbit-film", from: "agency", author: "Riya", at: at(-5, 13, 0), text: "Script and storyboard for the 60 second film. Shoot is locked for next week if this is good.", images: ["/demo/orbit-storyboard.svg"], confirm: { title: "Script and storyboard", state: "pending" } },

    // Saffron Kitchen: invited, not joined yet
    { id: "s1", clientId: "saffron", projectId: "saffron-site", from: "agency", author: "Basil", at: at(0, 9, 0), text: "Welcome to your client account, Leela. Your contract is ready to sign whenever you are." },
  ];

  return {
    seq: 150,
    clients: [
      { id: "lumen", company: "Lumen Coffee", contact: "Meera Nair", email: "meera@lumen.example", access: "invite", password: "coffee123", inviteCode: "lumen-welcome", invitedAt: at(-13, 10), joinedAt: at(-13, 12) },
      { id: "aster", company: "Aster Health", contact: "Dev Menon", email: "dev@aster.example", access: "invite", password: "demo1234", inviteCode: "aster-welcome", invitedAt: at(-7, 10), joinedAt: at(-7, 15) },
      { id: "kite", company: "Kite Running Co.", contact: "Sana Iqbal", email: "sana@kite.example", access: "invite", password: "demo1234", inviteCode: "kite-welcome", invitedAt: at(-31, 10), joinedAt: at(-31, 11) },
      { id: "orbit", company: "Orbit Labs", contact: "Kabir Shah", email: "kabir@orbit.example", access: "invite", password: "demo1234", inviteCode: "orbit-welcome", invitedAt: at(-9, 10), joinedAt: at(-9, 13) },
      { id: "saffron", company: "Saffron Kitchen", contact: "Leela Iyer", email: "leela@saffron.example", access: "invite", inviteCode: "saffron-welcome", invitedAt: at(0, 9) },
    ],
    projects: [
      {
        id: "lumen-site",
        clientId: "lumen",
        title: "Website redesign",
        sector: "web",
        total: 120000,
        startDate: d(-12),
        launchDate: d(12),
        lead: "Riya",
        contract: { source: "template", status: "signed", clauses: SECTORS.web.clauses, sentAt: d(-13), signature: typed("Meera Nair", -12) },
        tasks: [
          t("Sitemap", "Riya", -8, "done"),
          t("Homepage design", "Riya", -4, "done"),
          t("Brand colours", "Basil", -2, "done"),
          t("Menu page build", "Arjun", 4, "doing"),
          t("Online order flow", "Riya", 6, "doing"),
          t("Blog page layout", "Riya", 8, "todo"),
          t("SEO setup", "Arjun", 10, "todo"),
        ],
        invoices: [
          { id: "i1", number: "INV-0141", label: "Deposit", amount: 48000, due: d(-12), paidAt: d(-11) },
          { id: "i2", number: "INV-0142", label: "Design milestone", amount: 36000, due: d(2) },
          { id: "i3", number: "INV-0143", label: "On launch", amount: 36000, due: d(12), dueLabel: "On launch" },
        ],
        updates: [
          { id: "u2", at: at(-1, 18, 0), author: "Riya", title: "Week 2: design is done, build has started", text: "The homepage and brand colours are settled, so Arjun has started building the menu page. The online order flow is half way: the cart works, payment comes next. We need your go-ahead on the homepage and menu copy to keep launch on track.", images: ["/demo/lumen-homepage.svg", "/demo/lumen-menu.svg"] },
          { id: "u1", at: at(-6, 17, 0), author: "Riya", title: "Week 1: sitemap and moodboard", text: "We mapped seven pages and pulled a moodboard from your café photos. The warm palette came out of your counter tiles.", images: ["/demo/lumen-palette.svg"] },
        ],
      },
      {
        id: "lumen-photo",
        clientId: "lumen",
        title: "Menu photography",
        sector: "custom",
        total: 42000,
        startDate: d(2),
        launchDate: d(14),
        lead: "Basil",
        fromRequest: "r-photo",
        contract: { source: "ai", status: "sent", clauses: photoClauses, instructions: "Half-day shoot, 24 dishes + 6 interiors, 30 retouched images. 50/50 payment. Portfolio use of 5 images. Rebooking fee for late changes.", sentAt: d(-1) },
        tasks: [t("Shot list", "Basil", 3, "todo", "r-photo"), t("Shoot day", "Basil", 8, "todo", "r-photo"), t("Retouching", "Riya", 14, "todo", "r-photo")],
        invoices: [
          { id: "p1", number: "INV-0148", label: "Deposit, 50%", amount: 21000, due: d(0), fromRequest: "r-photo" },
          { id: "p2", number: "INV-0149", label: "On delivery, 50%", amount: 21000, due: d(14), dueLabel: "On delivery", fromRequest: "r-photo" },
        ],
        updates: [],
      },
      {
        id: "aster-brand",
        clientId: "aster",
        title: "Brand identity",
        sector: "brand",
        total: 85000,
        startDate: d(-6),
        launchDate: d(20),
        lead: "Basil",
        contract: { source: "ai", status: "signed", clauses: SECTORS.brand.clauses, instructions: "Three concepts, two refinement rounds, full rights on final logo.", sentAt: d(-7), signature: typed("Dev Menon", -6) },
        tasks: [t("Research and moodboard", "Basil", -2, "done"), t("Logo concepts", "Riya", 5, "doing"), t("Refinement", "Riya", 12, "todo"), t("Brand guidelines", "Basil", 18, "todo")],
        invoices: [
          { id: "j1", number: "INV-0138", label: "Deposit", amount: 34000, due: d(-6), paidAt: d(-6) },
          { id: "j2", number: "INV-0139", label: "Concept choice", amount: 25500, due: d(8) },
          { id: "j3", number: "INV-0140", label: "Final files", amount: 25500, due: d(20), dueLabel: "On delivery" },
        ],
        updates: [{ id: "v1", at: at(-1, 16, 0), author: "Riya", title: "Logo directions are taking shape", text: "Three directions: a soft cross, a leaf mark and a wordmark. Final concepts arrive Friday.", images: ["/demo/aster-logos.svg"] }],
      },
      {
        id: "kite-camp",
        clientId: "kite",
        title: "Spring campaign",
        sector: "marketing",
        total: 60000,
        startDate: d(-30),
        launchDate: d(3),
        lead: "Arjun",
        contract: { source: "template", status: "signed", clauses: SECTORS.marketing.clauses, sentAt: d(-31), signature: typed("Sana Iqbal", -30) },
        tasks: [t("Audit and strategy", "Arjun", -24, "done"), t("Content calendar", "Arjun", -16, "done"), t("Campaign launch", "Riya", -6, "done"), t("Monthly report", "Arjun", 3, "doing")],
        invoices: [
          { id: "k1", number: "INV-0131", label: "Deposit", amount: 24000, due: d(-30), paidAt: d(-29) },
          { id: "k2", number: "INV-0132", label: "Campaign launch", amount: 18000, due: d(-6), paidAt: d(-5) },
          { id: "k3", number: "INV-0133", label: "Final report", amount: 18000, due: d(3), dueLabel: "On report" },
        ],
        updates: [{ id: "w1", at: at(-5, 12, 0), author: "Arjun", title: "Campaign is live", text: "Ads went live on Monday. Click-through is 2.4%, about twice the running-shoe average.", images: ["/demo/kite-ads.svg"] }],
      },
      {
        id: "kite-landing",
        clientId: "kite",
        title: "Store launch page",
        sector: "web",
        total: 45000,
        startDate: d(-40),
        launchDate: d(-12),
        lead: "Riya",
        contract: { source: "template", status: "signed", clauses: SECTORS.web.clauses, sentAt: d(-41), signature: typed("Sana Iqbal", -40) },
        tasks: [t("Page design", "Riya", -30, "done"), t("Build", "Basil", -18, "done"), t("Launch", "Riya", -12, "done")],
        invoices: [
          { id: "kl1", number: "INV-0127", label: "Deposit", amount: 22500, due: d(-40), paidAt: d(-39) },
          { id: "kl2", number: "INV-0128", label: "On launch", amount: 22500, due: d(-12), paidAt: d(-10) },
        ],
        updates: [],
        completedAt: d(-12),
        handover: {
          supportDays: 30,
          testimonialAskedAt: at(-12, 17, 1),
          items: [
            { id: "h1", label: "Live landing page", link: "https://kite.example/launch", handedAt: d(-12), receivedAt: d(-11) },
            { id: "h2", label: "Design files", link: "https://figma.example/kite-launch", handedAt: d(-12), receivedAt: d(-11) },
            { id: "h3", label: "Admin guide", handedAt: d(-12) },
          ],
        },
      },
      {
        id: "orbit-film",
        clientId: "orbit",
        title: "Product launch film",
        sector: "video",
        total: 150000,
        startDate: d(-8),
        launchDate: d(24),
        lead: "Riya",
        contract: { source: "upload", status: "signed", clauses: [], file: { name: "northfield-production-agreement.pdf", url: "/demo/northfield-production-agreement.pdf", size: 2321 }, sentAt: d(-9), signature: typed("Kabir Shah", -8) },
        tasks: [t("Script and storyboard", "Riya", -1, "doing"), t("Shoot", "Arjun", 8, "todo"), t("Edit", "Arjun", 16, "todo"), t("Final delivery", "Riya", 24, "todo")],
        invoices: [
          { id: "l1", number: "INV-0136", label: "Deposit", amount: 60000, due: d(-8), paidAt: d(-7) },
          { id: "l2", number: "INV-0137", label: "After shoot", amount: 45000, due: d(9) },
          { id: "l3", number: "INV-0144", label: "Final film", amount: 45000, due: d(24), dueLabel: "On delivery" },
        ],
        updates: [],
      },
      {
        id: "saffron-site",
        clientId: "saffron",
        title: "Restaurant website",
        sector: "web",
        total: 95000,
        startDate: d(3),
        launchDate: d(45),
        lead: "Riya",
        contract: { source: "template", status: "sent", clauses: SECTORS.web.clauses, sentAt: d(0) },
        tasks: SECTORS.web.milestones.map((m, i) => t(m, i % 2 ? "Basil" : "Riya", 3 + (i + 1) * 10, "todo")),
        invoices: [
          { id: "s1", number: "INV-0145", label: "Deposit", amount: 38000, due: d(3) },
          { id: "s2", number: "INV-0146", label: "Midway milestone", amount: 28500, due: d(24) },
          { id: "s3", number: "INV-0147", label: "On delivery", amount: 28500, due: d(45), dueLabel: "On delivery" },
        ],
        updates: [],
      },
    ],
    requests: [
      {
        id: "r-photo",
        clientId: "lumen",
        kind: "new",
        title: "Menu photography",
        details: "We need proper photos of the whole menu for the new website and our printed menus. Around 25 dishes, plus a few of the café itself.",
        budget: "Around ₹40,000",
        at: at(-7, 18, 40),
        status: "accepted",
        resultProjectId: "lumen-photo",
        quote: {
          summary: "A half-day shoot at the café covering 24 dishes and 6 interior shots, with colour grading and retouching of 30 final images.",
          items: [
            { label: "Half-day shoot, photographer and food stylist", amount: 24000 },
            { label: "Colour grading and retouching, 30 images", amount: 14000 },
            { label: "Shot list and art direction", amount: 4000 },
          ],
          tasks: ["Shot list", "Shoot day", "Retouching"],
          days: 14,
          sentAt: at(-6, 12, 15),
          respondedAt: at(-5, 9, 2),
          source: "ai",
        },
      },
      {
        id: "r-gift",
        clientId: "lumen",
        projectId: "lumen-site",
        kind: "change",
        title: "Gift card page",
        details: "Can we add a page where people buy digital gift cards? Fixed amounts are fine (₹500, ₹1,000, ₹2,000). It should email the card to the person.",
        at: at(-1, 17, 5),
        status: "quoted",
        quote: {
          summary: "A new gift card page with three fixed amounts, checkout through the existing payment setup, and an emailed card with a unique code.",
          items: [
            { label: "Gift card page design and build", amount: 14000 },
            { label: "Payment and emailed card with unique code", amount: 12000 },
            { label: "Testing and launch", amount: 4000 },
          ],
          tasks: ["Gift card page design", "Gift card checkout", "Gift card email"],
          days: 6,
          sentAt: at(0, 9, 40),
          source: "ai",
        },
      },
      {
        id: "r-anim",
        clientId: "aster",
        projectId: "aster-brand",
        kind: "change",
        title: "Animated logo for Instagram",
        details: "Once the logo is final, could we get a short animated version for Instagram stories and our clinic screens?",
        at: at(0, 8, 50),
        status: "open",
      },
      {
        id: "r-summer",
        clientId: "kite",
        kind: "new",
        title: "Summer drop campaign",
        details: "We launch a trail shoe in June. We would like the same team to run Instagram and YouTube ads for six weeks, with a creator collaboration if possible.",
        budget: "₹70,000 to ₹90,000",
        at: at(0, 11, 15),
        status: "open",
      },
    ],
    messages,
  };
}
