import { LoaderCircle } from "lucide-react";

export default function Spinner({ size = 20 }: { size?: number }) {
  return (
    <LoaderCircle size={size} className="animate-spin" aria-label="Memuat" />
  );
}
