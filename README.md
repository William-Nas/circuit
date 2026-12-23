# CIRCUIT

**Cleaner Routes. Smarter Collections.**

CIRCUIT is a responsive operations workspace for waste collection teams. It brings customer records, monthly billing, payment tracking, route status, WhatsApp message workflows and reporting into one branded dashboard.

## Run locally

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Changes are saved in a Supabase PostgreSQL database when Supabase is configured. Without Supabase settings the app starts in demo mode and saves changes in the current browser using `localStorage`; the footer shows which mode is active.

## Connect Supabase

1. Create a project in the [Supabase dashboard](https://supabase.com/dashboard).
2. Open **SQL Editor**, paste the contents of [`supabase/schema.sql`](supabase/schema.sql) and run it. This creates the tables, the payment function and the sample records.
3. Open **Project Settings → API** and copy the **Project URL** and the **service role key** (or secret key).
4. Create a file named `.env.local` in the project root (see `.env.example`):

```bash
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-or-secret-key
```

5. Restart `npm run dev`. The footer shows **Database connected**.

The browser never talks to the database directly. All reads and writes go through the server route `src/app/api/circuit/route.ts`, which uses the secret key. Row Level Security is enabled with no public policies, so public keys cannot read or change the data.

## Deploy on Vercel

1. Push the repository to GitHub.
2. In [Vercel](https://vercel.com/new), import the repository. Vercel detects Next.js automatically.
3. Add the environment variables `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to Production, Preview and Development.
4. Deploy.

## Included workflows

- Search and filter customers, add and edit their details, and activate or deactivate accounts.
- Create invoices and record full or partial payments; invoice balances and payment statuses update automatically.
- Select WhatsApp templates, choose recipients, preview messages, and add sends or scheduled messages to the delivery log.
- Review collection routes, export billing reports as CSV, and update company preferences and team roles.
- Responsive layouts for desktop, tablet and mobile.

## Current scope

Data (customers, invoices, payments, message log) is stored in Supabase. The sample team controls in the UI are not authentication or authorization yet. A production deployment must enforce staff sign-in and role permissions and integrate a WhatsApp Business provider before handling real customer data or sending messages.
