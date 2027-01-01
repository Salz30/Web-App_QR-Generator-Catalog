export function parsePrice(value: string | number | null | undefined): number {
  if (typeof value === "number") return Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
  if (!value) return 0;
  const digits = String(value).replace(/[^0-9]/g, "");
  if (!digits) return 0;
  const parsed = Number(digits);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function formatPrice(value: string | number | null | undefined): string {
  const num = parsePrice(value);
  return num.toLocaleString("id-ID");
}

export function normalizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function generateSlug(businessName: string): string {
  const base = (normalizeSlug(businessName) || "toko").slice(0, 10).replace(/-$/, "");
  const rand = Math.random().toString(36).substring(2, 6);
  return `${base}-${rand}`;
}

export function sanitizeWhatsApp(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let digits = raw.replace(/[^0-9]/g, "");
  if (!digits) return null;
  if (digits.startsWith("0")) {
    digits = "62" + digits.slice(1);
  }
  return digits;
}

export function isValidWhatsApp(digits: string): boolean {
  // Indonesian 08... (10-12 digits) normalized to 628... becomes 11-13 digits
  return /^628\d{8,10}$/.test(digits);
}

export function getLast7DaysKeys(): Array<{ date: string; label: string }> {
  const result: Array<{ date: string; label: string }> = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const date = `${yyyy}-${mm}-${dd}`;
    const label = d.toLocaleDateString("id-ID", { weekday: "short", day: "numeric" });
    result.push({ date, label });
  }
  return result;
}
