import { ButtonLink, Logo } from "@/components/ui";

const STEPS = [
  ["Contract", "Generated from the project and signed online."],
  ["Welcome", "How you will work together, in one page."],
  ["Tracker and approvals", "Clients see progress and approve work, with a timer on every wait."],
  ["Invoices", "Split by milestone and paid from the portal."],
  ["Thank you", "Sent when the last milestone is done, with review and referral asks."],
];

export default function Home() {
  return (
    <main className="mx-auto flex min-h-full max-w-5xl flex-col gap-14 px-5 py-8 sm:px-8">
      <header className="flex items-center justify-between">
        <Logo />
        <a href="https://github.com/Basill07/afteryes" className="text-sm text-mute hover:text-ink">GitHub</a>
      </header>
      <section className="flex flex-col gap-6 pt-6">
        <h1 className="max-w-3xl text-[clamp(38px,6vw,64px)] font-bold leading-[1.02]">Everything your client needs after they say yes.</h1>
        <p className="max-w-xl text-lg text-mute">Fill in a project once. AfterYes creates the contract, welcome page, tracker, approvals, invoices and thank-you, for web, design, marketing and video work.</p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/studio" variant="primary">Try as the agency</ButtonLink>
          <ButtonLink href="/portal/lumen" variant="default">Try as the client</ButtonLink>
        </div>
        <p className="text-sm text-mute">No sign-up. The demo runs on sample data in your browser.</p>
      </section>
      <ol className="grid gap-3 sm:grid-cols-5">
        {STEPS.map(([t, d], i) => (
          <li key={t} className="rounded-2xl border border-line bg-card p-4">
            <span className="grid size-7 place-items-center rounded-full bg-accs text-xs font-semibold text-acc">{i + 1}</span>
            <h2 className="mt-3 text-[15px] font-semibold">{t}</h2>
            <p className="mt-1 text-sm text-mute">{d}</p>
          </li>
        ))}
      </ol>
    </main>
  );
}
