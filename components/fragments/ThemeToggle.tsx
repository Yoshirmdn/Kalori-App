"use client";

import { Moon, Sun } from "lucide-react";
import IconButton from "../elements/IconButton";

export default function ThemeToggle() {
  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
  }

  return (
    <IconButton label="Ganti tema" onClick={toggle}>
      <Moon size={20} className="dark:hidden" />
      <Sun size={20} className="hidden dark:block" />
    </IconButton>
  );
}
