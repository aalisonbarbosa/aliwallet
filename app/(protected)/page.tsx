"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { format, parseISO, startOfMonth, endOfMonth } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";

interface Category {
  id: string;
  name: string;
  color: string;
  type: "INCOME" | "EXPENSE";
}

interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: "INCOME" | "EXPENSE";
  date: string;
  categoryId: string;
  description?: string | null;
}

interface TooltipProps {
  active?: boolean;
  payload?: { color: string; name: string; value: number }[];
  label?: string;
}

const fmt = (v: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
    v,
  );

function CustomTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-2xl p-3 shadow-xl text-xs">
      <p className="font-semibold mb-2 text-foreground capitalize">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="font-medium">
          {p.name}: {fmt(p.value)}
        </p>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const { data: transactions = [], isLoading: loadingTx } = useQuery<
    Transaction[]
  >({
    queryKey: ["transactions"],
    queryFn: async () => {
      const { data } = await api.get<Transaction[]>("/transactions");
      return data;
    },
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data } = await api.get<Category[]>("/categories");
      return data;
    },
  });

  const categoryMap = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.id, c])),
    [categories],
  );

  const now = new Date();

  const monthTxs = useMemo(() => {
    const ms = startOfMonth(now);
    const me = endOfMonth(now);
    return transactions.filter((t) => {
      const d = parseISO(t.date);
      return d >= ms && d <= me;
    });
  }, [transactions]);

  const income = useMemo(
    () =>
      monthTxs
        .filter((t) => t.type === "INCOME")
        .reduce((s, t) => s + Number(t.amount), 0),
    [monthTxs],
  );

  const expense = useMemo(
    () =>
      monthTxs
        .filter((t) => t.type === "EXPENSE")
        .reduce((s, t) => s + Number(t.amount), 0),
    [monthTxs],
  );

  const balance = income - expense;

  const chartData = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
      const ms = startOfMonth(d);
      const me = endOfMonth(d);
      const mTxs = transactions.filter((t) => {
        const td = parseISO(t.date);
        return td >= ms && td <= me;
      });
      return {
        month: format(d, "MMM", { locale: ptBR }),
        Receitas: mTxs
          .filter((t) => t.type === "INCOME")
          .reduce((s, t) => s + t.amount, 0),
        Despesas: mTxs
          .filter((t) => t.type === "EXPENSE")
          .reduce((s, t) => s + t.amount, 0),
      };
    });
  }, [transactions]);

  const recent = transactions.slice(0, 6);

  if (loadingTx) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Hero balance card */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-indigo-600 via-violet-600 to-purple-700 p-7 text-white shadow-2xl shadow-indigo-500/25">
        <div className="absolute -top-12 -right-12 w-56 h-56 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-16 -left-8 w-48 h-48 bg-violet-500/30 rounded-full blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-start justify-between mb-6">
            <div>
              <p className="text-white/60 text-sm font-medium uppercase tracking-wider mb-1">
                Saldo do Mês
              </p>
              <p
                className={cn(
                  "text-4xl font-bold tracking-tight",
                  balance < 0 ? "text-red-300" : "text-white",
                )}
              >
                {fmt(balance)}
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center">
              <Wallet className="w-6 h-6 text-white" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/20">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-emerald-400/20 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-emerald-300" />
              </div>
              <div>
                <p className="text-white/50 text-xs">Receitas</p>
                <p className="text-white font-semibold text-sm">
                  {fmt(income)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-red-400/20 flex items-center justify-center">
                <TrendingDown className="w-4 h-4 text-red-300" />
              </div>
              <div>
                <p className="text-white/50 text-xs">Despesas</p>
                <p className="text-white font-semibold text-sm">
                  {fmt(expense)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-card border border-border rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-semibold text-foreground">
              Fluxo dos Últimos 6 Meses
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Receitas vs Despesas
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
              Receitas
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block" />
              Despesas
            </span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart
            data={chartData}
            margin={{ top: 4, right: 4, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="income" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="expense" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="hsl(var(--border))"
              vertical={false}
            />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => `R$${v}`}
              width={60}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="Receitas"
              stroke="#10b981"
              strokeWidth={2.5}
              fill="url(#income)"
              dot={false}
              activeDot={{ r: 5, fill: "#10b981" }}
            />
            <Area
              type="monotone"
              dataKey="Despesas"
              stroke="#6366f1"
              strokeWidth={2.5}
              fill="url(#expense)"
              dot={false}
              activeDot={{ r: 5, fill: "#6366f1" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Recent transactions */}
      <div className="bg-card border border-border rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-foreground">Últimas Transações</h2>
          <a
            href="/transactions"
            className="text-xs text-primary font-medium hover:underline"
          >
            Ver todas →
          </a>
        </div>

        {recent.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-3">
              <ArrowUpRight className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground text-sm">
              Nenhuma transação ainda.
            </p>
            <p className="text-muted-foreground/60 text-xs mt-1">
              Comece registrando sua primeira!
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {recent.map((t) => {
              const category = categoryMap[t.categoryId];
              return (
                <div
                  key={t.id}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                        t.type === "INCOME"
                          ? "bg-emerald-500/10"
                          : "bg-red-500/10",
                      )}
                    >
                      {t.type === "INCOME" ? (
                        <ArrowUpRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <ArrowDownRight className="w-4 h-4 text-red-500 dark:text-red-400" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground leading-tight">
                        {t.title}
                      </p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        {category && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground">
                            <span
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: category.color }}
                            />
                            {category.name}
                          </span>
                        )}
                        <span className="text-xs text-muted-foreground">
                          {format(parseISO(t.date), "dd MMM", { locale: ptBR })}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "text-sm font-bold",
                      t.type === "INCOME"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-red-500 dark:text-red-400",
                    )}
                  >
                    {t.type === "INCOME" ? "+" : "−"}
                    {fmt(t.amount)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
