"use client";

import { useEffect, useState } from "react";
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

type CategoryType = "INCOME" | "EXPENSE";

export interface Category {
  id?: string;
  name: string;
  color: string;
  type: CategoryType;
}

interface CategoryFormProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: Category) => Promise<void>;
  category?: Category | null;
}

const EMPTY: Category = {
  name: "",
  color: "#6366f1",
  type: "EXPENSE",
};

export default function CategoryForm({
  open,
  onClose,
  onSave,
  category,
}: CategoryFormProps) {
  const [form, setForm] = useState<Category>(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(category ?? EMPTY);
  }, [category, open]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-sm rounded-2xl">
        <DialogHeader>
          <DialogTitle>
            {category ? "Editar Categoria" : "Nova Categoria"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Nome</Label>
            <Input
              value={form.name}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="Ex: Alimentação"
              className="rounded-xl mt-1.5"
              required
            />
          </div>

          <div>
            <Label>Cor</Label>
            <div className="flex items-center gap-3 mt-1.5">
              <Input
                type="color"
                value={form.color}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, color: e.target.value }))
                }
                className="w-12 h-10 p-1 rounded-xl cursor-pointer"
              />
              <span className="text-sm text-muted-foreground font-mono">
                {form.color}
              </span>
            </div>
          </div>

          <div>
            <Label>Tipo</Label>
            <Select
              value={form.type}
              onValueChange={(value: CategoryType) =>
                setForm((prev) => ({ ...prev, type: value }))
              }
            >
              <SelectTrigger className="rounded-xl mt-1.5">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="INCOME">Receita</SelectItem>
                <SelectItem value="EXPENSE">Despesa</SelectItem>
              </SelectContent>
            </Select>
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
