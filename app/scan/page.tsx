"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CircleAlert, RotateCcw } from "lucide-react";
import BentoTile from "@/components/elements/BentoTile";
import Button from "@/components/elements/Button";
import Spinner from "@/components/elements/Spinner";
import CameraCapture from "@/components/fragments/CameraCapture";
import MealTypePicker from "@/components/fragments/MealTypePicker";
import ResultEditor from "@/components/fragments/ResultEditor";
import ThemeToggle from "@/components/fragments/ThemeToggle";
import { useAnalyzeFood } from "@/hooks/useAnalyzeFood";
import { useSaveMeal } from "@/hooks/useSaveMeal";
import { defaultMealType } from "@/utils/meal";
import type { MealType } from "@/types/food";

export default function ScanPage() {
  const router = useRouter();
  const { loading, error, preview, items, setItems, analyze, reset } =
    useAnalyzeFood();
  const { saving, error: saveError, save } = useSaveMeal();
  const [type, setType] = useState<MealType>("SNACK");

  // tebakan waktu makan dari jam sekarang (dilakukan setelah halaman tampil)
  useEffect(() => {
    setType(defaultMealType());
  }, []);

  async function handleSave() {
    if (!items) return;
    const ok = await save(items, type);
    if (ok) {
      router.push("/dashboard");
      router.refresh();
    }
  }

  const message = error ?? saveError;

  return (
    <main className="flex flex-col gap-4 p-4">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Scan makanan</h1>
          <p className="text-sm text-muted">Foto, cek hasil, lalu simpan.</p>
        </div>
        <ThemeToggle />
      </header>

      {preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={preview}
          alt="Foto makanan"
          className="max-h-64 w-full rounded-[28px] object-cover"
        />
      )}

      {loading && (
        <BentoTile
          tone="lilac"
          className="flex items-center justify-center gap-3 py-8"
        >
          <Spinner />
          <span className="font-medium">Menganalisis foto...</span>
        </BentoTile>
      )}

      {message && (
        <BentoTile tone="rose" className="flex items-start gap-3 text-sm">
          <CircleAlert size={18} className="mt-0.5 shrink-0" />
          {message}
        </BentoTile>
      )}

      {!items && !loading && <CameraCapture onSelect={analyze} />}

      {items && (
        <>
          <MealTypePicker value={type} onChange={setType} />
          <ResultEditor
            items={items}
            onChange={setItems}
            onSave={handleSave}
            saving={saving}
          />
          <Button variant="ghost" onClick={reset}>
            <RotateCcw size={16} /> Foto ulang
          </Button>
        </>
      )}
    </main>
  );
}
