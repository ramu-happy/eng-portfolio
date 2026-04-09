import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// shadcn/uiでのクラス名結合ユーティリティ
// clsx: 条件付きクラス名の結合, twMerge: Tailwindクラスの競合を解消
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
