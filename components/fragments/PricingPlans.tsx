"use client";

import { useEffect, useState } from "react";
import {
  Check,
  CircleAlert,
  Infinity as InfinityIcon,
  Sparkles,
} from "lucide-react";
import BentoTile from "../elements/BentoTile";
import Button from "../elements/Button";
import Spinner from "../elements/Spinner";
import { apiFetch } from "@/utils/api";
import { PLANS, type PlanId } from "@/lib/plans";

type Status = {
  isPro: boolean;
  proUntil: string | null;
  payment: string | null;
};

declare global {
  interface Window {
    snap?: {
      pay: (
        token: string,
        cb: {
          onSuccess?: () => void;
          onPending?: () => void;
          onError?: () => void;
          onClose?: () => void;
        },
      ) => void;
    };
  }
}

const rupiah = (n: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(iso));

const CLIENT_KEY = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY ?? "";

function loadSnap() {
  return new Promise<void>((resolve, reject) => {
    if (window.snap) return resolve();
    const sandbox = CLIENT_KEY.startsWith("SB-");
    const el = document.createElement("script");
    el.src = sandbox
      ? "https://app.sandbox.midtrans.com/snap/snap.js"
      : "https://app.midtrans.com/snap/snap.js";
    el.setAttribute("data-client-key", CLIENT_KEY);
    el.onload = () => resolve();
    el.onerror = () => reject(new Error("snap.js gagal dimuat"));
    document.body.appendChild(el);
  });
}

export default function PricingPlans() {
  const [status, setStatus] = useState<Status | null>(null);
  const [selected, setSelected] = useState<PlanId>("quarterly");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(
    null,
  );

  async function refresh(orderId?: string | null) {
    const q = orderId ? `?order_id=${encodeURIComponent(orderId)}` : "";
    const res = await apiFetch<Status>(`/api/v1/billing/status${q}`);
    if (res.success && res.data) {
      setStatus(res.data);
      return res.data;
    }
    return null;
  }

  useEffect(() => {
    // kembali dari halaman Midtrans (redirect) → cek pembayaran
    const orderId = new URLSearchParams(window.location.search).get("order_id");
    refresh(orderId).then((s) => {
      if (orderId && s?.isPro) {
        setMessage({ ok: true, text: "Pembayaran berhasil. Pro sudah aktif!" });
      } else if (orderId && s?.payment === "PENDING") {
        setMessage({
          ok: true,
          text: "Menunggu pembayaran. Pro aktif otomatis begitu pembayaran masuk.",
        });
      }
    });
  }, []);

  async function buy() {
    setBusy(true);
    setMessage(null);
    try {
      if (!CLIENT_KEY) throw new Error("Pembayaran belum dikonfigurasi");
      const res = await apiFetch<{ token: string; orderId: string }>(
        "/api/v1/billing/checkout",
        { method: "POST", body: JSON.stringify({ plan: selected }) },
      );
      if (!res.success || !res.data) throw new Error(res.message);

      await loadSnap();
      const { token, orderId } = res.data;

      window.snap!.pay(token, {
        onSuccess: async () => {
          const s = await refresh(orderId);
          setMessage({
            ok: !!s?.isPro,
            text: s?.isPro
              ? "Pembayaran berhasil. Pro sudah aktif!"
              : "Pembayaran diterima, Pro aktif sebentar lagi.",
          });
          setBusy(false);
        },
        onPending: async () => {
          await refresh(orderId);
          setMessage({
            ok: true,
            text: "Menunggu pembayaran. Pro aktif otomatis begitu pembayaran masuk.",
          });
          setBusy(false);
        },
        onError: () => {
          setMessage({ ok: false, text: "Pembayaran gagal. Coba lagi." });
          setBusy(false);
        },
        onClose: () => setBusy(false),
      });
    } catch (e) {
      setMessage({
        ok: false,
        text: e instanceof Error ? e.message : "Terjadi kesalahan",
      });
      setBusy(false);
    }
  }

  return (
    <>
      {status?.isPro && status.proUntil && (
        <BentoTile tone="mint" className="flex items-center gap-3">
          <Sparkles size={20} className="shrink-0" />
          <div className="text-sm">
            <p className="font-semibold">Kalori Pro aktif</p>
            <p className="opacity-70">
              Berlaku sampai {formatDate(status.proUntil)}
            </p>
          </div>
        </BentoTile>
      )}

      {message && (
        <BentoTile
          tone={message.ok ? "sand" : "rose"}
          className="flex items-start gap-3 text-sm"
        >
          <CircleAlert size={18} className="mt-0.5 shrink-0" />
          {message.text}
        </BentoTile>
      )}

      <BentoTile tone="lilac" className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <InfinityIcon size={20} />
          <p className="font-semibold">Scan makanan tanpa batas</p>
        </div>
        <ul className="flex flex-col gap-2 text-sm">
          {[
            "Scan foto tanpa limit harian",
            "Tidak terpengaruh antrean saat layanan penuh",
            "Bayar sekali per periode, tanpa auto-debit",
          ].map((t) => (
            <li key={t} className="flex items-start gap-2">
              <Check size={16} className="mt-0.5 shrink-0" /> {t}
            </li>
          ))}
        </ul>
        <p className="text-xs opacity-70">
          Paket Free tetap bisa scan dengan batas harian.
        </p>
      </BentoTile>

      <div className="flex flex-col gap-3">
        {PLANS.map((p) => {
          const active = selected === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelected(p.id)}
              aria-pressed={active}
              className={`flex items-center gap-3 rounded-[24px] border p-4 text-left transition active:scale-[0.99] ${
                active ? "border-fg bg-card" : "border-line bg-card"
              }`}
            >
              <span
                className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                  active ? "border-fg bg-fg text-page" : "border-line"
                }`}
              >
                {active && <Check size={12} />}
              </span>
              <span className="flex-1">
                <span className="flex items-center gap-2 font-semibold">
                  {p.name}
                  {p.badge && (
                    <span className="rounded-full bg-tile-orange px-2 py-0.5 text-[11px] font-semibold">
                      {p.badge}
                    </span>
                  )}
                </span>
                <span className="text-sm text-muted">
                  {rupiah(Math.round(p.price / p.months))} / bulan
                </span>
              </span>
              <span className="font-semibold">{rupiah(p.price)}</span>
            </button>
          );
        })}
      </div>

      <Button onClick={buy} disabled={busy}>
        {busy ? (
          <Spinner size={18} />
        ) : (
          <>
            <Sparkles size={18} />{" "}
            {status?.isPro ? "Perpanjang Pro" : "Upgrade ke Pro"}
          </>
        )}
      </Button>
      <p className="text-center text-xs text-muted">
        Pembayaran aman lewat Midtrans: QRIS, e-wallet, transfer bank, kartu.
      </p>
    </>
  );
}
