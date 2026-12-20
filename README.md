<p><img src="public/brand/logo-light.svg" alt="AfterYes" height="48"></p>

**The client account that starts after the yes.**

When a client says yes, a studio invites them to their own AfterYes account. One account holds every project the studio does for them: contracts they e-sign, invoices, progress reports with images, one chat for everything, and a way to ask for changes or new work and get a priced quote back.

> Portfolio project. The demo runs on sample data in your browser.

## Screenshots

| Studio dashboard | Client home |
| --- | --- |
| ![Studio dashboard](docs/screenshots/01-agency-dashboard.png) | ![Client home](docs/screenshots/02-client-home.png) |
| **Chat with confirmation cards** | **Contract drafted with AI** |
| ![Chat](docs/screenshots/03-client-chat-confirmations.png) | ![Contract builder](docs/screenshots/05-studio-contract-ai.png) |
| **Signed contract** | **Quote scoped with AI** |
| ![Signed contract](docs/screenshots/07-signed-contract.png) | ![Quote builder](docs/screenshots/08-studio-quote-builder.png) |
| **Steps with estimated dates** | **What the client sees** |
| ![New project steps](docs/screenshots/15-studio-new-project-steps.png) | ![Client steps and dates](docs/screenshots/16-client-steps-and-dates.png) |

## The workflow

**Studio side**

1. **Add the client** in one of two ways: email them an invite link so they set up their own profile, or create the account with their email and a random temporary password they change on first sign-in. One client account, many projects.
2. **Plan the steps.** Pick the project's steps (suggested per type of work), who does each, and an estimated completion date. The client sees the same steps and dates.
3. **Prepare the contract.** Upload your own PDF, start from a sector template, or write a few lines and let Claude draft the clauses. Edit, then send.
4. **Post progress reports** with images. Claude can draft the text from the tracker.
5. **Chat with the client.** One chat per client; every message can be tagged with a project. Switch on *Ask for confirmation* to send a card the client approves or pushes back on, with a timestamp.
6. **Quote requests.** Claude turns a vague client request into a scope, priced line items, tasks and a timeline. You adjust and send.

**Client side**

- **E-sign contracts** with a drawn or typed signature. The signed PDF ends with a signature certificate: signer, method, time and a SHA-256 fingerprint of the exact contract signed. Works for uploaded PDFs too.
- **Pay invoices**, follow the tracker and the progress feed.
- **Request a change** on a project or **a quote for new work**, then accept or decline the quote in one click.

**Request → Quote → Accept → Tasks + invoice.** An accepted change adds its tasks to the tracker and one invoice to the project. An accepted new-project quote creates a new project with tasks, a 50/50 invoice plan and a draft contract.

## Tech

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Claude API (structured outputs) · pdf-lib · Vercel

- `src/lib/store.tsx`: the demo data store (browser storage) and every workflow action
- `src/app/api/ai/*`: weekly summaries, contract drafts, chat reply suggestions and quote scoping with Claude, each with a template fallback
- `src/lib/ai.ts`, `src/lib/secrets.ts`: picks the API key per request (the agency's own key, else the server's demo key) and encrypts stored keys with AES-256-GCM
- `src/lib/pdf.ts`: contract PDF and signature certificate

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

### AI assistant

Each agency can connect its own Anthropic API key under **Studio → Settings → Connect AI assistant**. The key is checked with Anthropic, encrypted with AES-256-GCM and stored in an httpOnly cookie scoped to `/api`, so browser scripts can't read it and no route ever returns it (the settings page only sees the last four characters). Clients never see AI settings.

Environment variables (`.env.local`, or the Vercel project settings):

| Variable | What it does |
|---|---|
| `AFTERYES_SECRET` | Long random string used to encrypt stored keys. Required in production; generate one with `openssl rand -base64 32`. |
| `ANTHROPIC_API_KEY` | Optional demo key. Used when the agency has not connected its own, so visitors can try the AI features without a key. |

With neither key, every AI button falls back to a template so the demo always works.
