import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import PricingPlans from "@/components/fragments/PricingPlans";

export default function PricingPage() {
  return (
    <main className="flex flex-col gap-4 p-4">
      <header className="flex items-center gap-2">
        <Link
          href="/akun"
          aria-label="Kembali"
          className="grid h-10 w-10 place-items-center rounded-full border border-line bg-card"
        >
          <ChevronLeft size={20} />
        </Link>
        <h1 className="text-xl font-semibold">Kalori Pro</h1>
      </header>
      <PricingPlans />
    </main>
  );
}
