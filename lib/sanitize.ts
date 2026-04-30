// Strips HTML, trims whitespace, limits length, removes prompt injection attempts
export function sanitizeInput(input: string): string {
  return input
    .replace(/<[^>]*>/g, '')                        // strip HTML tags
    .replace(/javascript:/gi, '')                   // remove JS protocol
    .replace(/on\w+\s*=/gi, '')                     // remove event handlers
    .replace(/\bignore\s+(all\s+)?previous\b/gi, '') // prompt injection guard
    .replace(/\bsystem\s+prompt\b/gi, '')           // prompt injection guard
    .replace(/\byou\s+are\s+now\b/gi, '')           // roleplay injection guard
    .trim()
    .slice(0, 1000);                                // max 1000 chars
}
