import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUserId } from "@/lib/auth";
import AppShell from "@/components/fragments/AppShell";

async function AuthGate({ children }: { children: React.ReactNode }) {
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");
  return <>{children}</>;
}

export default function PricingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppShell>
      <Suspense
        fallback={<p className="p-4 text-sm text-gray-500">Memuat...</p>}
      >
        <AuthGate>{children}</AuthGate>
      </Suspense>
    </AppShell>
  );
}
