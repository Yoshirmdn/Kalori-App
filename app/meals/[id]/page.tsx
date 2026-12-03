"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CircleAlert, Trash2 } from "lucide-react";
import BentoTile from "@/components/elements/BentoTile";
import Button from "@/components/elements/Button";
import Spinner from "@/components/elements/Spinner";
import MealTypePicker from "@/components/fragments/MealTypePicker";
import ResultEditor from "@/components/fragments/ResultEditor";
import ThemeToggle from "@/components/fragments/ThemeToggle";
import { apiFetch } from "@/utils/api";
import type { FoodItem, MealType } from "@/types/food";

type MealDto = {
  id: string;
  type: MealType;
  items: {
    name: string;
    grams: number;
    calories: number;
    proteinG: number;
    fatG: number;
    carbsG: number;
    confidence: number | null;
  }[];
};

export default function EditMealPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [type, setType] = useState<MealType>("SNACK");
  const [items, setItems] = useState<FoodItem[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<MealDto>(`/api/v1/meals/${id}`).then((res) => {
      if (!res.success || !res.data) {
        setError(res.message);
        setLoading(false);
        return;
      }
      setType(res.data.type);
      setItems(
        res.data.items.map((i) => ({
          name: i.name,
          grams: i.grams,
          calories: i.calories,
          protein_g: i.proteinG,
          fat_g: i.fatG,
          carbs_g: i.carbsG,
          confidence: i.confidence ?? undefined,
        })),
      );
      setLoading(false);
    });
  }, [id]);

  async function save() {
    if (!items) return;
    const valid = items.filter((i) => i.name.trim());
    if (valid.length === 0) {
      setError("Isi minimal satu makanan, atau hapus catatan ini.");
      return;
    }

    setSaving(true);
    setError("");
    const res = await apiFetch(`/api/v1/meals/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ type, items: valid }),
    });
    setSaving(false);

    if (!res.success) {
      setError(res.message);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  async function remove() {
    setDeleting(true);
    setError("");
    const res = await apiFetch(`/api/v1/meals/${id}`, { method: "DELETE" });
    setDeleting(false);

    if (!res.success) {
      setError(res.message);
      setConfirming(false);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="flex flex-col gap-4 p-4">
      <header className="flex items-center gap-3">
        <Link
          href="/dashboard"
          aria-label="Kembali"
          className="grid h-11 w-11 place-items-center rounded-full border border-line bg-card transition active:scale-95"
        >
          <ArrowLeft size={20} />
        </Link>
        <h1 className="flex-1 text-xl font-semibold">Ubah catatan</h1>
        <ThemeToggle />
      </header>

      {loading && (
        <div className="flex items-center justify-center gap-2 py-10 text-muted">
          <Spinner /> Memuat...
        </div>
      )}

      {error && (
        <BentoTile tone="rose" className="flex items-start gap-3 text-sm">
          <CircleAlert size={18} className="mt-0.5 shrink-0" />
          {error}
        </BentoTile>
      )}

      {items && (
        <>
          <MealTypePicker value={type} onChange={setType} />
          <ResultEditor
            items={items}
            onChange={setItems}
            onSave={save}
            saving={saving}
          />

          {!confirming ? (
            <Button variant="ghost" onClick={() => setConfirming(true)}>
              <Trash2 size={16} /> Hapus catatan
            </Button>
          ) : (
            <BentoTile tone="rose" className="flex flex-col gap-3">
              <p className="text-sm font-medium">Hapus catatan makan ini?</p>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="secondary"
                  onClick={() => setConfirming(false)}
                  disabled={deleting}
                >
                  Batal
                </Button>
                <Button onClick={remove} disabled={deleting}>
                  {deleting ? <Spinner size={18} /> : "Hapus"}
                </Button>
              </div>
            </BentoTile>
          )}
        </>
      )}
    </main>
  );
}
