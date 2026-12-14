import Link from "next/link";
import { ButtonLink, Label, Logo } from "@/components/ui";

const STEPS = [
  ["Invite", "The client gets their own account. One login for every project you do for them."],
  ["Contract", "Upload your PDF or draft one with AI. Signed in the browser, with a certificate."],
  ["Progress", "Reports with images and a live tracker, so nobody has to ask for an update."],
  ["Chat", "One thread per client. Confirmation cards turn every approval into a timestamped yes."],
  ["Requests", "Clients ask for changes or new work. Accepted quotes become tasks and invoices."],
];

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-6xl flex-col gap-16 px-5 py-7 sm:px-10">
      <header className="flex items-center justify-between">
        <Logo />
        <nav className="flex items-center gap-5 text-[13px]"><a href="https://github.com/Basill07/afteryes" className="text-mute hover:text-ink">GitHub</a><Link href="/login" className="text-ink hover:underline">Client sign in</Link></nav>
      </header>
      <section className="flex flex-col gap-7 pt-[6vh]">
        <Label as="p">Client management, after the contract</Label>
        <h1 className="max-w-4xl font-display text-[clamp(44px,8vw,96px)] leading-[0.92] font-extrabold tracking-[-0.035em] uppercase">What clients get after they say yes</h1>
        <p className="max-w-xl text-[17px] text-mute">When a client says yes, give them an account. Contracts they e-sign, invoices, progress reports, one chat for everything, and a way to ask for more work. For web, design, marketing and video studios.</p>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href="/studio" variant="primary" className="min-h-11 px-6 text-[14px]">Open the studio</ButtonLink>
          <ButtonLink href="/portal/lumen" className="min-h-11 px-6 text-[14px]">See a client account</ButtonLink>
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
