import { Suspense } from "react";

export const metadata = { title: "Welcome" };

export default function InviteLayout({ children }: { children: React.ReactNode }) {
  return <Suspense>{children}</Suspense>;
}
