// Demo data for the ChartCard stories. Not exported from the package.
import type { ChartCategory, ChartSeries } from "./_engine/types";

export const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
export const compact = (n: number) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
export const count = (n: number) => new Intl.NumberFormat("en-US").format(n);

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const monthCats = (n = 12): ChartCategory[] => months.slice(0, n).map((m, i) => ({ id: m.toLowerCase(), label: String(i + 1).padStart(2, "0"), long: `${m} 2026` }));

export const columns = [128, 137, 122, 112, 126, 150, 129, 114, 129, 141].map((v, i) => ({ id: `c${i}`, label: String(i + 1).padStart(2, "0"), long: `${months[i]} 2026`, value: v * 1000 }));
export const columnsGaps = columns.map((c, i) => (i === 3 ? { ...c, value: null } : c));
export const columnsNegative = columns.map((c, i) => ({ ...c, value: (c.value ?? 0) - (i % 3 === 1 ? 140000 : 100000) }));

export const bins = [32, 44, 70, 64, 60, 64, 64, 54, 26, 54, 26, 58].map((v, i) => ({ id: `b${i}`, label: String(10 + i * 5), long: `${10 + i * 5}–${15 + i * 5} min`, value: v }));

const cats6: ChartCategory[] = ["100", "200", "300", "400", "500", "600"].map((l, i) => ({ id: `g${i}`, label: l, long: `Region ${i + 1}` }));
export const groupedCats = cats6;
export const grouped: ChartSeries[] = [
  { id: "web", name: "Web", values: [62, 30, 24, 80, 78, 22] },
  { id: "app", name: "App", values: [74, 34, 30, 88, 84, 26] },
  { id: "store", name: "Store", values: [90, 78, 38, 106, 98, 32] },
];
export const weekCats: ChartCategory[] = ["Mon", "Tue", "Wed", "Thu", "Fri"].map((d) => ({ id: d.toLowerCase(), label: d, long: d }));
export const groupedWeek: ChartSeries[] = [
  { id: "web", name: "Web", values: [96, 94, 50, 96, 74] },
  { id: "app", name: "App", values: [74, 86, 46, 44, 70] },
  { id: "store", name: "Store", values: [62, 80, 34, 26, 64] },
];

export const stackCats = monthCats(12);
export const stacked: ChartSeries[] = [
  { id: "subs", name: "Subscriptions", values: [40, 52, 58, 44, 46, 42, 38, 60, 34, 48, 56, 62] },
  { id: "services", name: "Services", values: [18, 22, 20, 16, 15, 17, 14, 24, 12, 19, 21, 20] },
  { id: "one-off", name: "One-off", values: [10, 14, 12, 8, 9, 11, 7, 16, 6, 12, 14, 11] },
];

export const comboCats = monthCats(10);
export const comboBars: ChartSeries = { id: "actual", name: "Revenue", values: [82, 96, 88, 104, 118, 110, 126, 120, 134, 142], tone: 1 };
export const comboLines: ChartSeries[] = [{ id: "plan", name: "Plan", values: [90, 92, 96, 100, 106, 112, 118, 124, 130, 136], tone: 3 }];

export const progressRows = ["10", "20", "30", "40", "50", "60", "70", "80"].map((l, i) => ({ id: `r${i}`, label: l, long: `Week ${l}`, value: [12, 10, 9, 11, 52, 71, 10, 38][i] }));

export const cityRows = [
  { id: "la", label: "Los Angeles", values: ["$20,030", "$50,331", "$270,120"] },
  { id: "ny", label: "New York", values: ["$18,782", "$40,795", "$210,650"] },
  { id: "to", label: "Toronto", values: ["$14,221", "$30,123", "$200,080"] },
];
export const cityRows1 = cityRows.map((r) => ({ ...r, values: [r.values[2]] }));

export const kpi3 = [
  { id: "w", label: "Weekly", value: "$2,197", delta: 0.196, compare: "Compared to $1,340 last week" },
  { id: "m", label: "Monthly", value: "$8,903", delta: 0.019, compare: "Compared to $5,441 last month" },
  { id: "y", label: "Yearly", value: "$98,134", delta: 0.22, compare: "Compared to $76,330 last year" },
];
export const kpi2 = [
  { id: "m", label: "Monthly", value: "$8,097", delta: 0.196, compare: "44,214 USD", tone: 1 as const },
  { id: "y", label: "Yearly", value: "$312,134", delta: 0.025, compare: "301,002 USD", tone: 3 as const },
];
export const kpi1 = [{ id: "m", label: "This month", value: "$141,920", delta: -0.034, compare: "Compared to $146,900 in September" }];
