import { AiSettings } from "./ai-settings";
import { PageHead } from "@/components/ui";

export const metadata = { title: "Settings" };

export default function Settings() {
  return (
    <>
      <PageHead title="Settings" sub="How AfterYes works for your studio." />
      <AiSettings />
    </>
  );
}
