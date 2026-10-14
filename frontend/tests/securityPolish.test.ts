import { describe, it, expect, vi, beforeEach } from "vitest";
import { sanitizeText, sanitizeMultilineText } from "@/lib/utils/sanitize";
import { consultationCompleteSchema, queueJoinSchema } from "@/lib/validators/queue";
import { createPatientSchema } from "@/lib/validators/patient";
import { rateLimitRegister, registerLimiter } from "@/lib/rateLimit";
import { TooManyRequestsError } from "@/lib/utils/errors";

describe("Phase 8: Security & Polish Tests", () => {
  describe("Input Sanitization (XSS Prevention)", () => {
    it("strips harmful script tags and keeps text", () => {
      const malicious = "Severe pain <script>alert('pwned')</script> in chest";
      const sanitized = sanitizeText(malicious);
      expect(sanitized).toBe("Severe pain alert('pwned') in chest");
      expect(sanitized).not.toContain("<script>");
      expect(sanitized).not.toContain("</script>");
    });

    it("strips HTML formatting tags", () => {
      const input = "<b>Hypertension</b> with <i>mild</i> symptoms <img src=x onerror=alert(1)>";
      const sanitized = sanitizeText(input);
      expect(sanitized).toBe("Hypertension with mild symptoms");
      expect(sanitized).not.toContain("<b>");
      expect(sanitized).not.toContain("<img");
    });

    it("strips javascript: and data: pseudo-protocols", () => {
      const input = "javascript:alert(1) test data:text/html";
      const sanitized = sanitizeText(input);
      expect(sanitized).not.toContain("javascript:");
      expect(sanitized).not.toContain("data:");
    });

    it("sanitizes clinical consultation inputs in Zod schema", () => {
      const parsed = consultationCompleteSchema.parse({
        complaint: "Chest pain <script>bad()</script>",
        diagnosis: "<b>Angina</b>",
        prescription: [
          {
            drug: "Aspirin <img src=x>",
            dose: "75mg",
            frequency: "1-0-0",
            duration: "30 days",
            notes: "Take with water <i>carefully</i>",
          },
        ],
        requestedTests: [
          { name: "ECG 12-lead <script>", urgency: "Urgent" },
        ],
      });

      expect(parsed.complaint).toBe("Chest pain bad()");
      expect(parsed.diagnosis).toBe("Angina");
      expect(parsed.prescription[0].drug).toBe("Aspirin");
      expect(parsed.prescription[0].notes).toBe("Take with water carefully");
      expect(parsed.requestedTests[0].name).toBe("ECG 12-lead");
    });

    it("sanitizes patient registration inputs", () => {
      const parsed = createPatientSchema.parse({
        name: "<b>Ravi Kumar</b>",
        phone: "9876543210",
        address: "Flat 402, Sunshine Apts <script>",
        emergencyContact: "Anita Kumar <i>Wife</i>",
      });

      expect(parsed.name).toBe("Ravi Kumar");
      expect(parsed.address).toBe("Flat 402, Sunshine Apts");
      expect(parsed.emergencyContact).toBe("Anita Kumar Wife");
    });
  });

  describe("Rate Limiting Verification", () => {
    it("enforces max 5 registration attempts per 15 min for an IP", async () => {
      if ("reset" in registerLimiter && typeof (registerLimiter as any).reset === "function") {
        (registerLimiter as any).reset();
      }

      const testIp = `192.0.2.${Math.floor(Math.random() * 200) + 1}`;

      // 5 requests should pass
      for (let i = 0; i < 5; i++) {
        await expect(rateLimitRegister(testIp)).resolves.not.toThrow();
      }

      // 6th attempt should throw TooManyRequestsError
      await expect(rateLimitRegister(testIp)).rejects.toThrow(TooManyRequestsError);
    });
  });
});
