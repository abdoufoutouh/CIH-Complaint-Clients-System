import React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from "recharts";

// Professional, banking-grade palette
const palette = {
  navy: "#0b3b75",
  navySoft: "rgba(11, 59, 117, 0.15)",
  teal: "#0b9b8b",
  tealSoft: "rgba(11, 155, 139, 0.18)",
  emerald: "#16a34a",
  emeraldSoft: "rgba(22, 163, 74, 0.18)",
  cyan: "#00A3E0",
  slateGrid: "rgba(100,116,139,0.12)",
};

// Sample data (replace with API data)
const monthlyTransactions = [
  { month: "Jan", tx: 1200 },
  { month: "Feb", tx: 1900 },
  { month: "Mar", tx: 1500 },
  { month: "Apr", tx: 2300 },
  { month: "May", tx: 2100 },
  { month: "Jun", tx: 2700 },
  { month: "Jul", tx: 2450 },
  { month: "Aug", tx: 3000 },
  { month: "Sep", tx: 2890 },
  { month: "Oct", tx: 3200 },
  { month: "Nov", tx: 3100 },
  { month: "Dec", tx: 3500 },
];

const expenseCategories = [
  { name: "Food", value: 540 },
  { name: "Bills", value: 820 },
  { name: "Shopping", value: 460 },
  { name: "Transport", value: 260 },
  { name: "Health", value: 180 },
  { name: "Other", value: 220 },
];

const savingsGrowth = [
  { month: "Jan", amount: 2000 },
  { month: "Feb", amount: 2400 },
  { month: "Mar", amount: 2700 },
  { month: "Apr", amount: 3200 },
  { month: "May", amount: 3600 },
  { month: "Jun", amount: 4200 },
  { month: "Jul", amount: 4700 },
  { month: "Aug", amount: 5200 },
  { month: "Sep", amount: 5900 },
  { month: "Oct", amount: 6400 },
  { month: "Nov", amount: 7000 },
  { month: "Dec", amount: 7700 },
];

const accounts = [
  { name: "Checking", value: 45 },
  { name: "Savings", value: 35 },
  { name: "Investments", value: 20 },
];

const Card = ({ title, children }) => (
  <div className="rounded-xl border border-slate-200 bg-slate-50 shadow-sm p-4">
    <h3 className="text-slate-800 font-semibold mb-3">{title}</h3>
    <div className="h-64">
      {children}
    </div>
  </div>
);

const BankStatsDashboard = () => {
  return (
    <div className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 1) Line: Monthly transaction trends */}
        <Card title="Transaction Trends (Monthly)">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlyTransactions} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={palette.slateGrid} />
              <XAxis dataKey="month" tick={{ fill: "#334155" }} />
              <YAxis tick={{ fill: "#334155" }} />
              <Tooltip contentStyle={{ borderRadius: 10 }} />
              <Legend />
              <Line type="monotone" dataKey="tx" name="Transactions" stroke={palette.navy} strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* 2) Bar: Expense categories */}
        <Card title="Expense Categories">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={expenseCategories} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={palette.slateGrid} />
              <XAxis dataKey="name" tick={{ fill: "#334155" }} />
              <YAxis tick={{ fill: "#334155" }} />
              <Tooltip contentStyle={{ borderRadius: 10 }} />
              <Legend />
              <Bar dataKey="value" name="Amount" radius={[6, 6, 0, 0]} fill={palette.cyan} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* 3) Area: Savings growth */}
        <Card title="Savings Growth">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={savingsGrowth} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gradSavings" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={palette.emerald} stopOpacity={0.35} />
                  <stop offset="95%" stopColor={palette.emerald} stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={palette.slateGrid} />
              <XAxis dataKey="month" tick={{ fill: "#334155" }} />
              <YAxis tick={{ fill: "#334155" }} />
              <Tooltip contentStyle={{ borderRadius: 10 }} />
              <Legend />
              <Area type="monotone" dataKey="amount" name="Balance" stroke={palette.emerald} strokeWidth={2.5} fill="url(#gradSavings)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* 4) Pie: Account distribution */}
        <Card title="Account Distribution">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip contentStyle={{ borderRadius: 10 }} />
              <Legend />
              <Pie
                data={accounts}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={2}
              >
                <Cell fill={palette.navy} />
                <Cell fill={palette.teal} />
                <Cell fill={palette.emerald} />
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
};

export default BankStatsDashboard;

