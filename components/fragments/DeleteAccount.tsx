"use client";

import { useState } from "react";
import { CircleAlert, Trash2 } from "lucide-react";
import BentoTile from "../elements/BentoTile";
import Button from "../elements/Button";
import Spinner from "../elements/Spinner";
import { apiFetch } from "@/utils/api";

const WORD = "HAPUS";

export default function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    setBusy(true);
    setError("");

    const res = await apiFetch("/api/v1/account", {
      method: "DELETE",
      body: JSON.stringify({ confirm: WORD }),
    });

    if (!res.success) {
      setBusy(false);
      setError(res.message);
      return;
    }
    window.location.href = "/";
  }

  if (!open) {
    return (
      <BentoTile tone="card" className="flex flex-col gap-3">
        <div>
          <p className="font-semibold">Hapus akun</p>
          <p className="mt-1 text-sm text-muted">
            Hapus akunmu beserta seluruh datanya dari Kalori.
          </p>
        </div>
        <Button variant="secondary" onClick={() => setOpen(true)}>
          <Trash2 size={18} /> Hapus akun dan data
        </Button>
      </BentoTile>
    );
  }

  return (
    <BentoTile tone="rose" className="flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <CircleAlert size={20} className="mt-0.5 shrink-0" />
        <div className="text-sm">
          <p className="font-semibold">Hapus permanen?</p>
          <p className="mt-1 opacity-80">
            Yang akan terhapus: akun, profil dan target, semua catatan makan,
            catatan berat badan, dan data pemakaian scan. Tindakan ini tidak
            bisa dibatalkan.
          </p>
        </div>
      </div>

      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={`Ketik ${WORD} untuk melanjutkan`}
        autoCapitalize="characters"
        className="h-12 w-full rounded-2xl border border-line bg-card px-4 text-base text-fg outline-none placeholder:text-muted focus:border-fg"
      />

      {error && <p className="text-sm font-medium">{error}</p>}

      <div className="grid grid-cols-2 gap-3">
        <Button
          variant="secondary"
          onClick={() => {
            setOpen(false);
            setText("");
            setError("");
          }}
          disabled={busy}
        >
          Batal
        </Button>
        <Button
          onClick={remove}
          disabled={busy || text.trim().toUpperCase() !== WORD}
        >
          {busy ? <Spinner size={18} /> : "Hapus permanen"}
        </Button>
      </div>
    </BentoTile>
  );
}
