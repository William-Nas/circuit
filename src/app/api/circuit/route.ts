import { connection } from "next/server";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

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
    customers: (customers.data ?? []).map((row) => toCustomer(row as DbRow)),
    bills: (bills.data ?? []).map((row) => toBill(row as DbRow)),
    payments: (payments.data ?? []).map((row) => toPayment(row as DbRow)),
    deliveries: (deliveries.data ?? []).map((row) => toDelivery(row as DbRow)),
  });
}

export async function POST(request: Request) {
  const supabase = getClient();
  if (!supabase) {
    return Response.json({ error: "not_configured" }, { status: 503 });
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
        const recordedBy = String(body.recordedBy ?? "Admin");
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

      default:
        return bad("Unknown action.");
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected database error.";
    return Response.json({ error: message }, { status: 500 });
  }
}
