import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Check,
  Drumstick,
  Flame,
  Moon,
  Salad,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
} from "lucide-react";
import BentoTile from "@/components/elements/BentoTile";
import IconChip from "@/components/elements/IconChip";
import ThemeToggle from "@/components/fragments/ThemeToggle";

export const metadata: Metadata = {
  title: "Kalori - hitung kalori & makro dari satu foto",
  description:
    "Foto makananmu, dapatkan estimasi kalori, protein, lemak, dan karbo dalam hitungan detik.",
};

const primaryBtn =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-inverse px-6 text-[15px] font-semibold text-inverse-fg transition active:scale-[0.98]";
const secondaryBtn =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full border border-line bg-card px-6 text-[15px] font-semibold transition active:scale-[0.98]";

// data contoh untuk preview (ilustrasi, bukan hasil sungguhan)
const SAMPLE = [
  { name: "Ayam panggang", grams: 150, kcal: 240 },
  { name: "French fries", grams: 120, kcal: 375 },
  { name: "Asparagus", grams: 80, kcal: 16 },
];
const SAMPLE_TOTAL = SAMPLE.reduce((s, i) => s + i.kcal, 0);

const FEATURES = [
  {
    tone: "orange",
    icon: Drumstick,
    title: "Protein, lemak & karbo",
    text: "Semua makro dihitung per makanan di piringmu.",
  },
  {
    tone: "blue",
    icon: SlidersHorizontal,
    title: "Porsi bisa diedit",
    text: "Ubah gram, nilai gizinya ikut menyesuaikan.",
  },
  {
    tone: "mint",
    icon: Smartphone,
    title: "Dibuat untuk HP",
    text: "Kamera langsung terbuka dari browser, tanpa install.",
  },
  {
    tone: "rose",
    icon: Moon,
    title: "Terang & gelap",
    text: "Nyaman dibaca siang maupun malam.",
  },
] as const;

const STEPS = [
  {
    icon: Camera,
    title: "Foto makananmu",
    text: "Ambil dengan kamera HP atau pilih dari galeri.",
  },
  {
    icon: Sparkles,
    title: "AI menghitung",
    text: "Tiap makanan dikenali, lalu porsi dan gizinya diperkirakan.",
  },
  {
    icon: Check,
    title: "Cek & simpan",
    text: "Koreksi kalau perlu, lalu simpan ke riwayat harianmu.",
  },
];

export default function LandingPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 pb-10">
      {/* header */}
      <header className="flex items-center justify-between py-4">
        <div className="flex items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-tile-lilac">
            <Salad size={20} />
          </span>
          <span className="text-lg font-semibold tracking-tight">Kalori</span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/login"
            className="hidden h-11 items-center rounded-full border border-line bg-card px-5 text-sm font-semibold sm:inline-flex"
          >
            Masuk
          </Link>
        </div>
      </header>

      {/* hero */}
      <section className="px-1 pb-8 pt-10 text-center md:pt-16">
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-medium text-muted">
          <Sparkles size={14} /> Estimasi gizi dari foto
        </span>
        <h1 className="mx-auto mt-5 max-w-2xl text-4xl font-semibold leading-[1.1] tracking-tight md:text-6xl">
          Hitung kalori dari{" "}
          <span className="rounded-2xl bg-tile-lilac px-2">satu foto</span>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-base text-muted md:text-lg">
          Foto piringmu, dan dapatkan perkiraan kalori, protein, lemak, serta
          karbo dalam hitungan detik.
        </p>
        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/dashboard" className={`${primaryBtn} w-full sm:w-auto`}>
            Mulai sekarang <ArrowRight size={18} />
          </Link>
          <Link href="/login" className={`${secondaryBtn} w-full sm:w-auto`}>
            Masuk
          </Link>
        </div>
      </section>

      {/* bento */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <BentoTile
          tone="lilac"
          className="col-span-2 flex flex-col justify-between gap-6 md:row-span-2 md:p-6"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium opacity-70">
              Contoh hasil scan
            </span>
            <IconChip>
              <Flame size={20} />
            </IconChip>
          </div>
          <div>
            <p className="text-6xl font-semibold tracking-tight">
              {SAMPLE_TOTAL}
              <span className="ml-2 text-base font-medium opacity-70">
                kkal
              </span>
            </p>
            <ul className="mt-4 flex flex-col gap-2 text-sm">
              {SAMPLE.map((i) => (
                <li
                  key={i.name}
                  className="flex items-center justify-between rounded-2xl bg-card/60 px-3 py-2"
                >
                  <span className="font-medium">{i.name}</span>
                  <span className="opacity-70">
                    {i.grams} g · {i.kcal} kkal
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </BentoTile>

        {FEATURES.map(({ tone, icon: Icon, title, text }) => (
          <BentoTile key={title} tone={tone} className="flex flex-col gap-3">
            <IconChip>
              <Icon size={20} />
            </IconChip>
            <div>
              <p className="font-semibold leading-snug">{title}</p>
              <p className="mt-1 text-sm opacity-70">{text}</p>
            </div>
          </BentoTile>
        ))}
      </section>

      {/* cara kerja */}
      <section className="mt-12">
        <h2 className="px-1 text-2xl font-semibold tracking-tight">
          Cara kerjanya
        </h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <BentoTile
              key={title}
              tone="card"
              className="flex gap-4 md:flex-col"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-inverse text-inverse-fg">
                <Icon size={18} />
              </span>
              <div>
                <p className="text-xs font-medium text-muted">
                  Langkah {i + 1}
                </p>
                <p className="font-semibold">{title}</p>
                <p className="mt-1 text-sm text-muted">{text}</p>
              </div>
            </BentoTile>
          ))}
        </div>
      </section>

      {/* CTA */}
      <BentoTile
        tone="inverse"
        className="mt-12 flex flex-col items-start gap-5 p-6 md:flex-row md:items-center md:justify-between"
      >
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            Mulai catat makananmu
          </h2>
          <p className="mt-1 text-sm opacity-70">
            Login, lalu scan makanan pertamamu.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-inverse-fg px-6 text-[15px] font-semibold text-inverse transition active:scale-[0.98]"
        >
          Mulai sekarang <ArrowRight size={18} />
        </Link>
      </BentoTile>

      <footer className="mt-8 flex flex-col items-center gap-2 px-1 text-center text-xs text-muted">
        <p>
          Hasil berupa perkiraan dan bukan pengganti saran dokter atau ahli
          gizi.
        </p>
        <Link href="/privasi" className="underline">
          Kebijakan privasi
        </Link>
      </footer>
    </div>
  );
}
