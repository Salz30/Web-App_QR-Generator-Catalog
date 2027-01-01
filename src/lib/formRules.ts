export const FORM_LIMITS = {
  fullName: { max: 60 },
  email: { min: 5, max: 120 },
  password: { min: 7, max: 128 },
  businessName: { min: 2, max: 45 },
  businessDescription: { max: 120 },
  address: { max: 160 },
  whatsapp: { minDigits: 10, maxDigits: 12 },
  slug: { min: 3, max: 15 },
  itemsPerCatalog: { min: 1, max: 150 },
  itemName: { min: 1, max: 60 },
  itemPrice: { min: 0, max: 999_999_999, maxDigits: 9 },
  itemCategory: { max: 30 },
  itemDescription: { max: 200 },
  customerName: { max: 50 },
  orderNote: { max: 200 },
  searchQuery: { max: 80 },
  photoBytes: 1.5 * 1024 * 1024, // 1.5 MB
  logoBytes: 1.0 * 1024 * 1024,  // 1.0 MB
  photoBase64MaxLength: 2_300_000,
  logoBase64MaxLength: 1_500_000,
} as const;

// Strictly allow only PNG, JPEG, or WEBP base64 data URLs (blocks SVG/HTML/JS XSS vectors)
export const ALLOWED_IMAGE_DATA_URL_REGEX =
  /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/;

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
]);

export const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

export const LAYOUT_STYLE_KEYS = [
  "menu_list",
  "visual_grid",
  "boutique",
  "price_list",
] as const;

export const STRICT_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Reserved routes & blocked scam/gambling/malware terms for public catalog slugs
export const RESERVED_SLUGS = new Set([
  "admin",
  "administrator",
  "api",
  "app",
  "auth",
  "buat",
  "dashboard",
  "help",
  "home",
  "katalog",
  "login",
  "logout",
  "official",
  "register",
  "root",
  "settings",
  "support",
  "system",
]);

export const BLOCKED_SLUG_KEYWORDS = [
  "judi",
  "slot",
  "gacor",
  "togel",
  "casino",
  "pinjol",
  "phish",
  "scam",
  "malware",
  "virus",
  "ransomware",
  "trojan",
  "hack",
  "porn",
  "xxx",
  "bokep",
  "hadiah-gratis",
  "undian",
];

export function checkSlugSafety(slug: string): { ok: boolean; reason?: string } {
  const normalized = slug.trim().toLowerCase();
  if (!normalized) return { ok: true };
  if (normalized.length < FORM_LIMITS.slug.min) {
    return {
      ok: false,
      reason: `Link khusus minimal ${FORM_LIMITS.slug.min} karakter.`,
    };
  }
  if (normalized.length > FORM_LIMITS.slug.max) {
    return {
      ok: false,
      reason: `Link khusus maksimal ${FORM_LIMITS.slug.max} karakter.`,
    };
  }
  if (!STRICT_SLUG_REGEX.test(normalized)) {
    return {
      ok: false,
      reason: "Hanya boleh huruf kecil (a-z), angka (0-9), dan tanda hubung (-).",
    };
  }
  if (RESERVED_SLUGS.has(normalized)) {
    return {
      ok: false,
      reason: "Nama link ini dicadangkan oleh sistem. Silakan pilih nama lain.",
    };
  }
  const hitKeyword = BLOCKED_SLUG_KEYWORDS.find((kw) => normalized.includes(kw));
  if (hitKeyword) {
    return {
      ok: false,
      reason: "Link mengandung kata yang diblokir demi keamanan pengguna.",
    };
  }
  return { ok: true };
}

// Small blocklist of ultra-trivial passwords to reduce takeover risk without frustrating older users
export const WEAK_PASSWORDS = new Set([
  "1234567",
  "12345678",
  "123456789",
  "1234567890",
  "0000000",
  "00000000",
  "1111111",
  "11111111",
  "7777777",
  "8888888",
  "9999999",
  "password",
  "password1",
  "qwertyu",
  "qwertyui",
  "qwerty12",
  "qwerty123",
  "abc1234",
  "abcdefg",
  "admin123",
  "rahasia",
  "rahasia1",
  "bismillah",
]);

export function getPasswordStrength(password: string): {
  level: "empty" | "weak" | "fair" | "strong";
  label: string;
  color: string;
  width: string;
} {
  if (!password) {
    return { level: "empty", label: "", color: "bg-slate-200", width: "w-0" };
  }
  const lower = password.toLowerCase();
  if (password.length < FORM_LIMITS.password.min || WEAK_PASSWORDS.has(lower)) {
    return { level: "weak", label: "Terlalu mudah ditebak", color: "bg-rose-500", width: "w-1/3" };
  }
  const hasLetters = /[a-zA-Z]/.test(password);
  const hasDigits = /\d/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);
  const score = (password.length >= 10 ? 1 : 0) + (hasLetters && hasDigits ? 1 : 0) + (hasSymbol ? 1 : 0);

  if (score >= 2) {
    return { level: "strong", label: "Kuat", color: "bg-emerald-500", width: "w-full" };
  }
  return { level: "fair", label: "Cukup aman", color: "bg-amber-500", width: "w-2/3" };
}
