"use client";

import { useRef } from "react";
import { Camera, ImagePlus, ScanLine } from "lucide-react";
import BentoTile from "../elements/BentoTile";
import Button from "../elements/Button";
import IconChip from "../elements/IconChip";

type Props = { onSelect: (file: File) => void; disabled?: boolean };

export default function CameraCapture({ onSelect, disabled }: Props) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  function handle(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) onSelect(file);
    e.target.value = ""; // supaya foto yang sama bisa dipilih lagi
  }

  return (
    <div className="flex flex-col gap-3">
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={handle}
      />
      <input
        ref={galleryRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handle}
      />

      <BentoTile
        tone="lilac"
        className="flex flex-col items-center gap-3 py-10 text-center"
      >
        <IconChip>
          <ScanLine size={22} />
        </IconChip>
        <p className="text-lg font-semibold">Foto piringmu</p>
        <p className="max-w-[16rem] text-sm opacity-70">
          Pastikan semua makanan terlihat jelas dan cahayanya cukup.
        </p>
      </BentoTile>

      <div className="grid grid-cols-2 gap-3">
        <Button onClick={() => cameraRef.current?.click()} disabled={disabled}>
          <Camera size={20} /> Kamera
        </Button>
        <Button
          variant="secondary"
          onClick={() => galleryRef.current?.click()}
          disabled={disabled}
        >
          <ImagePlus size={20} /> Galeri
        </Button>
      </div>
    </div>
  );
}
