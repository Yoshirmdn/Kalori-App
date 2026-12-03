"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleAlert, PencilLine, RotateCcw, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import BentoTile from "@/components/elements/BentoTile";
import Button from "@/components/elements/Button";
import Spinner from "@/components/elements/Spinner";
import CameraCapture from "@/components/fragments/CameraCapture";
import MealTypePicker from "@/components/fragments/MealTypePicker";
import ResultEditor from "@/components/fragments/ResultEditor";
import ThemeToggle from "@/components/fragments/ThemeToggle";
import { useAnalyzeFood } from "@/hooks/useAnalyzeFood";
import { useSaveMeal } from "@/hooks/useSaveMeal";
import { useScanUsage } from "@/hooks/useScanUsage";
import { defaultMealType } from "@/utils/meal";
import type { MealType } from "@/types/food";

export default function ScanPage() {
  const router = useRouter();
  const { loading, error, preview, items, setItems, analyze, reset } =
    useAnalyzeFood();
  const { saving, error: saveError, save } = useSaveMeal();
  const { usage, refresh } = useScanUsage();
  const [type, setType] = useState<MealType>("SNACK");

  // tebakan waktu makan dari jam sekarang (dilakukan setelah halaman tampil)
  useEffect(() => {
    setType(defaultMealType());
  }, []);

  async function handleSelect(file: File) {
    await analyze(file);
    refresh(); // sisa scan diperbarui, termasuk kalau analisis gagal
  }

  async function handleSave() {
    if (!items) return;
    const ok = await save(items, type);
    if (ok) {
      router.push("/dashboard");
      router.refresh();
    }
  }

  const message = error ?? saveError;
  const exhausted =
    usage !== null && usage.remaining !== null && usage.remaining <= 0;

  return (
    <main className="flex flex-col gap-4 p-4">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Scan makanan</h1>
          <p className="text-sm text-muted">
            {usage?.isPro && usage.remaining === null ? (
              <>
                Pro aktif: scan <b className="text-fg">tanpa batas</b>
              </>
            ) : usage ? (
              <>
                Sisa scan hari ini: <b className="text-fg">{usage.remaining}</b>{" "}
                dari {usage.limit}
              </>
            ) : (
              "Foto, cek hasil, lalu simpan."
            )}
          </p>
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

      {!items && !loading && (
        <>
          {exhausted ? (
            <BentoTile
              tone="sand"
              className="flex flex-col gap-1 py-6 text-center"
            >
              <p className="font-semibold">Jatah scan hari ini sudah habis</p>
              <p className="text-sm opacity-70">
                Jatah kembali besok pagi, atau upgrade ke Pro untuk scan tanpa
                batas. Kamu tetap bisa mencatat makanan secara manual.
              </p>
              <Link
                href="/pricing"
                className="mt-3 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-inverse px-5 text-sm font-semibold text-inverse-fg"
              >
                <Sparkles size={16} /> Lihat paket Pro
              </Link>
            </BentoTile>
          ) : (
            <CameraCapture onSelect={handleSelect} />
          )}

          <Button variant="secondary" onClick={() => setItems([])}>
            <PencilLine size={18} /> Catat manual tanpa foto
          </Button>
        </>
      )}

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
