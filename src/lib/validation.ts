import { z } from "zod";
import {
  ALLOWED_IMAGE_DATA_URL_REGEX,
  FORM_LIMITS,
  HEX_COLOR_REGEX,
  LAYOUT_STYLE_KEYS,
  WEAK_PASSWORDS,
  checkSlugSafety,
} from "./formRules";
import { parsePrice } from "./format";

const safeImageUrl = (maxLen: number, label: string) =>
  z
    .string()
    .max(maxLen, `Ukuran ${label} melebihi batas yang diizinkan.`)
    .refine(
      (val) => ALLOWED_IMAGE_DATA_URL_REGEX.test(val),
      `Format ${label} tidak valid. Gunakan file gambar PNG, JPG, atau WEBP.`
    )
    .optional()
    .nullable();

const safePriceSchema = z
  .union([z.number(), z.string()])
  .transform((val) => parsePrice(val))
  .refine(
    (num) => Number.isFinite(num) && num >= FORM_LIMITS.itemPrice.min && num <= FORM_LIMITS.itemPrice.max,
    `Harga maksimal Rp ${FORM_LIMITS.itemPrice.max.toLocaleString("id-ID")}.`
  );

const safeOptionalPriceSchema = z
  .union([z.number(), z.string()])
  .optional()
  .nullable()
  .transform((val) => {
    if (val === null || val === undefined || String(val).trim() === "") return null;
    return parsePrice(val);
  })
  .refine(
    (num) =>
      num === null ||
      (Number.isFinite(num) && num >= 0 && num <= FORM_LIMITS.itemPrice.max),
    `Harga coret maksimal Rp ${FORM_LIMITS.itemPrice.max.toLocaleString("id-ID")}.`
  );

export const registerSchema = z.object({
  email: z
    .string()
    .trim()
    .min(FORM_LIMITS.email.min, "Email terlalu pendek.")
    .max(FORM_LIMITS.email.max, `Email maksimal ${FORM_LIMITS.email.max} karakter.`)
    .email("Format email tidak valid."),
  password: z
    .string()
    .min(
      FORM_LIMITS.password.min,
      `Password minimal ${FORM_LIMITS.password.min} karakter.`
    )
    .max(
      FORM_LIMITS.password.max,
      `Password maksimal ${FORM_LIMITS.password.max} karakter.`
    )
    .refine(
      (val) => !WEAK_PASSWORDS.has(val.toLowerCase()),
      "Password ini terlalu mudah ditebak. Coba gunakan kombinasi kata atau angka lain."
    ),
  full_name: z
    .string()
    .trim()
    .max(FORM_LIMITS.fullName.max, `Nama maksimal ${FORM_LIMITS.fullName.max} karakter.`)
    .optional()
    .nullable(),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .max(FORM_LIMITS.email.max, "Email terlalu panjang.")
    .email("Format email tidak valid."),
  password: z
    .string()
    .min(1, "Password wajib diisi.")
    .max(FORM_LIMITS.password.max, "Password terlalu panjang."),
});

export const itemInputSchema = z.object({
  id: z.string().uuid().optional(),
  name: z
    .string()
    .trim()
    .min(FORM_LIMITS.itemName.min, "Nama item wajib diisi.")
    .max(FORM_LIMITS.itemName.max, `Nama item maksimal ${FORM_LIMITS.itemName.max} karakter.`),
  price: safePriceSchema,
  compare_at_price: safeOptionalPriceSchema,
  category: z
    .string()
    .trim()
    .max(FORM_LIMITS.itemCategory.max, `Kategori maksimal ${FORM_LIMITS.itemCategory.max} karakter.`)
    .optional()
    .default("Lainnya"),
  description: z
    .string()
    .trim()
    .max(
      FORM_LIMITS.itemDescription.max,
      `Deskripsi item maksimal ${FORM_LIMITS.itemDescription.max} karakter.`
    )
    .optional()
    .nullable(),
  photo_url: safeImageUrl(FORM_LIMITS.photoBase64MaxLength, "foto produk"),
  status: z.enum(["available", "sold_out"]).optional().default("available"),
  badge: z.enum(["none", "best_seller", "new", "promo"]).optional().default("none"),
  sort_order: z.number().int().min(0).max(1000).optional(),
});

export const catalogInputSchema = z.object({
  business_name: z
    .string()
    .trim()
    .min(
      FORM_LIMITS.businessName.min,
      `Nama usaha minimal ${FORM_LIMITS.businessName.min} karakter.`
    )
    .max(
      FORM_LIMITS.businessName.max,
      `Nama usaha maksimal ${FORM_LIMITS.businessName.max} karakter.`
    ),
  business_type: z
    .enum(["F&B", "Bunga", "Mainan", "Pakaian", "Jasa", "Lainnya"])
    .default("F&B"),
  description: z
    .string()
    .trim()
    .max(
      FORM_LIMITS.businessDescription.max,
      `Tagline maksimal ${FORM_LIMITS.businessDescription.max} karakter.`
    )
    .optional()
    .nullable(),
  address: z
    .string()
    .trim()
    .max(FORM_LIMITS.address.max, `Alamat maksimal ${FORM_LIMITS.address.max} karakter.`)
    .optional()
    .nullable(),
  theme_color: z
    .enum(["warm", "fresh-green", "ocean-blue", "elegant-dark", "pastel-pink", "custom"])
    .default("fresh-green"),
  custom_color: z
    .string()
    .trim()
    .refine(
      (val) => !val || HEX_COLOR_REGEX.test(val),
      "Format warna tidak valid."
    )
    .optional()
    .nullable(),
  appearance_mode: z.enum(["light", "dark"]).optional().default("light"),
  layout_style: z.enum(LAYOUT_STYLE_KEYS).optional().default("menu_list"),
  language: z.enum(["id", "en"]).default("id"),
  slug: z
    .string()
    .trim()
    .max(FORM_LIMITS.slug.max, `Link khusus maksimal ${FORM_LIMITS.slug.max} karakter.`)
    .superRefine((val, ctx) => {
      if (!val) return;
      const check = checkSlugSafety(val);
      if (!check.ok) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: check.reason || "Link khusus tidak valid.",
        });
      }
    })
    .optional()
    .nullable(),
  whatsapp_number: z.string().trim().max(25).optional().nullable(),
  logo_url: safeImageUrl(FORM_LIMITS.logoBase64MaxLength, "logo usaha"),
  is_published: z.boolean().optional().default(true),
  items: z
    .array(itemInputSchema)
    .min(FORM_LIMITS.itemsPerCatalog.min, "Minimal 1 item wajib diisi.")
    .max(
      FORM_LIMITS.itemsPerCatalog.max,
      `Maksimal ${FORM_LIMITS.itemsPerCatalog.max} item per katalog.`
    ),
});

export const statusToggleSchema = z.object({
  status: z.enum(["available", "sold_out"]),
});
