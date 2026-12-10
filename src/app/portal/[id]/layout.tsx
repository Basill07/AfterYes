import { Suspense } from "react";
import { PortalShell } from "./portal-shell";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense>
      <PortalShell>{children}</PortalShell>
    </Suspense>
  );
}
