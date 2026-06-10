"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Briefcase, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import CategoryForm, { Category } from "@/components/category-form";
import DeleteDialog from "@/components/delete-dialog";
import { api } from "@/lib/api";

export default function Categories() {
  const queryClient = useQueryClient();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);

  const { data: categories = [], isLoading } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data } = await api.get<Category[]>("/categories");
      return data;
    },
  });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["categories"] });

  const saveMutation = useMutation({
    mutationFn: async (categoryData: Category) => {
      if (editing?.id) {
        await api.put(`/categories/${editing.id}`, {
          name: categoryData.name,
          color: categoryData.color,
          type: categoryData.type,
        });
      } else {
        await api.post("/categories", {
          name: categoryData.name,
          color: categoryData.color,
          type: categoryData.type,
        });
      }
    },
    onSuccess: () => {
      invalidate();
      setEditing(null);
      setFormOpen(false);
    },
    onError: (error) => {
      console.error("Erro ao salvar categoria:", error);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!deleting?.id) return;
      await api.delete(`/categories/${deleting.id}`);
    },
    onSuccess: () => {
      invalidate();
      setDeleting(null);
    },
    onError: () => {
      alert("Categoria está sendo usada em transações.");
    },
  });

  const income = categories.filter((c: Category) => c.type === "INCOME");
  const expense = categories.filter((c: Category) => c.type === "EXPENSE");

  function CategoryCard({ category }: { category: Category }) {
    const Icon = category.type === "INCOME" ? Briefcase : ShoppingCart;

    return (
      <div className="bg-card border border-border rounded-2xl p-4 flex items-center justify-between hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group">
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: `${category.color}20` }}
          >
            <Icon className="w-5 h-5" style={{ color: category.color }} />
          </div>
          <div>
            <p className="text-sm font-semibold">{category.name}</p>
            <p
              className="text-xs font-medium"
              style={{ color: category.color }}
            >
              {category.type === "INCOME" ? "Receita" : "Despesa"}
            </p>
          </div>
        </div>

        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => {
              setEditing(category);
              setFormOpen(true);
            }}
            className="w-8 h-8 rounded-lg hover:bg-accent flex items-center justify-center"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => setDeleting(category)}
            className="w-8 h-8 rounded-lg hover:bg-destructive/10 flex items-center justify-center"
          >
            <Trash2 className="w-4 h-4 text-destructive" />
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Categorias</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {categories.length} categoria(s) configurada(s)
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
          className="gap-2"
        >
          <Plus className="w-4 h-4" />
          Nova
        </Button>
      </div>

      {categories.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-12 text-center">
          <p className="font-semibold">Nenhuma categoria encontrada</p>
          <p className="text-muted-foreground text-sm mt-2">
            Crie sua primeira categoria.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {income.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-4">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <h2 className="font-semibold">Receitas</h2>
                <span className="text-muted-foreground text-sm">
                  ({income.length})
                </span>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {income.map((category: Category) => (
                  <CategoryCard key={category.id} category={category} />
                ))}
              </div>
            </section>
          )}

          {expense.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-4">
                <span className="w-2 h-2 rounded-full bg-indigo-500" />
                <h2 className="font-semibold">Despesas</h2>
                <span className="text-muted-foreground text-sm">
                  ({expense.length})
                </span>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {expense.map((category: Category) => (
                  <CategoryCard key={category.id} category={category} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <CategoryForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSave={(data) => saveMutation.mutateAsync(data)}
        category={editing}
      />

      <DeleteDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleteMutation.mutateAsync()}
        title="Excluir categoria"
        description={
          deleting
            ? `Deseja excluir "${deleting.name}"? Essa ação não pode ser desfeita.`
            : ""
        }
      />
    </div>
  );
}
