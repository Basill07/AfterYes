import { ButtonLink, Label, Logo } from "@/components/ui";

const STEPS = [
  ["Contract", "Generated from the project and signed online."],
  ["Welcome", "How you will work together, in one document."],
  ["Portal", "Tracker, approvals and files, with a timer on every wait."],
  ["Invoices", "Split by milestone and paid from the portal."],
  ["Thank you", "Sent when the last milestone is done, with review and referral asks."],
];

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-6xl flex-col gap-16 px-5 py-7 sm:px-10">
      <header className="flex items-center justify-between">
        <Logo />
        <a href="https://github.com/Basill07/afteryes" className="text-[13px] text-mute hover:text-ink">GitHub</a>
      </header>
      <section className="flex flex-col gap-7 pt-[6vh]">
        <Label as="p">Client management, after the contract</Label>
        <h1 className="max-w-4xl font-display text-[clamp(44px,8vw,96px)] leading-[0.92] font-extrabold tracking-[-0.035em] uppercase">What clients get after they say yes</h1>
        <p className="max-w-xl text-[17px] text-mute">Fill in a project once. AfterYes creates the contract, welcome document, client portal, invoices and thank-you, for web, design, marketing and video work.</p>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href="/studio" variant="primary" className="min-h-11 px-6 text-[14px]">Open the studio</ButtonLink>
          <ButtonLink href="/portal/lumen" className="min-h-11 px-6 text-[14px]">See a client portal</ButtonLink>
        </div>
        <p className="text-[12px] text-faint">No sign-up. The demo runs on sample data in your browser.</p>
      </section>
      <ol className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-5">
        {STEPS.map(([t, d], i) => (
          <li key={t} className="flex flex-col gap-2 bg-bg p-5">
            <span className="text-[12px] text-faint tabular-nums">{String(i + 1).padStart(2, "0")}</span>
            <h2 className="text-[15px] font-semibold">{t}</h2>
            <p className="text-[13px] text-mute">{d}</p>
          </li>
        ))}
      </ol>
    </main>
  );
}
