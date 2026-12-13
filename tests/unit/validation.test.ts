import { describe, it, expect } from "vitest";
import {
  addProspectSchema,
  csvImportSchema,
  KNOWLEDGE_ATTACHMENT_MAX_BYTES,
  KNOWLEDGE_FILENAME_REGEX,
} from "@/lib/validation/schemas";

describe("Validation schemas and backend attachment limits", () => {
  it("validates Malaysian SME prospect input", () => {
    const valid = addProspectSchema.safeParse({
      businessName: "Serene Dental Bangsar",
      industry: "Dental Clinic",
      phone: "+60 12-345 6789",
      contactPerson: "Dr. Mei Ling",
      location: "Bangsar, KL",
      authorized: true,
    });
    expect(valid.success).toBe(true);

    const invalid = addProspectSchema.safeParse({
      businessName: "A",
      industry: "Dental",
      phone: "bad",
      location: "KL",
      authorized: false,
    });
    expect(invalid.success).toBe(false);
  });

  it("enforces CSV 12,000 byte limit", () => {
    const ok = csvImportSchema.safeParse({
      filename: "clinics.csv",
      text: "businessName,phone\nClinic A,+60322849100",
    });
    expect(ok.success).toBe(true);

    const tooLarge = csvImportSchema.safeParse({
      filename: "clinics.csv",
      text: "a".repeat(12001),
    });
    expect(tooLarge.success).toBe(false);
  });

  it("enforces backend knowledge attachment filename and 30 KiB limit", () => {
    expect(KNOWLEDGE_ATTACHMENT_MAX_BYTES).toBe(30 * 1024);
    expect(KNOWLEDGE_FILENAME_REGEX.test("Service guide 2026.pdf")).toBe(true);
    expect(KNOWLEDGE_FILENAME_REGEX.test("Notes_v1-final.docx")).toBe(true);
    expect(KNOWLEDGE_FILENAME_REGEX.test("faq.txt")).toBe(true);
    expect(KNOWLEDGE_FILENAME_REGEX.test("../secret.pdf")).toBe(false);
    expect(KNOWLEDGE_FILENAME_REGEX.test("scan.png")).toBe(false);
  });
});
