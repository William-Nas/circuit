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

## Connect WhatsApp Business (Meta)

1. Create an app at [Meta for Developers](https://developers.facebook.com/apps/) with the **WhatsApp** product.
2. Open **WhatsApp → API Setup**. Copy the **Phone number ID**, the **WhatsApp Business Account ID** and a **permanent access token** (create a System User token in Business Settings with the `whatsapp_business_messaging` permission).
3. Add these values to `.env.local` (see `.env.example`):

```bash
NEXT_PUBLIC_WHATSAPP_BUSINESS_NUMBER=+234 800 555 0100
WHATSAPP_PHONE_NUMBER_ID=your-whatsapp-phone-number-id
WHATSAPP_ACCESS_TOKEN=your-whatsapp-access-token
WHATSAPP_API_VERSION=v27.0
```

4. Restart `npm run dev` and open **WhatsApp**. The business number card shows **Connected**.

**Send now** sends each recipient a real WhatsApp text message through the Meta Cloud API. Meta only delivers free-form text inside the 24-hour customer service window. To start a new conversation, create and get approval for a message template in **WhatsApp Manager → Message templates**, then send that template.

## Accounts and sign in

When Supabase is configured, the app asks for an account before it opens the dashboard. Users sign up or log in with an email and a password on the login page. Accounts are stored in Supabase Auth (`auth.users`). The server route `src/app/api/auth/route.ts` creates accounts and checks passwords with the secret key, then sets a signed `HttpOnly` cookie for 30 days. The data route `/api/circuit` refuses requests without a valid session.

The login cookie is signed with `AUTH_SECRET` when it is set. If `AUTH_SECRET` is not set, the server uses `SUPABASE_SERVICE_ROLE_KEY` to sign the cookie. Add `AUTH_SECRET` to Vercel for a separate signing key.

Without Supabase settings the app skips sign in and runs in demo mode.

## Deploy on Vercel

1. Push the repository to GitHub.
2. In [Vercel](https://vercel.com/new), import the repository. Vercel detects Next.js automatically.
3. Add the environment variables `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_WHATSAPP_BUSINESS_NUMBER`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN` and `WHATSAPP_API_VERSION` to Production, Preview and Development.
4. Deploy.

## Included workflows

- Search and filter customers, add and edit their details, and activate or deactivate accounts.
- Create invoices and record full or partial payments; invoice balances and payment statuses update automatically.
- Select WhatsApp templates, choose recipients, preview messages, send real WhatsApp messages through the Meta Cloud API, and add sends or scheduled messages to the delivery log.
- Review collection routes, export billing reports as CSV, and update company preferences and team roles.
- Responsive layouts for desktop, tablet and mobile.

## Current scope

Data (customers, invoices, payments, message log) is stored in Supabase. The login page handles staff sign-up and sign-in. Team roles in the Users page are display controls only and do not change permissions yet.
