"use client";

import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";
import BentoTile from "../elements/BentoTile";
import Button from "../elements/Button";

type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const KEY = "pwa-install-dismissed";
const COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000;

export default function InstallPrompt() {
  const [deferred, setDeferred] = useState<InstallEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as unknown as { standalone?: boolean }).standalone === true;

    let dismissedAt = 0;
    try {
      dismissedAt = Number(localStorage.getItem(KEY)) || 0;
    } catch {}

    if (standalone || Date.now() - dismissedAt < COOLDOWN_MS) return;

    if (/iphone|ipad|ipod/i.test(navigator.userAgent)) {
      setIos(true);
      setVisible(true);
    }

    const onPrompt = (e: Event) => {
      e.preventDefault(); // tahan prompt bawaan, kita tampilkan sendiri
      setDeferred(e as InstallEvent);
      setVisible(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  function dismiss() {
    try {
      localStorage.setItem(KEY, String(Date.now()));
    } catch {}
    setVisible(false);
  }

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <BentoTile tone="mint" className="relative flex flex-col gap-3">
      <button
        type="button"
        onClick={dismiss}
        aria-label="Tutup"
        className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full text-current opacity-60"
      >
        <X size={18} />
      </button>

      <div className="pr-8">
        <p className="font-semibold">Pasang Kalori di layar utama</p>
        <p className="mt-1 text-sm opacity-70">
          {ios
            ? "Ketuk tombol Bagikan di Safari, lalu pilih “Tambah ke Layar Utama”."
            : "Buka lebih cepat, tampil layar penuh seperti aplikasi biasa."}
        </p>
      </div>

      {ios ? (
        <p className="flex items-center gap-2 text-sm font-medium">
          <Share size={18} /> Bagikan → Tambah ke Layar Utama
        </p>
      ) : (
        deferred && (
          <Button onClick={install}>
            <Download size={18} /> Pasang aplikasi
          </Button>
        )
      )}
    </BentoTile>
  );
}
