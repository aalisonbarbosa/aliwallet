"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

interface FormState {
  title: string;
  amount: string;
  type: "INCOME" | "EXPENSE";
  categoryId: string;
  date: string;
  description: string;
}

interface TransactionFormProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: {
    title: string;
    amount: number;
    type: "INCOME" | "EXPENSE";
    categoryId: string;
    date: string;
    description?: string;
  }) => Promise<void>;
  transaction?: Transaction | null;
}

const EMPTY_FORM: FormState = {
  title: "",
  amount: "",
  type: "EXPENSE",
  categoryId: "",
  date: new Date().toISOString().split("T")[0],
  description: "",
};

export default function TransactionForm({
  open,
  onClose,
  onSave,
  transaction,
}: TransactionFormProps) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await api.get<Category[]>("/categories");
      return res.data;
    },
  });

  useEffect(() => {
    if (transaction) {
      setForm({
        title: transaction.title,
        amount: String(transaction.amount),
        type: transaction.type,
        categoryId: transaction.categoryId,
        date: transaction.date.split("T")[0],
        description: transaction.description ?? "",
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [transaction, open]);

  const filteredCategories = categories.filter(
    (c: Category) => c.type === form.type,
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await onSave({
      title: form.title,
      amount: parseFloat(form.amount),
      type: form.type,
      categoryId: form.categoryId,
      date: new Date(form.date).toISOString(),
      description: form.description || undefined,
    });
    setSaving(false);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle>
            {transaction ? "Editar Transação" : "Nova Transação"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-2 bg-secondary rounded-xl p-1">
            {(["EXPENSE", "INCOME"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() =>
                  setForm((f) => ({ ...f, type: t, categoryId: "" }))
                }
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                  form.type === t
                    ? t === "INCOME"
                      ? "bg-emerald-500 text-white shadow"
                      : "bg-red-500 text-white shadow"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t === "INCOME" ? "Receita" : "Despesa"}
              </button>
            ))}
          </div>

          <div>
            <Label>Título</Label>
            <Input
              value={form.title}
              onChange={(e) =>
                setForm((f) => ({ ...f, title: e.target.value }))
              }
              placeholder="Ex: Mercado, Salário..."
              className="rounded-xl mt-1.5"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Valor (R$)</Label>
              <Input
                type="number"
                step="0.01"
                min="0.01"
                value={form.amount}
                onChange={(e) =>
                  setForm((f) => ({ ...f, amount: e.target.value }))
                }
                placeholder="0,00"
                className="rounded-xl mt-1.5"
                required
              />
            </div>
            <div>
              <Label>Data</Label>
              <Input
                type="date"
                value={form.date}
                onChange={(e) =>
                  setForm((f) => ({ ...f, date: e.target.value }))
                }
                className="rounded-xl mt-1.5"
                required
              />
            </div>
          </div>

          <div>
            <Label>Categoria</Label>
            <Select
              value={form.categoryId}
              onValueChange={(v) => setForm((f) => ({ ...f, categoryId: v }))}
              required
            >
              <SelectTrigger className="rounded-xl mt-1.5">
                <SelectValue placeholder="Selecione..." />
              </SelectTrigger>
              <SelectContent>
                {filteredCategories.map((c: Category) => (
                  <SelectItem key={c.id} value={c.id}>
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: c.color }}
                      />
                      {c.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Descrição (opcional)</Label>
            <Input
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              placeholder="Observações..."
              className="rounded-xl mt-1.5"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 rounded-xl"
              disabled={saving}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1 rounded-xl"
              disabled={saving}
            >
              {saving ? "Salvando..." : "Salvar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
