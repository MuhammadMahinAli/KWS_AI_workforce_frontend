import { z } from "zod";

export const loginSchema = z.object({
  passcode: z.string().min(4, "Passcode is required"),
  name: z.string().trim().min(1).max(60).optional(),
});

export const addProspectSchema = z.object({
  businessName: z.string().trim().min(2, "Business name is required").max(120),
  industry: z.string().trim().min(2, "Industry is required").max(80),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s-]{8,20}$/, "Enter a valid +60 or E.164 phone number"),
  contactPerson: z.string().trim().max(80).optional(),
  location: z.string().trim().min(2, "Location is required").max(100),
  authorized: z.boolean(),
});

export const csvImportSchema = z.object({
  filename: z.string().trim().min(1).max(120),
  text: z.string().min(1).max(12000, "CSV file must be 12,000 bytes or smaller"),
});

export const campaignSettingsSchema = z.object({
  name: z.string().trim().min(3, "Campaign name is required").max(120),
  targetIndustry: z.string().trim().min(2).max(100),
  targetLocation: z.string().trim().min(2).max(120),
  maxBusinesses: z.coerce.number().int().min(1).max(50),
  solutions: z.string().trim().min(2).max(160),
  languages: z.string().trim().min(2).max(120),
  businessSize: z.string().trim().min(2).max(80),
  exclusions: z.string().trim().max(160),
  researchBudgetMyr: z.coerce.number().min(0).max(500),
  researchOnly: z.boolean(),
  objectivePreset: z.string().trim().min(2),
  naturalInstructions: z.string().trim().min(5).max(2000),
  scheduledAt: z.string().trim().min(4),
  timeZone: z.string().trim().min(2),
  callLimit: z.coerce.number().int().min(1).max(100),
  budgetMyr: z.coerce.number().min(1).max(10000),
  concurrency: z.coerce.number().int().min(1).max(20),
  maxAttempts: z.coerce.number().int().min(1).max(5),
});

export const followUpSchema = z.object({
  attemptId: z.string().min(1),
  scheduledAt: z.string().min(4, "Select a valid callback date and time"),
  channel: z.enum(["WhatsApp", "Voice", "Email"]).default("WhatsApp"),
  planText: z.string().trim().min(5).max(1000),
  evidenceRef: z.string().trim().min(2).max(120).optional(),
});

export const memoryCreateSchema = z.object({
  category: z.enum([
    "products",
    "company",
    "founder",
    "sales",
    "problems",
    "prospects",
    "rules",
  ]),
  title: z.string().trim().min(3, "Title is required").max(140),
  content: z.string().trim().min(5, "Content is required").max(4000),
  prospectId: z.string().optional(),
});

export const KNOWLEDGE_ATTACHMENT_MAX_BYTES = 30 * 1024; // 30 KiB decoded
export const KNOWLEDGE_ALLOWED_EXTENSIONS = [".txt", ".docx", ".pdf"] as const;
export const KNOWLEDGE_FILENAME_REGEX = /^[A-Za-z0-9_ -]+\.(txt|docx|pdf)$/i;
