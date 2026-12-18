# CIRCUIT

**Cleaner Routes. Smarter Collections.**

CIRCUIT is a responsive operations workspace for waste collection teams. It brings customer records, monthly billing, payment tracking, route status, WhatsApp message workflows and reporting into one branded dashboard.

## Run locally

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The app starts with realistic sample data. Customer, invoice, payment and message changes are saved in the current browser using `localStorage`; use **Reset site data** in your browser settings to restore the initial sample data.

## Included workflows

- Search and filter customers, add and edit their details, and activate or deactivate accounts.
- Create invoices and record full or partial payments; invoice balances and payment statuses update automatically.
- Select WhatsApp templates, choose recipients, preview messages, and add sends or scheduled messages to the delivery log.
- Review collection routes, export billing reports as CSV, and update company preferences and team roles.
- Responsive layouts for desktop, tablet and mobile.

## Demo-mode scope

This repository currently provides a client-side demonstration application. Browser storage is not a shared database, and the sample team controls are not authentication or authorization. A production deployment must connect a PostgreSQL-backed service, enforce server-side staff sessions and role permissions, and integrate a WhatsApp Business provider before handling real customer data or sending messages.
