import { Suspense } from "react";
import { Skeleton } from "@/components/ui";
import { ProjectView } from "./project-view";

export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <ProjectView />
    </Suspense>
  );
}
