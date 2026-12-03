import { Cookie, Moon, Sun, Sunrise } from "lucide-react";
import type { MealType } from "@/types/food";

const ICONS = {
  BREAKFAST: Sunrise,
  LUNCH: Sun,
  DINNER: Moon,
  SNACK: Cookie,
} as const;

type Props = { type?: MealType | null; size?: number };

export default function MealTypeIcon({ type, size = 18 }: Props) {
  const Icon = (type && ICONS[type]) || Cookie;
  return <Icon size={size} />;
}
