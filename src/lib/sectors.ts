import type { SectorId, SectorPack } from "./types";

const common = [
  { title: "Approvals", body: "Work moves forward once the client approves each item in the portal. Approvals not answered within 3 working days may move the timeline." },
  { title: "Ownership", body: "All final files belong to the client once every invoice is paid." },
];

export const SECTORS: Record<SectorId, SectorPack> = {
  web: {
    id: "web",
    name: "Web and app development",
    blurb: "Websites, web apps and online stores",
    milestones: ["Discovery and sitemap", "Design", "Build and integrations", "Testing and launch"],
    approvals: ["Sitemap", "Homepage design", "Inner page designs", "Staging site sign-off"],
    deliverables: ["Live website", "Design files", "Admin guide"],
    clauses: [
      { title: "Scope", body: "Design and build of the agreed pages, responsive on phone, tablet and desktop, with two rounds of changes per design." },
      { title: "Hosting and domains", body: "The client owns the domain and hosting accounts. We set them up on the client's behalf." },
      { title: "Support", body: "30 days of bug fixes after launch." },
      ...common,
    ],
  },
  brand: {
    id: "brand",
    name: "Branding and design",
    blurb: "Logos, identities and brand kits",
    milestones: ["Research and moodboard", "Logo concepts", "Refinement", "Brand guidelines"],
    approvals: ["Moodboard", "Concept choice", "Colour palette", "Final logo"],
    deliverables: ["Logo files (SVG, PNG, PDF)", "Brand guidelines", "Social media kit"],
    clauses: [
      { title: "Scope", body: "Three logo concepts, one chosen direction refined over two rounds, and a brand guideline document." },
      { title: "Usage rights", body: "Full rights to the chosen logo pass to the client. Unused concepts stay with the studio." },
      ...common,
    ],
  },
  marketing: {
    id: "marketing",
    name: "Digital marketing",
    blurb: "Campaigns, social media and SEO",
    milestones: ["Audit and strategy", "Content calendar", "Campaign launch", "Monthly report"],
    approvals: ["Strategy", "Ad creatives", "Content calendar", "First report"],
    deliverables: ["Strategy deck", "Campaign assets", "Performance report"],
    clauses: [
      { title: "Scope", body: "Strategy, monthly content calendar, campaign setup and a monthly performance report." },
      { title: "Ad spend", body: "Ad budgets are paid by the client directly to the platforms and are not part of this fee." },
      { title: "Results", body: "We commit to the work and reporting, not to a guaranteed number of leads or sales." },
      ...common,
    ],
  },
  video: {
    id: "video",
    name: "Video and content",
    blurb: "Ads, reels and brand films",
    milestones: ["Script and storyboard", "Shoot", "Edit", "Final delivery"],
    approvals: ["Script", "Storyboard", "Rough cut", "Final cut"],
    deliverables: ["Final film (4K)", "Social cut-downs", "Raw footage link"],
    clauses: [
      { title: "Scope", body: "One shoot day, one main film and three short social versions, with two rounds of edit changes." },
      { title: "Music and talent", body: "Licensed music and on-screen talent fees are listed separately if needed." },
      ...common,
    ],
  },
  custom: {
    id: "custom",
    name: "Custom",
    blurb: "Start blank and shape it yourself",
    milestones: ["Kick-off", "First delivery", "Revisions", "Handover"],
    approvals: ["Brief", "First delivery", "Final delivery"],
    deliverables: ["Final files"],
    clauses: [{ title: "Scope", body: "As agreed in the project brief." }, ...common],
  },
};

export const SECTOR_LIST = Object.values(SECTORS);
