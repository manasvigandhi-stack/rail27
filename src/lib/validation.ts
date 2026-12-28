import { z } from "zod";
import { STICKERS } from "./types";

export const handleSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(
    /^[a-z0-9-_]{3,24}$/,
    "Handle must be 3–24 characters using lowercase letters, numbers, hyphens, or underscores."
  );

export const passwordSchema = z
  .string()
  .min(6, "Password must be at least 6 characters.")
  .max(128, "Password must be 128 characters or fewer.");

export const authSchema = z.object({
  handle: handleSchema,
  password: passwordSchema,
});

export const promptTypeSchema = z.enum(["memory", "wish", "note"]);

const allowedStickers = new Set<string>(STICKERS);

export const createNoteSchema = z.object({
  handle: handleSchema,
  sender_name: z
    .string()
    .trim()
    .min(1, "Please enter your nickname.")
    .max(40, "Nickname must be 40 characters or fewer."),
  prompt_type: promptTypeSchema,
  body: z
    .string()
    .trim()
    .min(1, "Write a short message before locking it.")
    .max(240, "Message must be 240 characters or fewer."),
  sticker: z
    .string()
    .trim()
    .max(8)
    .nullable()
    .optional()
    .transform((val) => {
      if (!val) return null;
      return allowedStickers.has(val) ? val : null;
    }),
  hide_author: z.boolean().optional().default(false),
  // Honeypot field: must remain empty
  website: z.string().max(200).optional(),
});

export const updateSettingsSchema = z
  .object({
    is_public: z.boolean().optional(),
    accepting_notes: z.boolean().optional(),
  })
  .refine(
    (data) => data.is_public !== undefined || data.accepting_notes !== undefined,
    "Provide at least one setting to update."
  );

export const updateNoteSchema = z
  .object({
    is_published: z.boolean().optional(),
    // One-way latch: owners may hide a sender name, never unhide it.
    hide_author: z.literal(true).optional(),
  })
  .refine(
    (data) => data.is_published !== undefined || data.hide_author === true,
    "Provide at least one valid field to update."
  );

export const adminLoginSchema = z.object({
  secret: z.string().min(1, "Password is required.").max(256),
});
