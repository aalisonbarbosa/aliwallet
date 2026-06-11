"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Plus,
  Pencil,
  Trash2,
  ArrowUpRight,
  ArrowDownRight,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import TransactionForm from "@/components/transaction-form";
import DeleteDialog from "@/components/delete-dialog";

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

interface FormData {
  title: string;
  amount: number;
  type: "INCOME" | "EXPENSE";
  categoryId: string;
  date: string;
  description?: string;
}

const fmt = (v: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
    v,
  );

export default function Transactions() {
  const queryClient = useQueryClient();

  const [filter, setFilter] = useState<"todas" | "receita" | "despesa">(
    "todas",
  );
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [deleting, setDeleting] = useState<Transaction | null>(null);

  const { data: transactions = [], isLoading } = useQuery<Transaction[]>({
    queryKey: ["transactions"],
    queryFn: async () => {
      const res = await api.get<Transaction[]>("/transactions");
      return res.data;
    },
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await api.get<Category[]>("/categories");
      return res.data;
    },
  });

  const categoryMap = useMemo(
    () => Object.fromEntries(categories.map((c: Category) => [c.id, c])),
    [categories],
  );

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["transactions"] });

  const createMutation = useMutation({
    mutationFn: (data: FormData) => api.post("/transactions", data),
    onSuccess: invalidate,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<FormData> }) =>
      api.put(`/transactions/${id}`, data),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/transactions/${id}`),
    onSuccess: invalidate,
  });

  const handleSave = async (data: FormData) => {
    if (editing) {
      await updateMutation.mutateAsync({ id: editing.id, data });
    } else {
      await createMutation.mutateAsync(data);
    }
  };

  const handleDelete = async () => {
    if (deleting) {
      await deleteMutation.mutateAsync(deleting.id);
      setDeleting(null);
    }
  };

  const filtered = useMemo(() => {
    return transactions.filter((t: Transaction) => {
      const matchesType =
        filter === "todas" ||
        (filter === "receita" && t.type === "INCOME") ||
        (filter === "despesa" && t.type === "EXPENSE");

      const term = search.toLowerCase();
      const categoryName = categoryMap[t.categoryId]?.name ?? "";
      const matchesSearch =
        !term ||
        t.title.toLowerCase().includes(term) ||
        categoryName.toLowerCase().includes(term) ||
        (t.description ?? "").toLowerCase().includes(term);

      return matchesType && matchesSearch;
    });
  }, [transactions, filter, search, categoryMap]);

  const totalIncome = useMemo(
    () =>
      transactions
        .filter((t: Transaction) => t.type === "INCOME")
        .reduce((s: number, t: Transaction) => s + Number(t.amount), 0),
    [transactions],
  );

  const totalExpense = useMemo(
    () =>
      transactions
        .filter((t: Transaction) => t.type === "EXPENSE")
        .reduce((s: number, t: Transaction) => s + Number(t.amount), 0),
    [transactions],
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Transações</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {filtered.length} registro(s) encontrado(s)
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
          className="rounded-xl gap-2 shadow-lg shadow-primary/20"
        >
          <Plus className="w-4 h-4" />
          Nova
        </Button>
      </div>

      {filter === "todas" && (
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-emerald-500/8 dark:bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4">
            <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium mb-1">
              Total de Receitas
            </p>
            <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
              {fmt(totalIncome)}
            </p>
          </div>
          <div className="bg-red-500/8 dark:bg-red-500/10 border border-red-500/20 rounded-2xl p-4">
            <p className="text-xs text-red-700 dark:text-red-400 font-medium mb-1">
              Total de Despesas
            </p>
            <p className="text-xl font-bold text-red-600 dark:text-red-400">
              {fmt(totalExpense)}
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar transações..."
            className="pl-9 rounded-xl bg-card border-border"
          />
        </div>
        <div className="flex gap-1.5 bg-secondary rounded-xl p-1">
          {(
            [
              { value: "todas", label: "Todas" },
              { value: "receita", label: "Receitas" },
              { value: "despesa", label: "Despesas" },
            ] as const
          ).map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={cn(
                "px-4 py-1.5 rounded-lg text-sm font-medium transition-all",
                filter === f.value
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-3">
              <Search className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground text-sm font-medium">
              Nenhuma transação encontrada
            </p>
            <p className="text-muted-foreground/60 text-xs mt-1">
              Tente ajustar o filtro ou busca
            </p>
          </div>
        ) : (
          <div>
            {filtered.map((t: Transaction, idx: number) => {
              const category = categoryMap[t.categoryId];
              return (
                <div
                  key={t.id}
                  className={cn(
                    "flex items-center justify-between px-5 py-4 hover:bg-muted/40 transition-colors group",
                    idx !== filtered.length - 1 && "border-b border-border",
                  )}
                >
                  <div className="flex items-center gap-4 min-w-0">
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
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {t.title}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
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
                          {format(parseISO(t.date), "dd 'de' MMM", {
                            locale: ptBR,
                          })}
                        </span>
                      </div>
                      {t.description && (
                        <p className="text-xs text-muted-foreground/70 truncate mt-0.5">
                          {t.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 ml-3">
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
                    <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => {
                          setEditing(t);
                          setFormOpen(true);
                        }}
                        className="w-8 h-8 rounded-lg hover:bg-accent flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleting(t)}
                        className="w-8 h-8 rounded-lg hover:bg-destructive/10 flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <TransactionForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSave={handleSave}
        transaction={editing}
      />

      <DeleteDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Excluir transação"
        description={`Deseja excluir "${deleting?.title}"? Essa ação não pode ser desfeita.`}
      />
    </div>
  );
}
