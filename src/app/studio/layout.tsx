import { Suspense } from "react";
import { Shell } from "@/components/shell";
import { STUDIO } from "@/lib/seed";

const NAV = [
  { href: "/studio", label: "Dashboard" },
  { href: "/studio/new", label: "New project" },
  { href: "/studio/packs", label: "Sector packs" },
];

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense>
    <Shell mode="agency" nav={NAV} who={{ initial: STUDIO.owner[0], name: STUDIO.owner, sub: STUDIO.name }}>
      {children}
    </Shell>
    </Suspense>
  );
}
