"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import IconButton from "../elements/IconButton";

export default function LogoutButton() {
  const router = useRouter();

  async function logout() {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <IconButton label="Keluar" onClick={logout}>
      <LogOut size={20} />
    </IconButton>
  );
}
