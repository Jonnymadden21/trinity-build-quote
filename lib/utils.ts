import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function generateQuoteNumber(
  customerCode: string,
  machineModel: string,
): string {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const yy = String(now.getFullYear()).slice(-2);
  const rand = String.fromCharCode(65 + Math.floor(Math.random() * 26));
  const cleanModel = machineModel.replace(/[^A-Z0-9]/gi, "").toUpperCase();
  const cleanCode = (customerCode || "TRN").replace(/[^A-Z0-9]/gi, "").toUpperCase().slice(0, 4);
  return `${cleanCode}-${mm}${dd}${yy}${rand}-${cleanModel}`;
}
