"use client";

import { FormEvent, ReactNode, useEffect, useMemo, useRef, useState } from "react";
import {
  areas,
  billStatus,
  Bill,
  Customer,
  Delivery,
  initialBills,
  initialCustomers,
  initialDeliveries,
  initialPayments,
  money,
  Payment,
} from "./data";

type PageKey = "Dashboard" | "Live Map" | "Customers" | "Billing" | "Payments" | "WhatsApp" | "Areas" | "Reports" | "Settings" | "Users";
type AuthUser = { id: string; email: string; name: string; role: "staff" | "client" };
type IconName = "grid" | "users" | "receipt" | "wallet" | "message" | "chart" | "settings" | "map" | "bell" | "search" | "plus" | "arrow" | "calendar" | "download" | "more" | "clock" | "check" | "leaf" | "truck" | "close" | "edit" | "eye" | "send" | "chevron" | "filter" | "menu" | "logout" | "sun" | "moon" | "pin" | "copy" | "print";

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    receipt: <><path d="M4 3h16v18l-3-2-3 2-3-2-3 2-4-2z" /><path d="M8 8h8M8 12h8M8 16h4" /></>,
    wallet: <><rect x="3" y="5" width="18" height="15" rx="2" /><path d="M3 9h18M16 14h.01" /><path d="M6 5V3h12v2" /></>,
    message: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 4a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" /></>,
    chart: <><path d="M3 3v18h18" /><path d="m19 9-5 5-4-4-6 6" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4L5.3 15a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1L9 7.4h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 2z" /></>,
    map: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z" /><path d="M9 3v15M15 6v15" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 11h18" /></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5M12 15V3" /></>,
    more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    check: <><path d="m5 12 4 4L19 6" /></>,
    leaf: <><path d="M20 4c-9 0-15 4-15 11a5 5 0 0 0 5 5c7 0 11-7 10-16Z" /><path d="M5 19c3-4 6-6 11-9" /></>,
    truck: <><path d="M3 7h11v11H3zM14 11h4l3 3v4h-7z" /><circle cx="7.5" cy="18.5" r="1.5" /><circle cx="17.5" cy="18.5" r="1.5" /><path d="M17 11v3h4" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    edit: <><path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16z" /></>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></>,
    send: <><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>,
    chevron: <><path d="m9 18 6-6-6-6" /></>,
    filter: <><path d="M4 7h16M7 12h10M10 17h4" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
    moon: <><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" /></>,
    pin: <><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" /></>,
    copy: <><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>,
    print: <><path d="M6 9V2h12v7" /><rect x="6" y="14" width="12" height="8" rx="1" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /></>,
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

const navigation: { name: PageKey; icon: IconName }[] = [
  { name: "Dashboard", icon: "grid" },
  { name: "Live Map", icon: "pin" },
  { name: "Customers", icon: "users" },
  { name: "Billing", icon: "receipt" },
  { name: "Payments", icon: "wallet" },
  { name: "WhatsApp", icon: "message" },
  { name: "Areas", icon: "map" },
  { name: "Reports", icon: "chart" },
];
const bottomNavigation: { name: PageKey; icon: IconName }[] = [
  { name: "Settings", icon: "settings" },
  { name: "Users", icon: "users" },
];
declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: { client_id: string; callback: (response: { credential?: string }) => void }) => void;
          renderButton: (parent: HTMLElement, options: { theme?: string; size?: string; text?: string; shape?: string; width?: number }) => void;
          prompt: () => void;
        };
      };
    };
  }
}

const businessWhatsAppNumber = (process.env.NEXT_PUBLIC_WHATSAPP_BUSINESS_NUMBER || "+234 800 555 0100").trim();
const businessWhatsApp = { display: businessWhatsAppNumber, link: `https://wa.me/${businessWhatsAppNumber.replace(/\D/g, "")}` };
const templates = [
  { title: "Bills are ready", text: "Hi {name}, your {month} collection bill is ready. View your account or contact our team if you have any questions." },
  { title: "Bill is due in 5 days", text: "A friendly reminder that your collection bill is due in 5 days. Thank you for keeping our city clean!" },
  { title: "Collection is coming", text: "Your collection is scheduled for {day}. Please have your waste ready by 7:00 AM. See you soon!" },
  { title: "Collection is missed", text: "We’re sorry we missed you today. Our team will be back shortly to complete your collection." },
];

function Badge({ children, tone = "green" }: { children: ReactNode; tone?: string }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

function Button({ children, onClick, kind = "primary", icon, type = "button" }: { children: ReactNode; onClick?: () => void; kind?: "primary" | "secondary" | "text"; icon?: IconName; type?: "button" | "submit" }) {
  return <button type={type} className={`button button-${kind}`} onClick={onClick}>{icon && <Icon name={icon} size={16} />}{children}</button>;
}

function Modal({ title, children, onClose, wide = false }: { title: string; children: ReactNode; onClose: () => void; wide?: boolean }) {
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className={`modal ${wide ? "modal-wide" : ""}`} role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <header className="modal-head"><div><p className="eyebrow">CIRCUIT WORKSPACE</p><h2 id="modal-title">{title}</h2></div><button className="icon-button" aria-label="Close dialog" onClick={onClose}><Icon name="close" /></button></header>
      {children}
    </section>
  </div>;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="field"><span>{label}</span>{children}</label>;
}

function Logo({ small = false }: { small?: boolean }) {
  return <div className={`brand ${small ? "brand-small" : ""}`}>
    <div className="brand-mark"><Icon name="leaf" size={small ? 20 : 24} /><span className="brand-dot" /></div>
    <div><strong>CIRCUIT</strong>{!small && <span>Cleaner Routes. Smarter Collections.</span>}</div>
  </div>;
}

function GarbageTruck() {
  return <svg className="truck-svg" viewBox="0 0 270 132" aria-hidden="true">
    <defs>
      <linearGradient id="truckGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#fbe3a0" /><stop offset="48%" stopColor="#d9a740" /><stop offset="100%" stopColor="#8d6414" /></linearGradient>
      <linearGradient id="truckCab" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#2e271b" /><stop offset="100%" stopColor="#0b0906" /></linearGradient>
    </defs>
    <g className="truck-speed" stroke="#eec66a" strokeWidth="2.4" strokeLinecap="round">
      <line x1="4" y1="48" x2="42" y2="48" /><line x1="-4" y1="64" x2="28" y2="64" /><line x1="12" y1="80" x2="36" y2="80" />
    </g>
    <g className="truck-puffs" fill="#d9c9a5">
      <circle cx="196" cy="72" r="6" /><circle cx="210" cy="60" r="8" /><circle cx="226" cy="46" r="10" />
    </g>
    <rect x="48" y="32" width="152" height="60" rx="9" fill="url(#truckGold)" />
    <rect x="48" y="32" width="152" height="10" rx="5" fill="#ffffff33" />
    <g stroke="#7a560f" strokeOpacity=".32" strokeWidth="2">
      <line x1="76" y1="40" x2="76" y2="86" /><line x1="134" y1="40" x2="134" y2="86" /><line x1="162" y1="40" x2="162" y2="86" />
    </g>
    <circle cx="105" cy="63" r="16" fill="#14110b" stroke="#f6d27c" strokeWidth="1.6" />
    <path d="M112 53c-9 0-14 4.5-14 11a5 5 0 0 0 5 5c6.5 0 10.5-6.5 9-16Z" fill="#f6d27c" />
    <path d="M200 42h26l24 28v22a4 4 0 0 1-4 4h-46Z" fill="url(#truckCab)" stroke="#eec66a" strokeOpacity=".55" strokeWidth="1.6" />
    <path d="M208 49h14l15 17h-29Z" fill="#9fd4ff" opacity=".88" />
    <rect x="238" y="78" width="9" height="8" rx="2" fill="#f6d27c" />
    <rect x="38" y="91" width="208" height="9" rx="4.5" fill="#0a0806" />
    {[82, 208].map((cx) => <g key={cx} className="truck-wheel" style={{ transformOrigin: `${cx}px 101px` }}>
      <circle cx={cx} cy="101" r="17" fill="#0a0806" stroke="#eec66a" strokeWidth="4" />
      <circle cx={cx} cy="101" r="5" fill="#f6d27c" />
      <g stroke="#eec66a" strokeWidth="2" strokeLinecap="round"><line x1={cx} y1="87" x2={cx} y2="95" /><line x1={cx} y1="107" x2={cx} y2="115" /><line x1={cx - 14} y1="101" x2={cx - 6} y2="101" /><line x1={cx + 6} y1="101" x2={cx + 14} y2="101" /></g>
    </g>)}
  </svg>;
}

function Splash({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 2750);
    return () => window.clearTimeout(timer);
  }, [onDone]);
  return <div className="splash">
    <div className="splash-glow" />
    <div className="splash-sparkles"><i /><i /><i /><i /><i /><i /></div>
    <div className="splash-top">
      <div className="splash-logo"><div className="brand-mark"><Icon name="leaf" size={30} /></div><strong>CIRCUIT</strong></div>
      <p className="splash-tagline">Cleaner Routes. Smarter Collections.</p>
    </div>
    <div className="splash-road"><div className="splash-truck"><GarbageTruck /></div></div>
    <svg className="city-silhouette" viewBox="0 0 1440 190" preserveAspectRatio="none" aria-hidden="true"><path d="M0 113h65V69h24v44h27V45h42v68h28V83h42v30h28V31h30v82h20V61h48v52h36V50h23v63h44V81h53v32h32V19h35v94h25V57h49v56h30V35h28v78h42V73h43v40h35V42h29v71h53V63h34v50h40V26h33v87h33V72h45v41h27V48h39v65h28V87h55v26h44v77H0z" /><path d="M0 151h143v-37h54v37h94v-46h43v46h96v-29h57v29h79v-41h46v41h95v-26h55v26h93v-47h42v47h100v-34h47v34h92v-49h40v49h101v-24h58v24h105v39H0z" /></svg>
    <div className="splash-loading"><div className="loading-track"><span /></div><small>Preparing your routes...</small></div>
  </div>;
}

function AuthScreen({ onAuthenticated, theme, onToggleTheme }: { onAuthenticated: (user: AuthUser) => void; theme: "light" | "dark"; onToggleTheme: () => void }) {
  const [portal, setPortal] = useState<"client" | "staff">("client");
  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);
  const googleButtonRef = useRef<HTMLDivElement | null>(null);
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

  useEffect(() => {
    if (!googleClientId) return;
    if (window.google?.accounts?.id) { setGoogleReady(true); return; }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => setGoogleReady(true);
    document.head.appendChild(script);
    return () => { /* keep script */ };
  }, [googleClientId]);

  useEffect(() => {
    if (!googleReady || !googleClientId || !googleButtonRef.current) return;
    try {
      window.google!.accounts.id.initialize({
        client_id: googleClientId,
        callback: (response: { credential?: string }) => {
          if (response.credential) handleGoogleCredential(response.credential);
        },
      });
      googleButtonRef.current.innerHTML = "";
      window.google!.accounts.id.renderButton(googleButtonRef.current, {
        theme: "outline",
        size: "large",
        text: "signin_with",
        shape: "rectangular",
        width: 320,
      });
    } catch (err) {
      console.error("Google sign-in init failed", err);
    }
  }, [googleReady, portal]);

  async function handleGoogleCredential(credential: string) {
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "google", portal, credential }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok || !body.user) {
        setError(body.error || "Could not sign in with Google. Try again.");
        return;
      }
      onAuthenticated(body.user as AuthUser);
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  function switchPortal(next: "client" | "staff") {
    setPortal(next);
    if (next === "staff") setMode("signIn");
    setError("");
  }

  function switchMode(next: "signIn" | "signUp") {
    setMode(next);
    setError("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: mode, portal, name, email, password, phone }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok || !body.user) {
        setError(body.error || "Could not complete the request. Try again.");
        return;
      }
      onAuthenticated(body.user as AuthUser);
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="auth-page">
    <button type="button" className="icon-button auth-theme-toggle" aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} onClick={onToggleTheme}><Icon name={theme === "dark" ? "sun" : "moon"} size={18} /></button>
    <div className="auth-orb auth-orb-one" /><div className="auth-orb auth-orb-two" />
    <div className="auth-frame">
      <section className="auth-brand-panel">
        <span className="watermark-layer" aria-hidden="true" />
        <Logo />
        <span className="auth-tag"><Icon name="leaf" size={13} /> WASTE COLLECTION OPERATIONS</span>
        <h1>Cleaner Routes.<br />Smarter Collections.</h1>
        <p>One workspace for customer records, monthly billing, payments, route updates and WhatsApp messages.</p>
        <ul className="auth-points">
          <li><span><Icon name="check" size={14} /></span>Track customers and collection areas</li>
          <li><span><Icon name="receipt" size={14} /></span>Create bills and record payments</li>
          <li><span><Icon name="message" size={14} /></span>Send WhatsApp updates to customers</li>
        </ul>
      </section>
      <section className="auth-card">
        <div className="auth-tabs" role="tablist" aria-label="Account side">
          <button type="button" role="tab" aria-selected={portal === "client"} className={`auth-tab ${portal === "client" ? "auth-tab-active" : ""}`} onClick={() => switchPortal("client")}>Client</button>
          <button type="button" role="tab" aria-selected={portal === "staff"} className={`auth-tab ${portal === "staff" ? "auth-tab-active" : ""}`} onClick={() => switchPortal("staff")}>Staff</button>
        </div>
        {portal === "client" ? <div className="auth-tabs" role="tablist" aria-label="Account access">
          <button type="button" role="tab" aria-selected={mode === "signIn"} className={`auth-tab ${mode === "signIn" ? "auth-tab-active" : ""}`} onClick={() => switchMode("signIn")}>Log in</button>
          <button type="button" role="tab" aria-selected={mode === "signUp"} className={`auth-tab ${mode === "signUp" ? "auth-tab-active" : ""}`} onClick={() => switchMode("signUp")}>Create account</button>
        </div> : <div className="auth-tabs auth-tabs-single"><span className="auth-tab auth-tab-active">Staff log in</span></div>}
        <div className="auth-card-head">
          <p className="eyebrow">{portal === "client" ? "CLIENT PORTAL" : "STAFF WORKSPACE"}</p>
          <h2>{portal === "client" ? (mode === "signIn" ? "Client log in" : "Create client account") : "Staff log in"}</h2>
          <p>{portal === "client" ? (mode === "signIn" ? "Log in to see your own bills, payments and collection details." : "Use the email and WhatsApp number on your collection account.") : "Log in to open the operations dashboard."}</p>
        </div>
        <form className="auth-form" onSubmit={submit}>
          {portal === "client" && mode === "signUp" && <label className="auth-field"><span>Full name</span><input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" placeholder="e.g. Amara Okafor" required minLength={2} /></label>}
          <label className="auth-field"><span>Email address</span><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder={portal === "client" ? "Email on your account" : "name@circuit.ng"} required /></label>
          {portal === "client" && mode === "signUp" && <label className="auth-field"><span>WhatsApp number</span><input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" placeholder="+234 803 555 0184" required minLength={7} /></label>}
          <label className="auth-field"><span>Password</span><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === "signIn" ? "current-password" : "new-password"} placeholder="At least 6 characters" required minLength={6} /></label>
          {error && <p className="auth-error" role="alert"><Icon name="bell" size={15} />{error}</p>}
          <button type="submit" className="auth-submit" disabled={busy}>{busy ? "Please wait..." : portal === "staff" ? "Log in to staff workspace" : mode === "signIn" ? "Log in" : "Create client account"}<Icon name="arrow" size={16} /></button>
        </form>
        {googleClientId && <div className="auth-google">
          <div className="auth-divider"><span>or</span></div>
          <div ref={googleButtonRef} className="google-button-host" />
          {!googleReady && <p className="auth-hint">Loading Google sign-in...</p>}
        </div>}
        {portal === "client" ? <p className="auth-switch">{mode === "signIn" ? "New client?" : "Already have an account?"} <button type="button" onClick={() => switchMode(mode === "signIn" ? "signUp" : "signIn")}>{mode === "signIn" ? "Create an account" : "Log in"}</button></p> : <p className="auth-switch">Staff accounts are created by an administrator.</p>}
      </section>
    </div>
  </div>;
}

function ClientPortal({ user, customers, bills, payments, loaded, mode, theme, onToggleTheme, onSignOut, onToast, onPrintReceipt }: { user: AuthUser; customers: Customer[]; bills: Bill[]; payments: Payment[]; loaded: boolean; mode: "supabase" | "local" | "loading"; theme: "light" | "dark"; onToggleTheme: () => void; onSignOut: () => void; onToast: (message: string) => void; onPrintReceipt: (bill: Bill) => void }) {
  const customer = customers[0] ?? null;
  const ready = loaded && mode === "supabase";
  const outstanding = bills.reduce((sum, bill) => sum + Math.max(0, bill.amount - bill.paidAmount), 0);
  const totalPaid = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const nextDue = bills.filter((bill) => bill.paidAmount < bill.amount).sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
  const displayName = customer?.name || user.name;
  const initials = displayName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "CL";

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="sidebar-brand"><Logo /></div>
      <div className="workspace-label">CLIENT PORTAL</div>
      <nav className="nav-list" aria-label="Client navigation">
        <button className="nav-item nav-active"><Icon name="grid" size={18} /><span>My account</span></button>
      </nav>
      <div className="sidebar-bottom">
        <div className="profile-row">
          <div className="profile-menu"><div className="avatar">{initials}</div><div className="profile-copy"><strong>{displayName}</strong><span>Client</span></div></div>
          <button className="profile-logout" title="Log out" aria-label="Log out" onClick={onSignOut}><Icon name="logout" size={16} /></button>
        </div>
      </div>
    </aside>
    <main className="main-area">
      <header className="topbar">
        <div className="breadcrumb"><span>Client portal</span><Icon name="chevron" size={13} /><strong>My account</strong></div>
        <div className="topbar-actions">
          <button className="icon-button theme-toggle" aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} onClick={onToggleTheme}><Icon name={theme === "dark" ? "sun" : "moon"} size={18} /></button>
          <button className="icon-button logout-button" aria-label="Log out" title="Log out" onClick={onSignOut}><Icon name="logout" size={18} /><span>Log out</span></button>
        </div>
      </header>
      <div className="page-wrap">
        <div className="page-heading"><div><div className="eyebrow">CLIENT PORTAL</div><h1>My account</h1><p>Welcome, {displayName}. This page shows only your collection account.</p></div></div>
        {!ready && <section className="panel data-panel"><div className="empty-state">{loaded && mode !== "supabase" ? "Your account data is not available right now. Try again later." : "Loading your account..."}</div></section>}
        {ready && !customer && <section className="panel data-panel"><div className="empty-state">No customer record matches {user.email}. Contact CIRCUIT staff to link your account.</div></section>}
        {ready && customer && <>
          <div className="mini-stat-grid">
            <article className="mini-stat"><span className="mini-stat-icon mini-0"><Icon name="wallet" size={17} /></span><span className="mini-stat-title">Outstanding balance</span><strong>{money(outstanding)}</strong><small>Unpaid invoices</small></article>
            <article className="mini-stat"><span className="mini-stat-icon mini-1"><Icon name="clock" size={17} /></span><span className="mini-stat-title">Next payment due</span><strong>{nextDue ? new Date(`${nextDue.dueDate}T00:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) : "None"}</strong><small>{nextDue ? money(nextDue.amount - nextDue.paidAmount) + " due" : "All bills paid"}</small></article>
            <article className="mini-stat"><span className="mini-stat-icon mini-2"><Icon name="check" size={17} /></span><span className="mini-stat-title">Total paid</span><strong>{money(totalPaid)}</strong><small>{payments.length} payment{payments.length === 1 ? "" : "s"}</small></article>
            <article className="mini-stat"><span className="mini-stat-icon mini-3"><Icon name="users" size={17} /></span><span className="mini-stat-title">Account status</span><strong>{customer.status}</strong><small>{customer.id}</small></article>
          </div>
          <section className="panel data-panel">
            <div className="section-toolbar"><div><h2>Account details</h2><p>Your collection profile</p></div><StatusBadge status={customer.status} /></div>
            <div className="detail-list" style={{ padding: "0 20px 16px" }}>
              <div><span>Customer ID</span><strong>{customer.id}</strong></div>
              <div><span>Name</span><strong>{customer.name}</strong></div>
              <div><span>Collection area</span><strong>{customer.area}</strong></div>
              <div><span>Customer type</span><strong>{customer.type}</strong></div>
              <div><span>WhatsApp number</span><strong>{customer.phone}</strong></div>
              <div><span>Email address</span><strong>{customer.email || user.email}</strong></div>
            </div>
          </section>
          <section className="panel data-panel">
            <div className="section-toolbar"><div><h2>My invoices</h2><p>Your collection bills</p></div><div style={{ display: "flex", gap: 8, alignItems: "center" }}><span className="muted-caption">{bills.length} invoice{bills.length === 1 ? "" : "s"}</span><button className="button button-secondary" onClick={() => {
  const rows = [["Invoice", "Amount", "Paid", "Balance", "Due date", "Status"], ...bills.map((b) => [b.id, String(b.amount), String(b.paidAmount), String(Math.max(0, b.amount - b.paidAmount)), b.dueDate, billStatus(b)])];
  const csv = rows.map((r) => r.map((f) => `"${String(f).replaceAll('"', '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" }); const href = URL.createObjectURL(blob); const link = document.createElement("a"); link.href = href; link.download = "client-statement.csv"; link.click(); URL.revokeObjectURL(href); onToast("Statement exported.");
}}>Export statement</button></div></div>
            <div className="table-scroll"><table><thead><tr><th>Bill number</th><th>Amount</th><th>Paid</th><th>Balance</th><th>Due date</th><th>Status</th></tr></thead><tbody>{bills.map((bill) => <tr key={bill.id}><td><strong className="invoice-id">{bill.id}</strong><button className="copy-button" title="Copy invoice ID" onClick={() => { navigator.clipboard.writeText(bill.id).then(() => onToast(`Copied ${bill.id}`)).catch(() => onToast("Could not copy.")); }}><Icon name="copy" size={13} /></button><button className="copy-button" title="Print receipt" onClick={() => onPrintReceipt(bill)}><Icon name="print" size={13} /></button></td><td><strong>{money(bill.amount)}</strong></td><td>{money(bill.paidAmount)}</td><td>{money(Math.max(0, bill.amount - bill.paidAmount))}</td><td>{new Date(`${bill.dueDate}T00:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</td><td><StatusBadge status={billStatus(bill)} /></td></tr>)}</tbody></table>{bills.length === 0 && <div className="empty-state">No invoices on your account yet.</div>}</div>
          </section>
          <section className="panel data-panel">
            <div className="section-toolbar"><div><h2>My payments</h2><p>Payments received on your account</p></div><span className="muted-caption">{payments.length} payment{payments.length === 1 ? "" : "s"}</span></div>
            <div className="table-scroll"><table><thead><tr><th>Reference</th><th>Invoice</th><th>Amount</th><th>Method</th><th>Date</th></tr></thead><tbody>{payments.map((payment) => <tr key={payment.id}><td><strong className="invoice-id">{payment.id}</strong></td><td><span className="muted-id">{payment.billId}</span></td><td><strong>{money(payment.amount)}</strong></td><td><span className="method-chip"><span className="method-dot" />{payment.method}</span></td><td>{new Date(`${payment.date}T00:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</td></tr>)}</tbody></table>{payments.length === 0 && <div className="empty-state">No payments recorded yet.</div>}</div>
          </section>
          <section className="panel whatsapp-business"><span className="whatsapp-business-icon"><Icon name="message" size={18} /></span><div><span>Need help with your account?</span><strong>{businessWhatsApp.display}</strong></div><a className="text-link" href={businessWhatsApp.link} target="_blank" rel="noreferrer">Chat with us <Icon name="arrow" size={14} /></a></section>
        </>}
      </div>
      <footer className="page-footer"><span>© 2026 CIRCUIT Operations</span><span><span className="online-dot" /> Client portal</span></footer>
    </main>
  </div>;
}

function StatusBadge({ status }: { status: string }) {
  const tone = status === "Paid" || status === "Active" || status === "Delivered" ? "green" : status === "Part-paid" || status === "Sent" ? "orange" : status === "Overdue" ? "red" : status === "Scheduled" ? "blue" : "neutral";
  return <Badge tone={tone}>{status}</Badge>;
}

export default function Home() {
  const [page, setPage] = useState<PageKey>("Dashboard");
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [bills, setBills] = useState<Bill[]>(initialBills);
  const [payments, setPayments] = useState<Payment[]>(initialPayments);
  const [deliveries, setDeliveries] = useState<Delivery[]>(initialDeliveries);
  const [loaded, setLoaded] = useState(false);
  const [mode, setMode] = useState<"supabase" | "local" | "loading">("loading");
  const [splash, setSplash] = useState(true);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authRequired, setAuthRequired] = useState(false);
  const [query, setQuery] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");
  const [areaFilter, setAreaFilter] = useState("All areas");
  const [typeFilter, setTypeFilter] = useState("All types");
  const [billFilter, setBillFilter] = useState("All statuses");
  const [modal, setModal] = useState<"customer" | "bill" | "payment" | "view" | null>(null);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [viewing, setViewing] = useState<Customer | null>(null);
  const [toast, setToast] = useState("");
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(0);
  const [recipientMode, setRecipientMode] = useState("All customers");
  const [messageArea, setMessageArea] = useState(areas[0].name);
  const [messageCustomer, setMessageCustomer] = useState(initialCustomers[0].id);
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [userRole, setUserRole] = useState("Admin");
  const [userStatus, setUserStatus] = useState("Active");
  const [whatsappConnected, setWhatsappConnected] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");
  const [customTemplates, setCustomTemplates] = useState<{ title: string; text: string }[]>(() => { try { const saved = window.localStorage.getItem("circuit-templates"); return saved ? JSON.parse(saved) : []; } catch { return []; } });
  const messageTemplates = [...templates, ...customTemplates];

  async function loadData() {
    let nextMode: "supabase" | "local" = "local";
    try {
      const response = await fetch("/api/circuit", { cache: "no-store" });
      if (response.ok) {
        const data = await response.json();
        setCustomers(data.customers ?? initialCustomers);
        setBills(data.bills ?? initialBills);
        setPayments(data.payments ?? initialPayments);
        setDeliveries(data.deliveries ?? initialDeliveries);
        setWhatsappConnected(Boolean(data.whatsapp?.connected));
        nextMode = "supabase";
      } else if (response.status === 401) {
        setUser(null);
        setMode("local");
        setLoaded(true);
        return;
      } else if (response.status !== 503) {
        console.error("Could not load data from the database", response.status);
        setToast("Could not load data from the database. Showing saved records.");
      }
    } catch (error) {
      console.error("Could not reach the CIRCUIT database", error);
      setToast("Could not load data from the database. Showing saved records.");
    }
    if (nextMode === "local") {
      try {
        const saved = window.localStorage.getItem("circuit-data");
        if (saved) {
          const parsed = JSON.parse(saved);
          setCustomers(parsed.customers ?? initialCustomers);
          setBills(parsed.bills ?? initialBills);
          setPayments(parsed.payments ?? initialPayments);
          setDeliveries(parsed.deliveries ?? initialDeliveries);
        }
      } catch (error) {
        console.error("Could not load saved CIRCUIT data", error);
        setToast("Saved data could not be loaded. Showing sample records.");
      }
    }
    setMode(nextMode);
    setLoaded(true);
  }

  useEffect(() => {
    let cancelled = false;
    async function start() {
      let configured = false;
      let sessionUser: AuthUser | null = null;
      try {
        const response = await fetch("/api/auth", { cache: "no-store" });
        const auth = await response.json();
        configured = Boolean(auth?.configured);
        sessionUser = (auth?.user as AuthUser | null) ?? null;
      } catch (error) {
        console.error("Could not check the sign-in state", error);
      }
      if (cancelled) return;
      setAuthRequired(configured);
      setUser(sessionUser);
      setAuthReady(true);
      if (configured && !sessionUser) {
        setMode("local");
        setLoaded(true);
        return;
      }
      loadData();
    }
    start();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("circuit-theme");
      if (saved === "light" || saved === "dark") setTheme(saved);
    } catch (error) {
      console.error("Could not read the saved theme", error);
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem("circuit-theme", theme);
    } catch (error) {
      console.error("Could not save the theme", error);
    }
  }, [theme]);

  useEffect(() => {
    function handler(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen(true);
      }
      if (event.key === "Escape") setCommandOpen(false);
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    if (!loaded || mode !== "local") return;
    try {
      window.localStorage.setItem("circuit-data", JSON.stringify({ customers, bills, payments, deliveries }));
    } catch (error) {
      console.error("Could not save CIRCUIT data", error);
      window.setTimeout(() => setToast("Changes could not be saved in this browser."), 0);
    }
  }, [customers, bills, payments, deliveries, loaded, mode]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const customerById = useMemo(() => new Map(customers.map((customer) => [customer.id, customer])), [customers]);
  const customerName = (id: string) => customerById.get(id)?.name ?? "Unknown customer";
  const outstanding = bills.reduce((sum, bill) => sum + Math.max(0, bill.amount - bill.paidAmount), 0);
  const totalCollected = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const dueBills = bills.filter((bill) => billStatus(bill) !== "Paid");
  const filteredCustomers = customers.filter((customer) => {
    const search = customerSearch.trim().toLowerCase();
    return (!search || `${customer.id} ${customer.name} ${customer.area} ${customer.phone}`.toLowerCase().includes(search))
      && (areaFilter === "All areas" || customer.area === areaFilter)
      && (typeFilter === "All types" || customer.type === typeFilter);
  });
  const filteredBills = bills.filter((bill) => billFilter === "All statuses" || billStatus(bill) === billFilter);
  const filteredPayments = payments.filter((payment) => !query.trim() || `${payment.id} ${customerName(payment.customerId)} ${payment.billId} ${payment.method}`.toLowerCase().includes(query.toLowerCase()));

  function showToast(message: string) {
    setToast(message);
  }

  function printReceipt(bill: Bill) {
    const customer = customers.find((item) => item.id === bill.customerId);
    const win = window.open("", "_blank", "width=720,height=900");
    if (!win) { showToast("Allow pop-ups to print the receipt."); return; }
    const rows = `
      <html><head><title>Receipt ${bill.id}</title><style>body{font-family:Arial,sans-serif;padding:32px;color:#111}h1{margin:0 0 4px}table{width:100%;border-collapse:collapse;margin-top:16px}td,th{padding:8px;border-bottom:1px solid #ddd;text-align:left}th{background:#f5f5f5}</style></head><body>
      <h1>CIRCUIT Waste Services</h1><p>Invoice receipt</p>
      <p><strong>Invoice:</strong> ${bill.id}<br/><strong>Customer:</strong> ${customer?.name ?? "Unknown"}<br/><strong>Area:</strong> ${customer?.area ?? ""}<br/><strong>Due date:</strong> ${bill.dueDate}<br/><strong>Status:</strong> ${billStatus(bill)}</p>
      <table><tr><th>Amount</th><th>Paid</th><th>Balance</th></tr><tr><td>${money(bill.amount)}</td><td>${money(bill.paidAmount)}</td><td>${money(Math.max(0, bill.amount - bill.paidAmount))}</td></tr></table>
      <p style="margin-top:24px;font-size:12px;color:#666">Thank you for keeping our city clean.</p>
      </body></html>`;
    win.document.write(rows);
    win.document.close();
    win.focus();
    window.setTimeout(() => {
      win.focus();
      win.print();
    }, 250);
  }

  async function api<T>(action: string, payload: Record<string, unknown>): Promise<T | null> {
    if (mode !== "supabase") return null;
    const response = await fetch("/api/circuit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...payload }),
    });
    const body = await response.json().catch(() => ({}));
    if (response.status === 401) {
      setUser(null);
      throw new Error("Your session has ended. Log in again.");
    }
    if (!response.ok) throw new Error(body.error || "The database request failed.");
    return body as T;
  }

  function handleAuthenticated(nextUser: AuthUser) {
    setUser(nextUser);
    setLoaded(false);
    setMode("loading");
    setPage("Dashboard");
    loadData();
  }

  async function signOut() {
    try {
      await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "signOut" }),
      });
    } catch (error) {
      console.error("Could not sign out", error);
    }
    setUser(null);
    setMobileNav(false);
    setNotifyOpen(false);
    setLoaded(false);
  }

  function openCustomer(customer?: Customer) {
    setEditing(customer ?? null);
    setModal("customer");
  }

  async function saveCustomer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const customer: Customer = {
      id: editing?.id ?? `CUS-${String(Date.now()).slice(-5)}`,
      name: String(form.get("name")).trim(),
      area: String(form.get("area")),
      type: String(form.get("type")) as Customer["type"],
      phone: String(form.get("phone")).trim(),
      email: String(form.get("email")).trim(),
      status: editing?.status ?? "Active",
    };
    if (!customer.name || !customer.phone) return;
    try {
      const result = await api<{ customer: Customer }>("saveCustomer", { customer });
      const record = result?.customer ?? customer;
      setCustomers((current) => editing ? current.map((item) => item.id === editing.id ? record : item) : [record, ...current]);
      setModal(null);
      showToast(editing ? "Customer details updated." : "Customer added successfully.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not save customer.");
    }
  }

  async function toggleCustomer(customer: Customer) {
    const next: Customer["status"] = customer.status === "Active" ? "Inactive" : "Active";
    try {
      const result = await api<{ customer: Customer }>("toggleCustomer", { id: customer.id, status: next });
      const record = result?.customer ?? { ...customer, status: next };
      setCustomers((current) => current.map((item) => item.id === customer.id ? record : item));
      showToast(`${customer.name} marked ${next.toLowerCase()}.`);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not update customer.");
    }
  }

  async function createBill(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const customerId = String(form.get("customer"));
    const amount = Number(form.get("amount"));
    if (!customerId || amount <= 0) return;
    const today = new Date().toISOString().slice(0, 10);
    const bill: Bill = {
      id: `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
      customerId,
      amount,
      paidAmount: 0,
      dueDate: String(form.get("dueDate")),
      createdAt: today,
    };
    try {
      const result = await api<{ bill: Bill }>("createBill", { bill });
      const record = result?.bill ?? bill;
      setBills((current) => [record, ...current]);
      setModal(null);
      showToast(`${record.id} created successfully.`);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not create invoice.");
    }
  }

  async function recordPayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const billId = String(form.get("bill"));
    const bill = bills.find((item) => item.id === billId);
    const amount = Number(form.get("amount"));
    const method = String(form.get("method")) as Payment["method"];
    if (!bill || amount <= 0 || amount > bill.amount - bill.paidAmount) {
      showToast("Enter an amount up to the remaining invoice balance.");
      return;
    }
    try {
      const result = await api<{ payment: Payment; bill: Bill }>("recordPayment", { billId: bill.id, amount, method, recordedBy: displayName });
      const payment: Payment = result?.payment ?? {
        id: `TXN-${String(Date.now()).slice(-5)}`,
        customerId: bill.customerId,
        billId: bill.id,
        amount,
        method,
        date: new Date().toISOString().slice(0, 10),
        recordedBy: "Admin",
      };
      const updatedBill: Bill = result?.bill ?? { ...bill, paidAmount: bill.paidAmount + amount };
      setPayments((current) => [payment, ...current]);
      setBills((current) => current.map((item) => item.id === bill.id ? updatedBill : item));
      setModal(null);
      showToast(`Payment of ${money(amount)} recorded.`);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not record payment.");
    }
  }

  async function sendMessage(schedule = false) {
    const template = messageTemplates[selectedTemplate];
    const chosen = customerById.get(messageCustomer);
    const activeCustomers = customers.filter((c) => c.status === "Active");
    const inArea = activeCustomers.filter((c) => c.area === messageArea);
    const targets = recipientMode === "Area customers" ? inArea : recipientMode === "Selected customer" ? (chosen && chosen.status === "Active" ? [chosen] : []) : activeCustomers;
    const recipient = recipientMode === "Area customers" ? `${messageArea} · ${inArea.length} customers` : recipientMode === "Selected customer" ? chosen?.name ?? "Selected customer" : `All customers · ${activeCustomers.length} customers`;
    const entry: Delivery = { id: `MSG-${String(Date.now()).slice(-4)}`, template: template.title, recipient, date: schedule ? "Scheduled for tomorrow" : "Just now", status: schedule ? "Scheduled" : "Sent" };
    if (!schedule && targets.length === 0) {
      showToast("No active customers match this recipient choice.");
      return;
    }
    const messages = targets.map((customer) => ({
      phone: customer.phone,
      text: template.text.replaceAll("{name}", customer.name).replaceAll("{month}", "October").replaceAll("{day}", "Wednesday, October 15"),
    }));
    try {
      if (schedule) {
        const result = await api<{ delivery: Delivery }>("createDelivery", { delivery: entry });
        setDeliveries((current) => [result?.delivery ?? entry, ...current]);
        showToast("Message scheduled successfully.");
        return;
      }
      const result = await api<{ delivery?: Delivery; sent?: number; failed?: number; configured?: boolean; error?: string }>("sendWhatsApp", { delivery: entry, messages });
      setDeliveries((current) => [result?.delivery ?? entry, ...current]);
      if (!result) {
        showToast("Message logged in demo mode. Connect Meta WhatsApp to send.");
      } else if (!result.configured) {
        showToast("Message logged. Meta WhatsApp is not connected yet.");
      } else if ((result.failed ?? 0) > 0) {
        showToast(`Sent to ${result.sent} of ${messages.length}. ${result.error ?? "Some messages failed."}`);
      } else {
        showToast(`Message sent to ${result.sent} customer${result.sent === 1 ? "" : "s"}.`);
      }
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not send message.");
    }
  }

  function exportReport(format: "csv" | "excel") {
    const rows = [["Invoice", "Customer", "Area", "Amount", "Paid", "Outstanding", "Status"], ...bills.map((bill) => [
      bill.id, customerName(bill.customerId), customerById.get(bill.customerId)?.area ?? "", String(bill.amount), String(bill.paidAmount), String(Math.max(0, bill.amount - bill.paidAmount)), billStatus(bill),
    ])];
    const csv = rows.map((row) => row.map((field) => `"${field.replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const href = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = href;
    link.download = `circuit-report.${format === "excel" ? "csv" : "csv"}`;
    link.click();
    URL.revokeObjectURL(href);
    showToast(`${format === "excel" ? "Spreadsheet" : "CSV"} report exported.`);
  }

  function choosePage(target: PageKey) {
    setPage(target);
    setMobileNav(false);
    setQuery("");
  }

  const displayName = user?.name || "Ada Nwosu";
  const displayInitials = displayName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "AN";

  const pageCopy: Record<PageKey, { title: string; subtitle: string }> = {
    Dashboard: { title: "Dashboard", subtitle: `Welcome back, ${displayName.split(/\s+/)[0]}. Here's what's happening across your routes today.` },
    "Live Map": { title: "Live map", subtitle: "Watch every collection truck move through Lusaka CBD in real time." },
    Customers: { title: "Customers", subtitle: "Manage your customer directory and collection preferences." },
    Billing: { title: "Billing", subtitle: "Create invoices and keep track of every collection bill." },
    Payments: { title: "Payments", subtitle: "Review incoming payments and keep every account up to date." },
    WhatsApp: { title: "WhatsApp centre", subtitle: "Reach customers with timely collection and billing updates." },
    Areas: { title: "Collection areas", subtitle: "Coordinate routes, collection schedules and teams." },
    Reports: { title: "Reports & insights", subtitle: "A clearer view of revenue, collections and customer growth." },
    Settings: { title: "Settings", subtitle: "Manage your company profile and platform preferences." },
    Users: { title: "Team & access", subtitle: "Manage staff accounts and their workspace roles." },
  };

  if (splash || !authReady) return <Splash onDone={() => setSplash(false)} />;
  if (authRequired && !user) return <AuthScreen onAuthenticated={handleAuthenticated} theme={theme} onToggleTheme={() => setTheme(theme === "dark" ? "light" : "dark")} />;
  if (user && user.role === "client") return <ClientPortal user={user} customers={customers} bills={bills} payments={payments} loaded={loaded} mode={mode} theme={theme} onToggleTheme={() => setTheme(theme === "dark" ? "light" : "dark")} onSignOut={signOut} onToast={showToast} onPrintReceipt={printReceipt} />;

  return <div className="app-shell">
    {mobileNav && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}
    <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
      <div className="sidebar-brand"><Logo /></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="nav-list" aria-label="Main navigation">
        {navigation.map((item) => <button key={item.name} className={`nav-item ${page === item.name ? "nav-active" : ""}`} onClick={() => choosePage(item.name)}><Icon name={item.icon} size={18} /><span>{item.name}</span>{item.name === "Billing" && <span className="nav-count">4</span>}</button>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="workspace-label">PREFERENCES</div>
        {bottomNavigation.map((item) => <button key={item.name} className={`nav-item ${page === item.name ? "nav-active" : ""}`} onClick={() => choosePage(item.name)}><Icon name={item.icon} size={18} /><span>{item.name}</span></button>)}
        <div className="route-card"><div className="route-card-icon"><Icon name="truck" size={17} /></div><div><strong>Routes running</strong><span>4 of 4 teams active</span></div><span className="online-dot" /></div>
        <div className="profile-row">
          <button className="profile-menu" onClick={() => choosePage("Settings")}><div className="avatar">{displayInitials}</div><div className="profile-copy"><strong>{displayName}</strong><span>{user ? user.email : "Administrator"}</span></div><Icon name="more" size={17} /></button>
          {authRequired && <button className="profile-logout" title="Log out" aria-label="Log out" onClick={signOut}><Icon name="logout" size={16} /></button>}
        </div>
      </div>
    </aside>

    <main className="main-area">
      <header className="topbar">
        <button className="mobile-menu icon-button" aria-label="Open navigation" onClick={() => setMobileNav(true)}><Icon name="menu" /></button>
        <div className="breadcrumb"><span>Workspace</span><Icon name="chevron" size={13} /><strong>{page}</strong></div>
        <div className="topbar-actions">
          <label className="global-search"><Icon name="search" size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search customers, areas or reference..." aria-label="Search" /><kbd>⌘ K</kbd></label>
          <button className="icon-button theme-toggle" aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} onClick={() => setTheme(theme === "dark" ? "light" : "dark")}><Icon name={theme === "dark" ? "sun" : "moon"} size={18} /></button>
          <div className="notification-wrap"><button className="icon-button notification-button" aria-label="Notifications" onClick={() => setNotifyOpen(!notifyOpen)}><Icon name="bell" size={19} /><i /></button>{notifyOpen && <div className="notification-popover"><strong>Notifications</strong>{(() => { const unpaid = bills.filter((b) => billStatus(b) !== "Paid"); const due = unpaid.reduce((s, b) => s + Math.max(0, b.amount - b.paidAmount), 0); return <>
            {unpaid.length > 0 ? <p className="notification-link" onClick={() => { setNotifyOpen(false); choosePage("Billing"); }}><span className="notification-dot" />{unpaid.length} unpaid invoice{unpaid.length === 1 ? "" : "s"} · {money(due)} due</p> : <p><span className="notification-dot lime-dot" />All invoices are paid</p>}
            <p className="notification-link" onClick={() => { setNotifyOpen(false); choosePage("Live Map"); }}><span className="notification-dot lime-dot" />Central Area route is 82% complete</p>
          </>; })()}</div>}</div>
          <button className="icon-button logout-button" aria-label="Log out" title="Log out" onClick={signOut}><Icon name="logout" size={18} /><span>Log out</span></button>
          <button className="top-profile" onClick={() => choosePage("Settings")}><div className="avatar avatar-small">{displayInitials}</div><span>{displayName}</span><Icon name="chevron" size={14} /></button>
        </div>
      </header>

      <div className="page-wrap">
        <div className="page-heading"><div><div className="eyebrow">{page === "Dashboard" ? "FRIDAY, DECEMBER 18, 2026" : "OPERATIONS / " + page.toUpperCase()}</div><h1>{pageCopy[page].title}</h1><p>{pageCopy[page].subtitle}</p></div>{page === "Dashboard" && <button className="date-picker" onClick={() => showToast("Showing activity from December 14 to December 24, 2026.")}><Icon name="calendar" size={16} /> Dec 14 – Dec 24, 2026 <Icon name="chevron" size={14} /></button>}</div>
        {page === "Dashboard" && <Dashboard customers={customers} bills={bills} payments={payments} deliveries={deliveries} onNavigate={choosePage} totalCollected={totalCollected} outstanding={outstanding} customerName={customerName} />}
        {page === "Customers" && <section className="panel data-panel">
          <div className="section-toolbar"><div><h2>Customer directory</h2><p>{filteredCustomers.length} customers shown</p></div><Button icon="plus" onClick={() => openCustomer()}>Add customer</Button></div>
          <div className="table-filters"><label className="filter-search"><Icon name="search" size={16} /><input aria-label="Search customers" placeholder="Search customers..." value={customerSearch} onChange={(event) => setCustomerSearch(event.target.value)} /></label><select aria-label="Filter by area" value={areaFilter} onChange={(event) => setAreaFilter(event.target.value)}><option>All areas</option>{areas.map((area) => <option key={area.name}>{area.name}</option>)}</select><select aria-label="Filter by type" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}><option>All types</option><option>Residential</option><option>Commercial</option></select><button className="filter-button" onClick={() => { setAreaFilter("All areas"); setTypeFilter("All types"); setCustomerSearch(""); }}><Icon name="filter" size={16} /> Reset</button></div>
          <div className="table-scroll"><table><thead><tr><th>Customer</th><th>Area</th><th>Type</th><th>WhatsApp number</th><th>Status</th><th>Actions</th></tr></thead><tbody>{filteredCustomers.map((customer) => <tr key={customer.id}><td><div className="customer-cell"><div className={`initial-avatar initial-${customer.id.slice(-1)}`}>{customer.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("")}</div><div><strong>{customer.name}</strong><span>{customer.id}</span></div></div></td><td>{customer.area}</td><td>{customer.type}</td><td>{customer.phone}</td><td><StatusBadge status={customer.status} /></td><td><div className="row-actions"><button title="View customer" aria-label={`View ${customer.name}`} onClick={() => { setViewing(customer); setModal("view"); }}><Icon name="eye" size={16} /></button><button title="Edit customer" aria-label={`Edit ${customer.name}`} onClick={() => openCustomer(customer)}><Icon name="edit" size={16} /></button><button title={customer.status === "Active" ? "Deactivate customer" : "Activate customer"} aria-label={`${customer.status === "Active" ? "Deactivate" : "Activate"} ${customer.name}`} onClick={() => toggleCustomer(customer)}><Icon name={customer.status === "Active" ? "close" : "check"} size={16} /></button></div></td></tr>)}</tbody></table>{filteredCustomers.length === 0 && <div className="empty-state">No customers match your search.</div>}</div>
          <div className="table-footer"><span>Showing <strong>{filteredCustomers.length ? 1 : 0}–{filteredCustomers.length}</strong> of <strong>{filteredCustomers.length}</strong> customers</span><div className="pagination"><button disabled>Previous</button><button className="pagination-active">1</button><button disabled>Next</button></div></div>
        </section>}
        {page === "Billing" && <BillingPage bills={filteredBills} customers={customers} customerName={customerName} onCreate={() => setModal("bill")} onFilter={setBillFilter} filter={billFilter} onRecord={() => setModal("payment")} onToast={showToast} onPrintReceipt={printReceipt} />}
        {page === "Payments" && <PaymentsPage payments={filteredPayments} customerName={customerName} bills={bills} onRecord={() => setModal("payment")} onToast={showToast} />}
        {page === "WhatsApp" && <WhatsAppPage customers={customers} deliveries={deliveries} template={selectedTemplate} setTemplate={setSelectedTemplate} recipientMode={recipientMode} setRecipientMode={setRecipientMode} area={messageArea} setArea={setMessageArea} customer={messageCustomer} setCustomer={setMessageCustomer} onSend={sendMessage} connected={whatsappConnected} templates={messageTemplates} setTemplates={(next) => { const customs = next.filter((t) => !templates.some((b) => b.title === t.title && b.text === t.text)); setCustomTemplates(customs); try { window.localStorage.setItem("circuit-templates", JSON.stringify(customs)); } catch {} }} onToast={showToast} />}
        {page === "Live Map" && <LiveMapPage />}
        {page === "Areas" && <AreasPage />}
        {page === "Reports" && <ReportsPage bills={bills} payments={payments} customers={customers} outstanding={outstanding} totalCollected={totalCollected} onExport={exportReport} />}
        {page === "Settings" && <SettingsPage onSave={() => { setSettingsSaved(true); showToast("Company settings saved."); }} saved={settingsSaved} />}
        {page === "Users" && <UsersPage role={userRole} setRole={setUserRole} status={userStatus} setStatus={setUserStatus} onInvite={() => showToast("Invite link copied to clipboard.")} />}
      </div>
      <footer className="page-footer"><span>© 2026 CIRCUIT Operations</span><span><span className="online-dot" /> {mode === "supabase" ? "Database connected" : "Demo mode · saved in this browser"}</span></footer>
    </main>

    {modal === "customer" && <Modal title={editing ? "Edit customer" : "Add a customer"} onClose={() => setModal(null)}>
      <form className="form-body" onSubmit={saveCustomer}><div className="form-grid"><Field label="Customer name"><input name="name" required defaultValue={editing?.name} placeholder="e.g. Amara Okafor" /></Field><Field label="Customer type"><select name="type" defaultValue={editing?.type ?? "Residential"}><option>Residential</option><option>Commercial</option></select></Field><Field label="Collection area"><select name="area" defaultValue={editing?.area ?? areas[0].name}>{areas.map((area) => <option key={area.name}>{area.name}</option>)}</select></Field><Field label="WhatsApp number"><input name="phone" required defaultValue={editing?.phone} placeholder="+234 803 555 0184" /></Field><Field label="Email address"><input name="email" type="email" defaultValue={editing?.email} placeholder="name@example.com" /></Field></div><div className="modal-actions"><Button kind="secondary" onClick={() => setModal(null)}>Cancel</Button><Button type="submit">{editing ? "Save changes" : "Add customer"}</Button></div></form>
    </Modal>}
    {modal === "view" && viewing && <Modal title="Customer details" onClose={() => setModal(null)}><div className="customer-detail"><div className="detail-avatar">{viewing.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("")}</div><h3>{viewing.name}</h3><span>{viewing.id}</span><StatusBadge status={viewing.status} /></div><div className="detail-list"><div><span>Area</span><strong>{viewing.area}</strong></div><div><span>Customer type</span><strong>{viewing.type}</strong></div><div><span>WhatsApp number</span><strong>{viewing.phone}</strong></div><div><span>Email address</span><strong>{viewing.email || "Not provided"}</strong></div></div><div className="modal-actions"><Button kind="secondary" onClick={() => setModal(null)}>Close</Button><Button icon="edit" onClick={() => openCustomer(viewing)}>Edit customer</Button></div></Modal>}
    {modal === "bill" && <Modal title="Generate a bill" onClose={() => setModal(null)}><form className="form-body" onSubmit={createBill}><div className="form-grid"><Field label="Customer"><select name="customer" required defaultValue=""><option value="" disabled>Select customer</option>{customers.filter((customer) => customer.status === "Active").map((customer) => <option value={customer.id} key={customer.id}>{customer.name}</option>)}</select></Field><Field label="Amount (USD)"><input name="amount" type="number" min="1" required placeholder="25" /></Field><Field label="Due date"><input name="dueDate" type="date" required defaultValue="2027-01-15" /></Field></div><div className="modal-actions"><Button kind="secondary" onClick={() => setModal(null)}>Cancel</Button><Button type="submit">Generate bill</Button></div></form></Modal>}
    {modal === "payment" && <Modal title="Record a payment" onClose={() => setModal(null)}><form className="form-body" onSubmit={recordPayment}><div className="form-grid"><Field label="Invoice"><select name="bill" required defaultValue=""><option value="" disabled>Select an outstanding invoice</option>{dueBills.map((bill) => <option value={bill.id} key={bill.id}>{bill.id} · {customerName(bill.customerId)} · {money(bill.amount - bill.paidAmount)} due</option>)}</select></Field><Field label="Amount (USD)"><input name="amount" type="number" min="1" required placeholder="Enter amount received" /></Field><Field label="Payment method"><select name="method"><option>Mobile money</option><option>Cash</option><option>Bank transfer</option></select></Field></div><div className="modal-actions"><Button kind="secondary" onClick={() => setModal(null)}>Cancel</Button><Button type="submit">Record payment</Button></div></form></Modal>}
    {commandOpen && <Modal title="Command palette" onClose={() => { setCommandOpen(false); setCommandQuery(""); }}>
      <div className="form-body">
        <input className="global-search" style={{ width: "100%" }} autoFocus placeholder="Search pages, customers or actions..." value={commandQuery} onChange={(event) => setCommandQuery(event.target.value)} />
        <div style={{ maxHeight: 320, overflow: "auto", marginTop: 12 }}>
          {(() => {
            const items = [
              ...navigation.map((item) => ({ label: item.name, run: () => choosePage(item.name) })),
              ...bottomNavigation.map((item) => ({ label: item.name, run: () => choosePage(item.name) })),
              { label: "Toggle dark/light mode", run: () => setTheme(theme === "dark" ? "light" : "dark") },
              { label: "Add customer", run: () => openCustomer() },
              { label: "Generate bill", run: () => setModal("bill") },
              { label: "Record payment", run: () => setModal("payment") },
              ...customers.slice(0, 80).map((customer) => ({ label: customer.name, run: () => { choosePage("Customers"); setCustomerSearch(customer.name); } })),
            ].filter((item) => !commandQuery.trim() || item.label.toLowerCase().includes(commandQuery.toLowerCase()));
            if (items.length === 0) return <div className="empty-state">No matches.</div>;
            return items.map((item, index) => <button key={index} className="nav-item" style={{ width: "100%", justifyContent: "flex-start" }} onClick={() => { item.run(); setCommandOpen(false); setCommandQuery(""); }}>{item.label}</button>);
          })()}
        </div>
      </div>
    </Modal>}
    {toast && <div className="toast"><span className="toast-check"><Icon name="check" size={15} /></span>{toast}</div>}
  </div>;
}

type MapRoute = { area: string; team: string; driver: string; pathId: string; d: string; dur: string; begin: string; stop: string; eta: string; progress: number };
const mapRoutes: MapRoute[] = [
  { area: "Cairo Road", team: "Team Alpha", driver: "Ada N.", pathId: "map-route-cairo", d: "M430 118 C382 118 382 362 430 362 C478 362 478 118 430 118 Z", dur: "26s", begin: "0s", stop: "Lusaka City Market", eta: "8 min", progress: 82 },
  { area: "Freedom Way", team: "Team Bravo", driver: "Emeka O.", pathId: "map-route-freedom", d: "M95 240 C250 198 610 198 765 240 C610 282 250 282 95 240 Z", dur: "30s", begin: "-10s", stop: "Intercity Bus Terminus", eta: "14 min", progress: 68 },
  { area: "Church Road", team: "Team Charlie", driver: "Tunde A.", pathId: "map-route-church", d: "M620 95 C572 95 572 385 620 385 C668 385 668 95 620 95 Z", dur: "28s", begin: "-18s", stop: "National Assembly", eta: "21 min", progress: 55 },
  { area: "Great East Road", team: "Team Delta", driver: "Ngozi E.", pathId: "map-route-great-east", d: "M430 240 C515 205 640 155 760 95 C700 135 560 190 430 240 Z", dur: "24s", begin: "-6s", stop: "Arcades", eta: "27 min", progress: 40 },
];
const mapStops: [number, number][] = [[430, 118], [430, 160], [430, 205], [430, 260], [430, 310], [430, 362], [140, 240], [220, 220], [300, 240], [520, 240], [600, 220], [700, 240], [620, 120], [620, 180], [620, 240], [620, 300], [620, 360], [500, 200], [600, 150], [700, 110]];

function TownMap({ focus = "All routes", paused = false }: { focus?: string; paused?: boolean }) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (paused) svg.pauseAnimations(); else svg.unpauseAnimations();
  }, [paused]);
  const show = (area: string) => focus === "All routes" || focus === area;
  return <div className="town-map-wrap">
    <svg ref={svgRef} className="town-map" viewBox="0 0 860 480" role="img" aria-label="Map of Lusaka CBD with collection routes">
      <defs>
        <pattern id="mapGrid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#2b394512" strokeWidth="1" /></pattern>
        <radialGradient id="truckPin"><stop offset="0%" stopColor="#fbe3a0" /><stop offset="100%" stopColor="#c8952a" /></radialGradient>
        <filter id="mapGlow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>
      <rect width="860" height="480" fill="#08111a" />
      <rect width="860" height="480" fill="url(#mapGrid)" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M430 45 V435" stroke="#131c26" strokeWidth="26" />
        <path d="M85 240 H775" stroke="#131c26" strokeWidth="26" />
        <path d="M430 240 L775 80" stroke="#131c26" strokeWidth="24" />
        <path d="M620 75 V405" stroke="#131c26" strokeWidth="20" />
        <path d="M250 75 V405" stroke="#131c26" strokeWidth="16" />
        <path d="M100 135 H760" stroke="#131c26" strokeWidth="16" />
        <path d="M100 360 H760" stroke="#131c26" strokeWidth="16" />
        <path d="M250 300 H620" stroke="#131c26" strokeWidth="12" />
        <path d="M430 45 V435" stroke="#d9a740" strokeWidth="10" opacity=".92" />
        <path d="M85 240 H775" stroke="#d9a740" strokeWidth="10" opacity=".92" />
        <path d="M430 240 L775 80" stroke="#d9a740" strokeWidth="9" opacity=".92" />
        <path d="M620 75 V405" stroke="#c8952a" strokeWidth="8" opacity=".88" />
        <path d="M250 75 V405" stroke="#5f5438" strokeWidth="5" opacity=".75" />
        <path d="M100 135 H760" stroke="#5f5438" strokeWidth="5" opacity=".75" />
        <path d="M100 360 H760" stroke="#5f5438" strokeWidth="5" opacity=".75" />
        <path d="M250 300 H620" stroke="#5f5438" strokeWidth="4" opacity=".7" />
        <path d="M430 45 V435" stroke="#fbe3a0" strokeWidth="1.5" strokeDasharray="14 10" opacity=".42" />
        <path d="M85 240 H775" stroke="#fbe3a0" strokeWidth="1.5" strokeDasharray="14 10" opacity=".42" />
        <path d="M430 240 L775 80" stroke="#fbe3a0" strokeWidth="1.5" strokeDasharray="12 10" opacity=".42" />
      </g>
      {[[110, 80, 80, 45], [205, 80, 35, 45], [275, 80, 135, 45], [650, 80, 95, 45], [110, 150, 80, 70], [205, 150, 35, 70], [275, 150, 135, 70], [455, 150, 140, 70], [650, 150, 95, 70], [110, 260, 80, 80], [205, 260, 35, 80], [275, 260, 135, 80], [455, 260, 140, 80], [650, 260, 95, 80], [110, 375, 80, 40], [205, 375, 35, 40], [275, 375, 135, 40], [455, 375, 140, 40], [650, 375, 95, 40]].map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} rx="6" fill="#101820" stroke="#d9a74018" />)}
      {mapRoutes.map((route) => <path key={route.pathId} id={route.pathId} d={route.d} fill="none" stroke="#e0b24a" strokeOpacity={show(route.area) ? .62 : .14} strokeWidth={show(route.area) ? 3.5 : 2} strokeDasharray="2 9" strokeLinecap="round" />)}
      {mapStops.map(([x, y], index) => <circle key={index} className="map-stop" cx={x} cy={y} r="4" style={{ animationDelay: `${(index % 6) * 0.3}s` }} />)}
      <text x="24" y="34" className="map-town-title">LUSAKA CBD</text>
      <text x="24" y="50" className="map-town-sub">LIVE COLLECTION GRID · 4 ROUTES</text>
      <text x="395" y="245" className="map-area-label">Cairo Road</text>
      <text x="430" y="225" className="map-area-label" textAnchor="middle">Freedom Way</text>
      <text x="585" y="245" className="map-area-label">Church Road</text>
      <text x="610" y="165" className="map-area-label" transform="rotate(-24 610 165)">Great East Road</text>
      <g className="map-landmark"><circle cx="430" cy="240" r="6" fill="#f6d27c" /><text x="444" y="232" className="map-landmark-label">Freedom Statue</text></g>
      <g className="map-landmark"><circle cx="430" cy="275" r="6" fill="#f6d27c" /><text x="444" y="288" className="map-landmark-label">City Market</text></g>
      <g className="map-landmark"><circle cx="700" cy="295" r="6" fill="#f6d27c" /><text x="642" y="312" className="map-landmark-label">Intercity Bus Terminus</text></g>
      <g className="map-landmark"><circle cx="185" cy="118" r="6" fill="#f6d27c" /><text x="118" y="108" className="map-landmark-label">National Assembly</text></g>
      <g className="map-landmark"><circle cx="760" cy="90" r="6" fill="#f6d27c" /><text x="700" y="82" className="map-landmark-label">Arcades</text></g>
      <text x="442" y="72" className="map-road-label" transform="rotate(90 442 72)">Cairo Road</text>
      <text x="410" y="228" className="map-road-label">Freedom Way</text>
      <text x="560" y="95" className="map-road-label" transform="rotate(90 560 95)">Church Road</text>
      <text x="238" y="240" className="map-road-label" transform="rotate(90 238 240)">Cha Cha Cha Road</text>
      <text x="400" y="123" className="map-road-label">Independence Avenue</text>
      <text x="395" y="348" className="map-road-label">Lumumba Road</text>
      <text x="600" y="150" className="map-road-label" transform="rotate(-24 600 150)">Great East Road</text>
      {mapRoutes.filter((route) => show(route.area)).map((route) => <g key={route.area} className="map-truck">
        <title>{route.team} · {route.area} · next stop {route.stop}</title>
        <circle r="21" fill="#e0b24a" opacity=".28" filter="url(#mapGlow)" />
        <circle r="12" fill="url(#truckPin)" stroke="#fbe3a0" strokeWidth="1.6" />
        <path d="M-6 1h7.5v4.5H-6zM1.5 2.5h3l2.5 2.5v1.5h-5.5z" fill="#1b1405" />
        <circle cx="-3.5" cy="6.4" r="1.6" fill="#1b1405" /><circle cx="3.5" cy="6.4" r="1.6" fill="#1b1405" />
        <animateMotion dur={route.dur} begin={route.begin} repeatCount="indefinite" path={route.d} />
      </g>)}
    </svg>
    <div className="map-watermark" aria-hidden="true" />
  </div>;
}

function LiveMapPage() {
  const [focus, setFocus] = useState("All routes");
  const [paused, setPaused] = useState(false);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (paused) return;
    setTick(0);
    const timer = window.setInterval(() => setTick((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [focus, paused]);
  const visible = mapRoutes.filter((route) => focus === "All routes" || route.area === focus);
  return <>
    <section className="panel map-page-panel">
      <div className="panel-heading map-heading"><div><h2>Lusaka CBD · live collection map</h2><p>Follow every collection truck as it moves through town.</p></div><div style={{ display: "flex", gap: 8, alignItems: "center" }}><span className="live-pill"><i /> Live · updated {tick}s ago</span><button className="button button-secondary" onClick={() => setPaused((v) => !v)}>{paused ? "Resume" : "Pause"}</button></div></div>
      <div className="map-focus-bar">{["All routes", ...mapRoutes.map((route) => route.area)].map((name) => <button key={name} className={`map-focus ${focus === name ? "map-focus-active" : ""}`} onClick={() => setFocus(name)}>{name}</button>)}</div>
      <TownMap focus={focus} paused={paused} />
      <div className="map-legend"><span><i className="legend-truck" /> Collection truck</span><span><i className="legend-stop" /> Customer stop</span><span><i className="legend-route" /> Collection route</span><span className="map-legend-note">Map is drawn in CIRCUIT and moves on a live timer.</span></div>
    </section>
    <div className="map-truck-grid">{visible.map((route) => <article className="panel map-truck-card" key={route.area}>
      <div className="map-truck-head"><span className="fleet-icon"><Icon name="truck" size={17} /></span><div><strong>{route.team}</strong><span>{route.area} · Driver {route.driver}</span></div><StatusBadge status={route.progress > 70 ? "On track" : route.progress > 50 ? "In progress" : "Upcoming"} /></div>
      <div className="map-truck-body"><div><span>Next stop</span><strong>{route.stop}</strong></div><div><span>ETA</span><strong>{route.eta}</strong></div><div><span>Route done</span><strong>{route.progress}%</strong></div></div>
      <div className="progress-track"><span style={{ width: `${route.progress}%` }} /></div>
    </article>)}</div>
    <p className="map-note"><Icon name="pin" size={14} /> Truck positions are simulated from the route plan. Connect live GPS trackers later to show real positions.</p>
  </>;
}

function Dashboard({ customers, bills, payments, deliveries, onNavigate, totalCollected, outstanding, customerName }: { customers: Customer[]; bills: Bill[]; payments: Payment[]; deliveries: Delivery[]; onNavigate: (page: PageKey) => void; totalCollected: number; outstanding: number; customerName: (id: string) => string }) {
  const activeCustomers = customers.filter((customer) => customer.status === "Active").length;
  const stats = [
    { label: "Total customers", value: "2,480", change: "+12.8%", note: "vs. last month", icon: "users" as IconName, color: "green", spark: "0,25 12,20 24,23 36,13 48,18 60,8 72,12 84,3" },
    { label: "Billed this month", value: "2,320", change: "+8.2%", note: "vs. last month", icon: "receipt" as IconName, color: "lime", spark: "0,23 12,18 24,21 36,10 48,14 60,9 72,14 84,2" },
    { label: "Collected", value: "2,120", change: "+18.4%", note: `${money(totalCollected)} received`, icon: "wallet" as IconName, color: "orange", spark: "0,25 12,21 24,16 36,19 48,8 60,14 72,5 84,2" },
    { label: "Outstanding", value: "260", change: "+1%", note: `${money(outstanding)} balance`, icon: "clock" as IconName, color: "red", spark: "0,5 12,12 24,8 36,17 48,14 60,22 72,18 84,26" },
  ];
  return <>
    <div className="stat-grid">{stats.map((stat) => <article className="stat-card" key={stat.label}><div className="stat-top"><span>{stat.label}</span><span className={`stat-icon stat-${stat.color}`}><Icon name={stat.icon} size={18} /></span></div><div className="stat-value">{stat.value}</div><div className="stat-bottom"><span className={stat.color === "red" ? "stat-warning" : "stat-change"}>{stat.change}</span><span>{stat.note}</span><svg className={`spark spark-${stat.color}`} viewBox="0 0 86 30" aria-hidden="true"><polyline points={stat.spark} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></div></article>)}</div>
    <div className="dashboard-map-row">
      <section className="panel map-dash-panel"><div className="panel-heading"><div><h2>Live town map</h2><p>Trucks moving through Lusaka CBD right now</p></div><button className="text-link" onClick={() => onNavigate("Live Map")}>Open live map <Icon name="arrow" size={14} /></button></div><TownMap /></section>
      <section className="panel fleet-panel"><div className="panel-heading"><div><h2>Trucks on route</h2><p>4 of 4 teams active</p></div><span className="live-pill"><i /> Live</span></div><div className="fleet-list">{mapRoutes.map((route) => <div className="fleet-row" key={route.area}><span className="fleet-icon"><Icon name="truck" size={15} /></span><div><strong>{route.team} · {route.area}</strong><span>Next stop · {route.stop}</span></div><b>{route.eta}</b></div>)}</div><button className="text-link fleet-link" onClick={() => onNavigate("Live Map")}>Track all trucks <Icon name="arrow" size={14} /></button></section>
    </div>
    <div className="dashboard-grid">
      <section className="panel activity-panel"><div className="panel-heading"><div><h2>Collection activity</h2><p>Collections completed this week</p></div><button className="select-button" onClick={() => onNavigate("Reports")}>This week <Icon name="chevron" size={13} /></button></div><div className="chart-legend"><span><i className="legend-green" /> Collected</span><span><i className="legend-lime" /> Outstanding</span><strong>{money(totalCollected + outstanding)} <small>total billed</small></strong></div><div className="chart-area"><div className="chart-y-labels"><span>600</span><span>400</span><span>200</span><span>0</span></div><div className="chart-plot"><div className="chart-grid-lines"><i /><i /><i /><i /></div><svg viewBox="0 0 700 190" preserveAspectRatio="none" className="activity-chart" role="img" aria-label="Collected and outstanding chart for Monday through Sunday"><defs><linearGradient id="collectedFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#d4a13a" stopOpacity=".24" /><stop offset="100%" stopColor="#d4a13a" stopOpacity="0" /></linearGradient></defs><path d="M0 132 L116 88 L233 57 L350 92 L466 67 L583 37 L700 68 L700 190 L0 190 Z" fill="url(#collectedFill)" /><path d="M0 132 L116 88 L233 57 L350 92 L466 67 L583 37 L700 68" fill="none" stroke="#d4a13a" strokeWidth="3" vectorEffect="non-scaling-stroke" /><path d="M0 165 L116 146 L233 151 L350 145 L466 132 L583 153 L700 158" fill="none" stroke="#8f7a55" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeDasharray="6 6" />{[[0,132],[116,88],[233,57],[350,92],[466,67],[583,37],[700,68]].map(([x,y]) => <circle key={x} cx={x} cy={y} r="5" fill="#f6d27c" stroke="#8d6414" strokeWidth="2" />)}</svg><div className="chart-months">{["Mon 14", "Tue 15", "Wed 16", "Thu 17", "Fri 18", "Sat 19", "Sun 20"].map((day) => <span key={day}>{day}</span>)}</div></div></div></section>
      <section className="panel area-panel"><div className="panel-heading"><div><h2>Area collection status</h2><p>Today’s route progress</p></div><button className="icon-button subtle-icon" aria-label="View all areas" onClick={() => onNavigate("Areas")}><Icon name="arrow" size={16} /></button></div><div className="area-list">{areas.map((area) => <div className="area-progress" key={area.name}><div className="area-progress-head"><div><span className={`area-mark area-mark-${area.color}`} /><strong>{area.name}</strong></div><span>{area.progress}%</span></div><div className="progress-track"><span className={`progress-${area.color}`} style={{ width: `${area.progress}%` }} /></div><div className="area-meta"><span><Icon name="users" size={13} /> {area.customers} customers</span><span>{area.staff}</span></div></div>)}</div><button className="text-link" onClick={() => onNavigate("Areas")}>View all collection areas <Icon name="arrow" size={14} /></button></section>
    </div>
    <div className="dashboard-grid dashboard-bottom">
      <section className="panel recent-panel"><div className="panel-heading"><div><h2>Recent activity</h2><p>Latest updates from your team</p></div><button className="text-link" onClick={() => onNavigate("Payments")}>View all <Icon name="arrow" size={14} /></button></div><div className="activity-list"><div className="activity-row"><div className="activity-icon icon-paid"><Icon name="check" size={16} /></div><div className="activity-copy"><strong>Payment received</strong><span>{customerName(payments[0]?.customerId ?? "")} · Invoice {payments[0]?.billId ?? "—"}</span></div><b>{money(payments[0]?.amount ?? 0)}</b><time>12 min ago</time></div><div className="activity-row"><div className="activity-icon icon-bill"><Icon name="receipt" size={16} /></div><div className="activity-copy"><strong>New bill generated</strong><span>{customerName(bills[0]?.customerId ?? "")} · Monthly collection</span></div><b>{money(bills[0]?.amount ?? 0)}</b><time>48 min ago</time></div><div className="activity-row"><div className="activity-icon icon-message"><Icon name="message" size={16} /></div><div className="activity-copy"><strong>WhatsApp update sent</strong><span>{deliveries[0]?.recipient ?? "Customer"} · {deliveries[0]?.template ?? "Collection update"}</span></div><b className="activity-status">Delivered</b><time>1 hr ago</time></div></div></section>
      <section className="promo-card"><span className="watermark-layer" aria-hidden="true" /><div className="promo-art"><img src="/images/truck-hero.jpg" alt="CIRCUIT collection truck driving on a clean city street" /></div><div className="promo-content"><span className="promo-tag"><Icon name="leaf" size={13} /> OUR IMPACT</span><h2>A Cleaner City<br />Together</h2><p>Every route completed is another step toward a healthier, greener community.</p><button className="promo-link" onClick={() => onNavigate("Reports")}>Explore our impact <Icon name="arrow" size={14} /></button></div><div className="promo-stat"><strong>{activeCustomers.toLocaleString()}</strong><span>active customers</span></div></section>
    </div>
  </>;
}

function BillingPage({ bills, customers, customerName, onCreate, onFilter, filter, onRecord, onToast, onPrintReceipt }: { bills: Bill[]; customers: Customer[]; customerName: (id: string) => string; onCreate: () => void; onFilter: (filter: string) => void; filter: string; onRecord: () => void; onToast: (message: string) => void; onPrintReceipt: (bill: Bill) => void }) {
  const total = bills.reduce((sum, bill) => sum + bill.amount, 0);
  const paid = bills.filter((bill) => billStatus(bill) === "Paid").reduce((sum, bill) => sum + bill.amount, 0);
  const partial = bills.filter((bill) => billStatus(bill) === "Part-paid").length;
  const overdue = bills.filter((bill) => billStatus(bill) === "Overdue");
  return <><div className="mini-stat-grid">{[{ title: "Total bills", value: String(bills.length).padStart(2, "0"), sub: money(total), icon: "receipt" as IconName }, { title: "Paid", value: String(bills.filter((bill) => billStatus(bill) === "Paid").length).padStart(2, "0"), sub: money(paid), icon: "check" as IconName }, { title: "Part-paid", value: String(partial).padStart(2, "0"), sub: "Awaiting balance", icon: "clock" as IconName }, { title: "Overdue", value: String(overdue.length).padStart(2, "0"), sub: money(overdue.reduce((sum, bill) => sum + bill.amount - bill.paidAmount, 0)), icon: "bell" as IconName }].map((item, index) => <article className="mini-stat" key={item.title}><span className={`mini-stat-icon mini-${index}`}><Icon name={item.icon} size={17} /></span><span className="mini-stat-title">{item.title}</span><strong>{item.value}</strong><small>{item.sub}</small></article>)}</div>
    <section className="panel data-panel"><div className="section-toolbar"><div><h2>Invoices</h2><p>Review and manage customer bills</p></div><Button icon="plus" onClick={onCreate}>Generate bill</Button></div><div className="table-filters"><label className="filter-search"><Icon name="search" size={16} /><input placeholder="Search invoice or customer..." onChange={(event) => onFilter(event.target.value ? (["Paid", "Part-paid", "Overdue", "Unpaid"].find((status) => status.toLowerCase().includes(event.target.value.toLowerCase())) ?? "All statuses") : "All statuses")} /></label><select aria-label="Filter invoices by status" value={filter} onChange={(event) => onFilter(event.target.value)}><option>All statuses</option><option>Paid</option><option>Part-paid</option><option>Unpaid</option><option>Overdue</option></select><button className="filter-button" onClick={() => onFilter("All statuses")}><Icon name="filter" size={16} /> Filters</button></div><div className="table-scroll"><table><thead><tr><th>Bill number</th><th>Customer</th><th>Amount</th><th>Due date</th><th>Status</th><th>Actions</th></tr></thead><tbody>{bills.map((bill) => <tr key={bill.id}><td><strong className="invoice-id">{bill.id}</strong><button className="copy-button" title="Copy invoice ID" onClick={() => { navigator.clipboard.writeText(bill.id).then(() => onToast(`Copied ${bill.id}`)).catch(() => onToast("Could not copy.")); }}><Icon name="copy" size={13} /></button><button className="copy-button" title="Print receipt" onClick={() => onPrintReceipt(bill)}><Icon name="print" size={13} /></button></td><td><div className="customer-cell compact-cell"><div className="initial-avatar">{customerName(bill.customerId).split(/\s+/).slice(0, 2).map((part) => part[0]).join("")}</div><div><strong>{customerName(bill.customerId)}</strong><span>{customers.find((customer) => customer.id === bill.customerId)?.area}</span></div></div></td><td><strong>{money(bill.amount)}</strong>{bill.paidAmount > 0 && bill.paidAmount < bill.amount && <small className="table-subtext">{money(bill.paidAmount)} paid</small>}</td><td>{new Date(`${bill.dueDate}T00:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</td><td><StatusBadge status={billStatus(bill)} /></td><td><button className="more-action" aria-label={`Actions for ${bill.id}`} onClick={onRecord}><Icon name="more" size={18} /></button></td></tr>)}</tbody></table>{bills.length === 0 && <div className="empty-state">No invoices found for this status.</div>}</div><div className="table-footer"><span>Showing <strong>{bills.length}</strong> invoices</span><div className="pagination"><button disabled>Previous</button><button className="pagination-active">1</button><button disabled>Next</button></div></div></section></>;
}

function PaymentsPage({ payments, customerName, bills, onRecord, onToast }: { payments: Payment[]; customerName: (id: string) => string; bills: Bill[]; onRecord: () => void; onToast: (message: string) => void }) {
  const collected = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const byMethod = (method: Payment["method"]) => payments.filter((payment) => payment.method === method).reduce((sum, payment) => sum + payment.amount, 0);
  return <><div className="mini-stat-grid payment-stats">{[{ title: "Total collected", value: money(collected), icon: "wallet" as IconName, color: "green" }, { title: "Cash payments", value: money(byMethod("Cash")), icon: "receipt" as IconName, color: "orange" }, { title: "Mobile money", value: money(byMethod("Mobile money")), icon: "message" as IconName, color: "lime" }, { title: "Bank transfers", value: money(byMethod("Bank transfer")), icon: "chart" as IconName, color: "blue" }].map((item) => <article className="payment-stat" key={item.title}><span className={`payment-stat-icon ${item.color}`}><Icon name={item.icon} size={17} /></span><span>{item.title}</span><strong>{item.value}</strong><small>this month</small></article>)}</div><section className="panel data-panel"><div className="section-toolbar"><div><h2>Payment history</h2><p>All recorded customer transactions</p></div><Button icon="plus" onClick={onRecord}>Record payment</Button></div><div className="table-filters"><span className="results-note"><Icon name="check" size={15} /> Payments are matched to invoices automatically</span></div><div className="table-scroll"><table><thead><tr><th>Transaction ref.</th><th>Customer</th><th>Invoice number</th><th>Amount</th><th>Payment method</th><th>Payment date</th><th>Recorded by</th></tr></thead><tbody>{payments.map((payment) => <tr key={payment.id}><td><strong className="invoice-id">{payment.id}</strong><button className="copy-button" title="Copy reference" onClick={() => { navigator.clipboard.writeText(payment.id).then(() => onToast(`Copied ${payment.id}`)).catch(() => onToast("Could not copy.")); }}><Icon name="copy" size={13} /></button></td><td>{customerName(payment.customerId)}</td><td><span className="muted-id">{bills.find((bill) => bill.id === payment.billId)?.id ?? payment.billId}</span></td><td><strong>{money(payment.amount)}</strong></td><td><span className="method-chip"><span className="method-dot" />{payment.method}</span></td><td>{new Date(`${payment.date}T00:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</td><td>{payment.recordedBy}</td></tr>)}</tbody></table>{payments.length === 0 && <div className="empty-state">No payments match your search.</div>}</div><div className="table-footer"><span><strong>{payments.length}</strong> transactions</span><div className="pagination"><button disabled>Previous</button><button className="pagination-active">1</button><button disabled>Next</button></div></div></section></>;
}

function WhatsAppPage({ customers, deliveries, template, setTemplate, recipientMode, setRecipientMode, area, setArea, customer, setCustomer, onSend, connected, templates, setTemplates, onToast }: { customers: Customer[]; deliveries: Delivery[]; template: number; setTemplate: (value: number) => void; recipientMode: string; setRecipientMode: (value: string) => void; area: string; setArea: (value: string) => void; customer: string; setCustomer: (value: string) => void; onSend: (schedule?: boolean) => void; connected: boolean; templates: { title: string; text: string }[]; setTemplates: (value: { title: string; text: string }[]) => void; onToast: (message: string) => void }) {
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newText, setNewText] = useState("");
  const preview = templates[template].text.replace("{name}", customers.find((item) => item.id === customer)?.name ?? "there").replace("{month}", "October").replace("{day}", "Wednesday, October 15");
  return <><section className="panel whatsapp-business"><span className="whatsapp-business-icon"><Icon name="message" size={18} /></span><div><span>Meta WhatsApp Business number</span><strong>{businessWhatsApp.display}</strong></div><Badge tone={connected ? "green" : "neutral"}>{connected ? "Connected" : "Not connected"}</Badge><a className="text-link" href={businessWhatsApp.link} target="_blank" rel="noreferrer">Chat <Icon name="arrow" size={14} /></a></section><div className="messaging-layout"><section className="panel template-panel"><div className="panel-heading"><div><h2>Message templates</h2><p>Choose a message to get started</p></div><Badge tone="green">{templates.length} templates</Badge></div><div className="template-list">{templates.map((item, index) => <button key={item.title} className={`template-option ${template === index ? "template-selected" : ""}`} onClick={() => setTemplate(index)}><span className="template-radio">{template === index && <i />}</span><span className="template-copy"><strong>{item.title}</strong><small>{item.text.slice(0, 72)}…</small></span><Icon name="chevron" size={16} /></button>)}</div><button className="add-template" onClick={() => setCreateOpen(true)}><Icon name="plus" size={15} /> Create a custom template</button>
        {createOpen && <Modal title="Create a custom template" onClose={() => setCreateOpen(false)}><form className="form-body" onSubmit={(event) => { event.preventDefault(); if (!newTitle.trim() || !newText.trim()) return; setTemplates([...templates, { title: newTitle.trim(), text: newText.trim() }]); setCreateOpen(false); setNewTitle(""); setNewText(""); onToast("Template saved."); }}><div className="form-grid"><Field label="Template title"><input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} required /></Field><Field label="Message text"><textarea value={newText} onChange={(e) => setNewText(e.target.value)} required rows={4} placeholder="Use {name}, {month}, {day} merge tags." /></Field></div><div className="modal-actions"><Button kind="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button><Button type="submit">Save template</Button></div></form></Modal>}</section><section className="panel composer-panel"><div className="panel-heading"><div><h2>Compose message</h2><p>Preview and send your update</p></div><span className="whatsapp-label"><Icon name="message" size={14} /> WhatsApp</span></div><div className="composer-fields"><Field label="Send to"><select value={recipientMode} onChange={(event) => setRecipientMode(event.target.value)}><option>All customers</option><option>Area customers</option><option>Selected customer</option></select></Field>{recipientMode === "Area customers" && <Field label="Collection area"><select value={area} onChange={(event) => setArea(event.target.value)}>{areas.map((item) => <option key={item.name}>{item.name}</option>)}</select></Field>}{recipientMode === "Selected customer" && <Field label="Customer"><select value={customer} onChange={(event) => setCustomer(event.target.value)}>{customers.filter((item) => item.status === "Active").map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Field>}</div><div className="preview-label">MESSAGE PREVIEW</div><div className="phone-preview"><div className="phone-top"><span className="phone-avatar">C</span><span><strong>CIRCUIT Collections</strong><small>{businessWhatsApp.display}</small></span><Icon name="more" size={16} /></div><div className="phone-chat"><div className="chat-bubble">{preview}<time>9:41 AM <Icon name="check" size={11} /></time></div></div><div className="phone-compose"><span>Message</span><div><Icon name="leaf" size={15} /><Icon name="send" size={14} /></div></div></div><div className="composer-actions"><Button kind="secondary" icon="calendar" onClick={() => onSend(true)}>Schedule send</Button><Button icon="send" onClick={() => onSend(false)}>Send now</Button></div></section></div><section className="panel data-panel delivery-panel"><div className="section-toolbar"><div><h2>Delivery log</h2><p>Track your recent messages</p></div><button className="text-link">View all <Icon name="arrow" size={14} /></button></div><div className="table-scroll"><table><thead><tr><th>Message</th><th>Recipient</th><th>Date sent</th><th>Delivery status</th></tr></thead><tbody>{deliveries.map((item) => <tr key={item.id}><td><div className="message-cell"><span className="message-table-icon"><Icon name="message" size={15} /></span><span><strong>{item.template}</strong><small>{item.id}</small></span></div></td><td>{item.recipient}</td><td>{item.date}</td><td><StatusBadge status={item.status} /></td></tr>)}</tbody></table></div></section></>;
}

function AreasPage() {
  return <section className="panel data-panel"><div className="section-toolbar"><div><h2>Route overview</h2><p>Collection coverage and team assignments</p></div><Button icon="plus" onClick={() => window.alert("Area creation is available to administrators in Settings.")}>Add area</Button></div><div className="area-table-list">{areas.map((area, index) => <article className="area-table-card" key={area.name}><div className={`area-card-icon area-card-${index}`}><Icon name="map" size={19} /></div><div className="area-card-main"><strong>{area.name}</strong><span>Collection day · {area.day}</span></div><div className="area-card-metric"><strong>{area.customers}</strong><span>customers</span></div><div className="area-card-metric"><strong>{area.staff}</strong><span>assigned staff</span></div><div className="area-card-progress"><div className="area-progress-head"><span>Collection status</span><strong>{area.progress}%</strong></div><div className="progress-track"><span className={`progress-${area.color}`} style={{ width: `${area.progress}%` }} /></div></div><StatusBadge status={area.progress > 80 ? "On track" : area.progress > 60 ? "In progress" : "Upcoming"} /></article>)}</div></section>;
}

function ReportsPage({ bills, payments, customers, outstanding, totalCollected, onExport }: { bills: Bill[]; payments: Payment[]; customers: Customer[]; outstanding: number; totalCollected: number; onExport: (format: "csv" | "excel") => void }) {
  const paidCount = bills.filter((bill) => billStatus(bill) === "Paid").length;
  return <><div className="report-actions"><span className="results-note"><Icon name="chart" size={16} /> Your monthly performance at a glance</span><div><Button kind="secondary" icon="download" onClick={() => onExport("csv")}>Export CSV</Button><Button icon="download" onClick={() => onExport("excel")}>Export Excel</Button></div></div><div className="report-grid"><section className="panel report-chart-panel"><div className="panel-heading"><div><h2>Monthly revenue</h2><p>Collections received this year</p></div><Badge tone="green">+18.4%</Badge></div><div className="revenue-total">{money(totalCollected)}<small>collected to date</small></div><div className="bar-chart">{[48, 62, 54, 74, 58, 83, 68, 91, 73, 100, 79, 86].map((height, index) => <div className="bar-column" key={index}><span style={{ height: `${height}%` }} /><small>{["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][index]}</small></div>)}</div></section><section className="panel balance-panel"><div className="panel-heading"><div><h2>Outstanding balances</h2><p>Unpaid customer invoices</p></div><span className="stat-icon stat-red"><Icon name="clock" size={17} /></span></div><strong className="balance-total">{money(outstanding)}</strong><div className="balance-breakdown"><div><span className="balance-dot red-bg" />Overdue <strong>{bills.filter((bill) => billStatus(bill) === "Overdue").length}</strong></div><div><span className="balance-dot orange-bg" />Part-paid <strong>{bills.filter((bill) => billStatus(bill) === "Part-paid").length}</strong></div><div><span className="balance-dot blue-bg" />Unpaid <strong>{bills.filter((bill) => billStatus(bill) === "Unpaid").length}</strong></div></div></section></div><div className="report-grid report-lower"><section className="panel report-area-panel"><div className="panel-heading"><div><h2>Payments by area</h2><p>Collection revenue contribution</p></div><span className="muted-caption">December 2026</span></div>{areas.map((area) => { const areaCustomers = customers.filter((customer) => customer.area === area.name).map((customer) => customer.id); const value = payments.filter((payment) => areaCustomers.includes(payment.customerId)).reduce((sum, payment) => sum + payment.amount, 0); const percent = totalCollected ? Math.round(value / totalCollected * 100) : 0; return <div className="area-revenue-row" key={area.name}><div><span className={`area-mark area-mark-${area.color}`} /><strong>{area.name}</strong><span>{percent}%</span></div><div className="progress-track"><span className={`progress-${area.color}`} style={{ width: `${percent}%` }} /></div><strong>{money(value)}</strong></div>; })}</section><section className="panel customer-stats-panel"><div className="panel-heading"><div><h2>Customer statistics</h2><p>Account health snapshot</p></div><span className="stat-icon stat-green"><Icon name="users" size={17} /></span></div><div className="customer-stat-line"><span>Active customers</span><strong>{customers.filter((customer) => customer.status === "Active").length.toLocaleString()}</strong></div><div className="customer-stat-line"><span>Residential</span><strong>{customers.filter((customer) => customer.type === "Residential").length}</strong></div><div className="customer-stat-line"><span>Commercial</span><strong>{customers.filter((customer) => customer.type === "Commercial").length}</strong></div><div className="customer-stat-line"><span>Invoices paid</span><strong>{paidCount} <small>of {bills.length}</small></strong></div></section></div></>;
}

function SettingsPage({ onSave, saved }: { onSave: () => void; saved: boolean }) {
  return <div className="settings-layout"><aside className="panel settings-nav"><button className="settings-nav-active"><Icon name="grid" size={16} /> Company profile</button><button><Icon name="leaf" size={16} /> Branding</button><button><Icon name="receipt" size={16} /> Billing setup</button><button><Icon name="bell" size={16} /> Notifications</button></aside><section className="panel settings-panel"><div className="section-toolbar"><div><h2>Company details</h2><p>These details appear on bills and customer messages.</p></div><Badge tone="green">Workspace</Badge></div><form className="form-body" onSubmit={(event) => { event.preventDefault(); onSave(); }}><div className="form-grid"><Field label="Company name"><input defaultValue="Circuit Waste Services" /></Field><Field label="Company email"><input type="email" defaultValue="hello@circuit.ng" /></Field><Field label="Phone number"><input defaultValue="+234 800 555 0100" /></Field><Field label="Currency"><select defaultValue="USD · US Dollar"><option>USD · US Dollar</option><option>EUR · Euro</option><option>GBP · British Pound</option></select></Field><Field label="Business address"><input defaultValue="18 Greenway Avenue, Lagos, Nigeria" /></Field><Field label="Billing cycle"><select defaultValue="Monthly"><option>Monthly</option><option>Weekly</option><option>Quarterly</option></select></Field></div><div className="settings-divider" /><div className="settings-option"><div><strong>Collection reminders</strong><span>Send customers an update before their scheduled collection.</span></div><label className="switch"><input type="checkbox" defaultChecked /><span /></label></div><div className="settings-option"><div><strong>Payment receipts</strong><span>Automatically notify customers when a payment is recorded.</span></div><label className="switch"><input type="checkbox" defaultChecked /><span /></label></div><div className="settings-submit"><span>{saved ? "Your changes are saved." : "Last updated October 2, 2025"}</span><Button type="submit">Save changes</Button></div></form></section></div>;
}

function UsersPage({ role, setRole, status, setStatus, onInvite }: { role: string; setRole: (value: string) => void; status: string; setStatus: (value: string) => void; onInvite: () => void }) {
  const team = [{ name: "Ada Nwosu", email: "ada@circuit.ng", role, status, initials: "AN", color: "green" }, { name: "Emeka Okafor", email: "emeka@circuit.ng", role: "Operations", status: "Active", initials: "EO", color: "orange" }, { name: "Ngozi Eze", email: "ngozi@circuit.ng", role: "Finance", status: "Active", initials: "NE", color: "blue" }, { name: "Tunde Adebayo", email: "tunde@circuit.ng", role: "Operations", status: "Invited", initials: "TA", color: "lime" }];
  return <section className="panel data-panel"><div className="section-toolbar"><div><h2>Staff accounts</h2><p>Manage your team’s access to CIRCUIT</p></div><Button icon="plus" onClick={onInvite}>Invite team member</Button></div><div className="role-notice"><span className="notice-icon"><Icon name="check" size={17} /></span><span><strong>Role-based access</strong><small>Give your team the right access to do their best work.</small></span></div><div className="table-scroll"><table><thead><tr><th>Team member</th><th>Role</th><th>Account status</th><th>Last active</th><th>Actions</th></tr></thead><tbody>{team.map((user, index) => <tr key={user.email}><td><div className="customer-cell"><div className={`initial-avatar initial-${index + 1}`}>{user.initials}</div><div><strong>{user.name}</strong><span>{user.email}</span></div></div></td><td>{index === 0 ? <select aria-label="Admin role" className="role-select" value={role} onChange={(event) => setRole(event.target.value)}><option>Admin</option><option>Finance</option><option>Operations</option></select> : user.role}</td><td>{index === 0 ? <select aria-label="Account status" className="role-select" value={status} onChange={(event) => setStatus(event.target.value)}><option>Active</option><option>Inactive</option></select> : <StatusBadge status={user.status} />}</td><td>{index === 3 ? "Invitation pending" : index === 0 ? "Just now" : "Today, 9:18 AM"}</td><td><button className="more-action" aria-label={`More actions for ${user.name}`} onClick={onInvite}><Icon name="more" size={18} /></button></td></tr>)}</tbody></table></div><div className="table-footer"><span><strong>{team.length}</strong> team members</span></div></section>;
}
