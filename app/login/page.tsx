"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CircleAlert, Salad } from "lucide-react";
import BentoTile from "@/components/elements/BentoTile";
import IconChip from "@/components/elements/IconChip";
import ThemeToggle from "@/components/fragments/ThemeToggle";

const ERRORS: Record<string, string> = {
  google_denied: "Login Google dibatalkan",
  google_state: "Sesi login Google tidak valid, coba lagi",
  google_email: "Email Google belum terverifikasi",
  google_config: "Login Google belum dikonfigurasi",
  google_failed: "Login Google gagal",
};

function GoogleG() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const [error, setError] = useState("");

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("error");
    if (code) setError(ERRORS[code] ?? "Login gagal");
  }, []);

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-3 p-4">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          aria-label="Kembali ke beranda"
          className="grid h-11 w-11 place-items-center rounded-full border border-line bg-card transition active:scale-95"
        >
          <ArrowLeft size={20} />
        </Link>
        <ThemeToggle />
      </div>

      <BentoTile tone="lilac" className="flex flex-col gap-3 py-8">
        <IconChip>
          <Salad size={22} />
        </IconChip>
        <h1 className="text-3xl font-semibold tracking-tight">
          Selamat datang
        </h1>
        <p className="text-sm opacity-70">
          Catat kalori, protein, dan lemak dari satu foto.
        </p>
      </BentoTile>

      <a
        href="/api/v1/auth/google"
        className="inline-flex h-14 items-center justify-center gap-3 rounded-full border border-line bg-card text-[15px] font-semibold transition active:scale-[0.98]"
      >
        <GoogleG /> Masuk dengan Google
      </a>

      {error && (
        <BentoTile tone="rose" className="flex items-start gap-3 text-sm">
          <CircleAlert size={18} className="mt-0.5 shrink-0" />
          {error}
        </BentoTile>
      )}

      <p className="px-2 text-center text-xs text-muted">
        Dengan masuk, kamu menyetujui{" "}
        <Link href="/privasi" className="underline">
          Kebijakan Privasi
        </Link>{" "}
        dan memahami bahwa hasil scan berupa perkiraan, bukan pengganti saran
        dokter atau ahli gizi.
      </p>
    </main>
  );
}
