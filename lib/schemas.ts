import { z } from "zod";
import type { Branch, Dish, MediaSlot } from "./types";

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase words joined by hyphens");

const text = z.object({
  fr: z.string().trim().min(1, "French text is missing"),
  en: z.string().trim().min(1, "English text is missing"),
});

/** Whole FCFA, never zero */
const price = z.number().int().positive();

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "time as HH:MM");

export const dishSchema = z.object({
  slug,
  name: text,
  description: text,
  moments: z.array(z.enum(["matin", "midi", "gouter", "soir"])).min(1),
  category: z.enum(["plat", "petit-dejeuner", "snack", "boisson"]),
  photo: z.string().min(1),
  model: z.string().min(1).optional(),
  prepMinutes: z.number().int().positive().optional(),
  allergens: text.optional(),
  options: z
    .array(
      z.object({
        name: text,
        choices: z.array(z.object({ label: text, extra: z.number().int().nonnegative() })).min(1),
      }),
    )
    .optional(),
  branches: z.record(slug, z.object({ price, available: z.boolean() })),
}) satisfies z.ZodType<Dish>;

const dayHours = z.tuple([time, time]).nullable();

export const branchSchema = z.object({
  slug,
  code: z.string().regex(/^[A-Z]{2}$/, "two capital letters"),
  name: z.string().trim().min(1),
  whatsapp: z.string().regex(/^(22901\d{8})?$/, "digits only, starting 22901, or empty"),
  mapUrl: z.url(),
  hours: z.object({
    0: dayHours,
    1: dayHours,
    2: dayHours,
    3: dayHours,
    4: dayHours,
    5: dayHours,
    6: dayHours,
  }),
  hoursConfirmed: z.boolean(),
  closedDates: z.array(z.iso.date()),
  delivery: z.boolean(),
}) satisfies z.ZodType<Branch>;

const mediaBase = {
  key: z.string().regex(/^[a-z0-9]+([.-][a-z0-9]+)*$/, "lowercase key such as dish.cafe"),
  source: z.string().min(1).nullable(),
  file: z.string().startsWith("/").nullable(),
  description: text,
  credit: z.string().min(1).nullable(),
};

export const mediaSlotSchema = z.discriminatedUnion("kind", [
  z.object({
    ...mediaBase,
    kind: z.enum(["photo", "video", "texture", "hdr"]),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
  }),
  z.object({ ...mediaBase, kind: z.literal("model") }),
]) satisfies z.ZodType<MediaSlot>;
