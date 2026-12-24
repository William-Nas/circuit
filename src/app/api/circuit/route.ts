import { connection } from "next/server";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSessionUser } from "../../../lib/auth";

type DbRow = Record<string, unknown>;

type CustomerInput = {
  id: string;
  name: string;
  area: string;
  type: string;
  phone: string;
  email?: string;
  status?: string;
};

type BillInput = {
  id: string;
  customerId: string;
  amount: number;
  paidAmount?: number;
  dueDate: string;
};

type DeliveryInput = {
  id: string;
  template: string;
  recipient: string;
  date: string;
  status: string;
};

function getClient(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

type WhatsAppMessage = {
  phone: string;
  text: string;
};

function getWhatsAppConfig() {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const version = process.env.WHATSAPP_API_VERSION || "v27.0";
  if (!token || !phoneNumberId) return null;
  return { token, phoneNumberId, version };
}

function toWhatsAppNumber(phone: string) {
  return phone.replace(/\D/g, "");
}

async function sendWhatsAppMessage(config: { token: string; phoneNumberId: string; version: string }, message: WhatsAppMessage) {
  const to = toWhatsAppNumber(String(message?.phone ?? ""));
  const text = String(message?.text ?? "").trim();
  if (!to || !text) return { ok: false, error: "A customer has no valid phone number." };
  try {
    const response = await fetch(`https://graph.facebook.com/${config.version}/${config.phoneNumberId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to,
        type: "text",
        text: { body: text },
      }),
    });
    const result = (await response.json().catch(() => ({}))) as { error?: { message?: string } };
    if (!response.ok) {
      return { ok: false, error: String(result?.error?.message ?? `Meta rejected the message (${response.status}).`) };
    }
    return { ok: true, error: "" };
  } catch {
    return { ok: false, error: "Could not reach Meta. Check the server network." };
  }
}

function bad(message: string) {
  return Response.json({ error: message }, { status: 400 });
}

function toCustomer(row: DbRow) {
  return {
    id: String(row.id),
    name: String(row.name ?? ""),
    area: String(row.area ?? ""),
    type: row.type === "Commercial" ? "Commercial" : "Residential",
    phone: String(row.phone ?? ""),
    status: row.status === "Inactive" ? "Inactive" : "Active",
    email: String(row.email ?? ""),
  };
}

function toBill(row: DbRow) {
  return {
    id: String(row.id),
    customerId: String(row.customer_id ?? ""),
    amount: Number(row.amount ?? 0),
    paidAmount: Number(row.paid_amount ?? 0),
    dueDate: String(row.due_date ?? "").slice(0, 10),
    createdAt: String(row.created_at ?? "").slice(0, 10),
  };
}

function toPayment(row: DbRow) {
  return {
    id: String(row.id),
    customerId: String(row.customer_id ?? ""),
    billId: String(row.bill_id ?? ""),
    amount: Number(row.amount ?? 0),
    method: String(row.method ?? ""),
    date: String(row.date ?? "").slice(0, 10),
    recordedBy: String(row.recorded_by ?? ""),
  };
}

function toDelivery(row: DbRow) {
  return {
    id: String(row.id),
    template: String(row.template ?? ""),
    recipient: String(row.recipient ?? ""),
    date: String(row.date ?? ""),
    status: String(row.status ?? ""),
  };
}

export async function GET() {
  await connection();
  const supabase = getClient();
  if (!supabase) {
    return Response.json({ error: "not_configured" }, { status: 503 });
  }

  const user = await getSessionUser();
  if (!user) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  if (user.role === "client") {
    // Clients get only their own customer record, bills and payments.
    const { data: matches, error: customerError } = await supabase
      .from("customers")
      .select("*")
      .ilike("email", user.email);
    if (customerError) {
      return Response.json({ error: customerError.message }, { status: 500 });
    }
    const own = (matches ?? [])[0] as DbRow | undefined;
    if (!own) {
      return Response.json({ role: "client", customers: [], bills: [], payments: [], deliveries: [], whatsapp: { connected: false } });
    }
    const ownId = String(own.id);
    const [ownBills, ownPayments] = await Promise.all([
      supabase.from("bills").select("*").eq("customer_id", ownId).order("created_at", { ascending: false }),
      supabase.from("payments").select("*").eq("customer_id", ownId).order("date", { ascending: false }).order("created_at", { ascending: false }),
    ]);
    const ownError = ownBills.error ?? ownPayments.error;
    if (ownError) {
      return Response.json({ error: ownError.message }, { status: 500 });
    }
    return Response.json({
      role: "client",
      customers: [toCustomer(own)],
      bills: (ownBills.data ?? []).map((row) => toBill(row as DbRow)),
      payments: (ownPayments.data ?? []).map((row) => toPayment(row as DbRow)),
      deliveries: [],
      whatsapp: { connected: false },
    });
  }

  const [customers, bills, payments, deliveries] = await Promise.all([
    supabase.from("customers").select("*").order("id", { ascending: true }),
    supabase.from("bills").select("*").order("created_at", { ascending: false }),
    supabase.from("payments").select("*").order("date", { ascending: false }).order("created_at", { ascending: false }),
    supabase.from("deliveries").select("*").order("created_at", { ascending: false }),
  ]);

  const error = customers.error ?? bills.error ?? payments.error ?? deliveries.error;
  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({
    role: "staff",
    customers: (customers.data ?? []).map((row) => toCustomer(row as DbRow)),
    bills: (bills.data ?? []).map((row) => toBill(row as DbRow)),
    payments: (payments.data ?? []).map((row) => toPayment(row as DbRow)),
    deliveries: (deliveries.data ?? []).map((row) => toDelivery(row as DbRow)),
    whatsapp: { connected: Boolean(getWhatsAppConfig()) },
  });
}

export async function POST(request: Request) {
  const supabase = getClient();
  if (!supabase) {
    return Response.json({ error: "not_configured" }, { status: 503 });
  }

  const user = await getSessionUser();
  if (!user) {
    return Response.json({ error: "Please log in to continue." }, { status: 401 });
  }
  if (user.role !== "staff") {
    return Response.json({ error: "Staff access is required for this action." }, { status: 403 });
  }

  let body: { action?: string; [key: string]: unknown };
  try {
    body = await request.json();
  } catch {
    return bad("Invalid request body.");
  }

  try {
    switch (body.action) {
      case "saveCustomer": {
        const customer = body.customer as CustomerInput | undefined;
        if (!customer?.id || !customer.name?.trim() || !customer.phone?.trim()) {
          return bad("Customer id, name and phone are required.");
        }
        const { data, error } = await supabase
          .from("customers")
          .upsert({
            id: customer.id,
            name: customer.name.trim(),
            area: customer.area,
            type: customer.type === "Commercial" ? "Commercial" : "Residential",
            phone: customer.phone.trim(),
            email: (customer.email ?? "").trim(),
            status: customer.status === "Inactive" ? "Inactive" : "Active",
          })
          .select()
          .single();
        if (error) throw error;
        return Response.json({ customer: toCustomer(data as DbRow) });
      }

      case "toggleCustomer": {
        const id = String(body.id ?? "");
        const status = body.status === "Inactive" ? "Inactive" : "Active";
        if (!id) return bad("Customer id is required.");
        const { data, error } = await supabase
          .from("customers")
          .update({ status })
          .eq("id", id)
          .select()
          .single();
        if (error) throw error;
        return Response.json({ customer: toCustomer(data as DbRow) });
      }

      case "createBill": {
        const bill = body.bill as BillInput | undefined;
        const amount = Number(bill?.amount);
        if (!bill?.id || !bill.customerId || !bill.dueDate || !Number.isFinite(amount) || amount <= 0) {
          return bad("Invoice id, customer, amount and due date are required.");
        }
        const { data, error } = await supabase
          .from("bills")
          .insert({
            id: bill.id,
            customer_id: bill.customerId,
            amount,
            paid_amount: 0,
            due_date: bill.dueDate,
          })
          .select()
          .single();
        if (error) throw error;
        return Response.json({ bill: toBill(data as DbRow) });
      }

      case "recordPayment": {
        const billId = String(body.billId ?? "");
        const amount = Number(body.amount);
        const method = String(body.method ?? "");
        const recordedBy = user.name || String(body.recordedBy ?? "Admin");
        if (!billId) return bad("Invoice is required.");
        if (!Number.isFinite(amount) || amount <= 0) return bad("Enter a payment amount.");
        if (!["Cash", "Mobile money", "Bank transfer"].includes(method)) return bad("Unknown payment method.");
        const { data, error } = await supabase.rpc("record_payment", {
          p_bill_id: billId,
          p_amount: amount,
          p_method: method,
          p_recorded_by: recordedBy,
        });
        if (error) return bad(error.message);
        const result = data as { payment: DbRow; bill: DbRow };
        return Response.json({
          payment: toPayment(result.payment),
          bill: toBill(result.bill),
        });
      }

      case "createDelivery": {
        const delivery = body.delivery as DeliveryInput | undefined;
        if (!delivery?.id || !delivery.template || !delivery.recipient) {
          return bad("Message id, template and recipient are required.");
        }
        const { data, error } = await supabase
          .from("deliveries")
          .insert({
            id: delivery.id,
            template: delivery.template,
            recipient: delivery.recipient,
            date: delivery.date,
            status: delivery.status,
          })
          .select()
          .single();
        if (error) throw error;
        return Response.json({ delivery: toDelivery(data as DbRow) });
      }

      case "sendWhatsApp": {
        const delivery = body.delivery as DeliveryInput | undefined;
        const messages = Array.isArray(body.messages) ? (body.messages as WhatsAppMessage[]) : [];
        if (!delivery?.id || !delivery.template || !delivery.recipient) {
          return bad("Message id, template and recipient are required.");
        }
        if (messages.length === 0) {
          return bad("Choose at least one active customer with a WhatsApp number.");
        }
        const config = getWhatsAppConfig();
        let sent = 0;
        let error = "";
        if (config) {
          for (const message of messages) {
            const result = await sendWhatsAppMessage(config, message);
            if (result.ok) sent += 1;
            else if (!error) error = result.error;
          }
          if (sent === 0) {
            return Response.json({ error: error || "Meta did not send the message.", sent: 0, failed: messages.length, configured: true }, { status: 502 });
          }
        }
        const { data, error: dbError } = await supabase
          .from("deliveries")
          .insert({
            id: delivery.id,
            template: delivery.template,
            recipient: delivery.recipient,
            date: delivery.date,
            status: config ? "Sent" : delivery.status,
          })
          .select()
          .single();
        if (dbError) throw dbError;
        return Response.json({
          delivery: toDelivery(data as DbRow),
          sent,
          failed: messages.length - sent,
          configured: Boolean(config),
          error: error || undefined,
        });
      }

      default:
        return bad("Unknown action.");
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected database error.";
    return Response.json({ error: message }, { status: 500 });
  }
}
