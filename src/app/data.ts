export type Customer = {
  id: string;
  name: string;
  area: string;
  type: "Residential" | "Commercial";
  phone: string;
  status: "Active" | "Inactive";
  email: string;
};

export type Bill = {
  id: string;
  customerId: string;
  amount: number;
  paidAmount: number;
  dueDate: string;
  createdAt: string;
};

export type Payment = {
  id: string;
  customerId: string;
  billId: string;
  amount: number;
  method: "Cash" | "Mobile money" | "Bank transfer";
  date: string;
  recordedBy: string;
};

export type Delivery = {
  id: string;
  template: string;
  recipient: string;
  date: string;
  status: "Delivered" | "Sent" | "Scheduled";
};

export const initialCustomers: Customer[] = [
  { id: "CUS-2401", name: "Amara Okafor", area: "Central Area", type: "Residential", phone: "+234 803 555 0184", status: "Active", email: "amara.okafor@email.com" },
  { id: "CUS-2402", name: "Greenleaf Café", area: "East Route", type: "Commercial", phone: "+234 803 555 0217", status: "Active", email: "hello@greenleaf.cafe" },
  { id: "CUS-2403", name: "Daniel Mensah", area: "West Route", type: "Residential", phone: "+234 803 555 0342", status: "Active", email: "daniel.mensah@email.com" },
  { id: "CUS-2404", name: "Harbour View Apartments", area: "Central Area", type: "Commercial", phone: "+234 803 555 0429", status: "Active", email: "facilities@harbourview.ng" },
  { id: "CUS-2405", name: "Fatima Bello", area: "North Zone", type: "Residential", phone: "+234 803 555 0573", status: "Active", email: "fatima.bello@email.com" },
  { id: "CUS-2406", name: "The Daily Basket", area: "East Route", type: "Commercial", phone: "+234 803 555 0621", status: "Active", email: "team@dailybasket.ng" },
  { id: "CUS-2407", name: "Chidi Nwosu", area: "West Route", type: "Residential", phone: "+234 803 555 0788", status: "Inactive", email: "chidi.nwosu@email.com" },
  { id: "CUS-2408", name: "Palm Court Hotel", area: "North Zone", type: "Commercial", phone: "+234 803 555 0864", status: "Active", email: "ops@palmcourthotel.ng" },
];

export const initialBills: Bill[] = [
  { id: "INV-2026-1001", customerId: "CUS-2401", amount: 25, paidAmount: 25, dueDate: "2026-12-18", createdAt: "2026-12-01" },
  { id: "INV-2026-1002", customerId: "CUS-2402", amount: 85, paidAmount: 40, dueDate: "2026-12-18", createdAt: "2026-12-01" },
  { id: "INV-2026-1003", customerId: "CUS-2403", amount: 25, paidAmount: 0, dueDate: "2026-12-19", createdAt: "2026-12-02" },
  { id: "INV-2026-1004", customerId: "CUS-2404", amount: 150, paidAmount: 150, dueDate: "2026-12-18", createdAt: "2026-12-02" },
  { id: "INV-2026-1005", customerId: "CUS-2405", amount: 25, paidAmount: 0, dueDate: "2026-12-10", createdAt: "2026-12-01" },
  { id: "INV-2026-1006", customerId: "CUS-2406", amount: 60, paidAmount: 60, dueDate: "2026-12-20", createdAt: "2026-12-03" },
  { id: "INV-2026-1007", customerId: "CUS-2408", amount: 180, paidAmount: 90, dueDate: "2026-12-21", createdAt: "2026-12-03" },
];

export const initialPayments: Payment[] = [
  { id: "TXN-59018", customerId: "CUS-2404", billId: "INV-2026-1004", amount: 150, method: "Bank transfer", date: "2026-12-18", recordedBy: "Ada N." },
  { id: "TXN-59017", customerId: "CUS-2401", billId: "INV-2026-1001", amount: 25, method: "Mobile money", date: "2026-12-17", recordedBy: "Ada N." },
  { id: "TXN-59016", customerId: "CUS-2406", billId: "INV-2026-1006", amount: 60, method: "Cash", date: "2026-12-16", recordedBy: "Emeka O." },
  { id: "TXN-59015", customerId: "CUS-2402", billId: "INV-2026-1002", amount: 40, method: "Mobile money", date: "2026-12-15", recordedBy: "Ada N." },
  { id: "TXN-59014", customerId: "CUS-2408", billId: "INV-2026-1007", amount: 90, method: "Bank transfer", date: "2026-12-14", recordedBy: "Emeka O." },
];

export const initialDeliveries: Delivery[] = [
  { id: "MSG-1094", template: "Bills are ready", recipient: "Greenleaf Café", date: "Today, 9:42 AM", status: "Delivered" },
  { id: "MSG-1093", template: "Collection is coming", recipient: "Central Area · 84 customers", date: "Today, 8:15 AM", status: "Delivered" },
  { id: "MSG-1092", template: "Bill is due in 5 days", recipient: "Amara Okafor", date: "Yesterday, 4:30 PM", status: "Sent" },
];

export const areas = [
  { name: "Central Area", day: "Monday & Thursday", customers: 840, staff: "Team Alpha", progress: 100, color: "green" },
  { name: "East Route", day: "Tuesday & Friday", customers: 620, staff: "Team Bravo", progress: 85, color: "green" },
  { name: "West Route", day: "Wednesday & Saturday", customers: 540, staff: "Team Charlie", progress: 70, color: "orange" },
  { name: "North Zone", day: "Monday & Friday", customers: 480, staff: "Team Delta", progress: 50, color: "red" },
];

const DEMO_TODAY = "2026-12-18";

export function billStatus(bill: Bill) {
  if (bill.paidAmount >= bill.amount) return "Paid";
  if (bill.paidAmount > 0) return "Part-paid";
  if (bill.dueDate < DEMO_TODAY) return "Overdue";
  if (bill.paidAmount === 0 && bill.dueDate === DEMO_TODAY) return "Overdue";
  return "Unpaid";
}

export function money(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}
