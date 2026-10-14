/**
 * Sanitization utilities for MediQueue input boundaries.
 * Enforces XSS prevention and HTML tag stripping on all text and textarea inputs.
 */

export function sanitizeText(input: unknown): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/<[^>]*>/g, "") // strip HTML tags
    .replace(/javascript\s*:/gi, "") // strip javascript pseudo-protocol
    .replace(/data\s*:/gi, "") // strip data URIs
    .replace(/vbscript\s*:/gi, "") // strip vbscript pseudo-protocol
    .trim();
}

export function sanitizeMultilineText(input: unknown): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/<[^>]*>/g, "")
    .replace(/javascript\s*:/gi, "")
    .replace(/data\s*:/gi, "")
    .replace(/vbscript\s*:/gi, "")
    .trim();
}

export default sanitizeText;
