import { Suspense } from "react";
import { StudioShell } from "./studio-shell";

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense>
      <StudioShell>{children}</StudioShell>
    </Suspense>
  );
}
