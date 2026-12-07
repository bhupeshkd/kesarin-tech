// The JSON escape sequence for "<" (backslash + "u003c"), built without a literal
// backslash so editors/formatters can't accidentally collapse it.
const LT_ESCAPE = String.fromCharCode(92) + "u003c";

/** Serialize JSON-LD safely for a <script> tag (escapes "<" to block </script> injection). */
export function toJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, LT_ESCAPE);
}
