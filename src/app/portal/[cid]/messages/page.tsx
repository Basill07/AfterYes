"use client";

import { Chat } from "@/components/chat/chat";
import { PageHead } from "@/components/ui";
import { STUDIO } from "@/lib/seed";
import { ClientGate, useClient } from "../portal-shell";

function Messages() {
  const c = useClient();
  return (
    <>
      <PageHead icon={false} title="Messages" sub={`One conversation with ${STUDIO.name} for all your projects. Confirmations, quotes and updates land here too.`} />
      <Chat clientId={c.id} side="client" me={c.contact} className="h-[min(74dvh,820px)]" />
    </>
  );
}

export default function Page() {
  return (
    <ClientGate>
      <Messages />
    </ClientGate>
  );
}
