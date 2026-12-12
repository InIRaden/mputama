/**
 * Cleans AI text output so there are NEVER raw "***", "###", "---", or messy markdown artifacts.
 * Preserves readable structure (headings on clean lines, bullet points, numbered items, paragraphs).
 */
export function sanitizeAiText(input: string): string {
  if (!input) return "";
  return (
    input
      .replace(/\r\n/g, "\n")
      // Remove horizontal rules made of asterisks, dashes, or underscores
      .replace(/^\s*(\*{3,}|-{3,}|_{3,})\s*$/gm, "")
      // Remove bold+italic triple asterisks ***text*** -> text
      .replace(/\*\*\*([^*\n]+)\*\*\*/g, "$1")
      // Remove double asterisks **text** -> text (we render structured headings & labels cleanly)
      .replace(/\*\*([^*\n]+)\*\*/g, "$1")
      // Remove stray markdown heading hashes at start of lines (### Title -> Title)
      .replace(/^\s*#{1,6}\s+/gm, "")
      // Convert markdown list markers (* item or - item) to clean bullet "• item"
      .replace(/^\s*[*+-]\s+/gm, "• ")
      // Remove stray inline italic underscores or asterisks wrapping words
      .replace(/(^|\s)\*([^*\n]+)\*(?=\s|[.,!?;:]|$)/g, "$1$2")
      .replace(/(^|\s)_([^_\n]+)_(?=\s|[.,!?;:]|$)/g, "$1$2")
      // Remove any remaining triple or double asterisks
      .replace(/\*{2,}/g, "")
      // Collapse excessive blank lines
      .replace(/\n{3,}/g, "\n\n")
      .trim()
  );
}

/**
 * Recursively sanitizes plain-text fields inside structured AI payloads so landing page copy
 * never ends up with raw markdown symbols like "***" or "**".
 */
export function sanitizeStructuredValue<T>(value: T): T {
  if (typeof value === "string") {
    // Do not touch URLs or HTML strings intentionally containing tags
    if (/^(https?:\/\/|\/|data:)/i.test(value.trim())) return value;
    return sanitizeAiText(value) as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeStructuredValue(item)) as T;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (
        key.includes("url") ||
        key.includes("slug") ||
        key.includes("color") ||
        key === "id" ||
        key === "kind" ||
        key === "type" ||
        key === "status"
      ) {
        out[key] = val;
      } else {
        out[key] = sanitizeStructuredValue(val);
      }
    }
    return out as T;
  }
  return value;
}

export type FormattedBlock =
  | { kind: "heading"; text: string }
  | { kind: "bullets"; items: string[] }
  | { kind: "numbered"; items: string[] }
  | { kind: "paragraph"; text: string };

/**
 * Parses clean AI text into structured UI blocks for crisp rendering without raw markdown.
 */
export function parseCleanAiBlocks(raw: string): FormattedBlock[] {
  const cleaned = sanitizeAiText(raw);
  if (!cleaned) return [];

  const lines = cleaned.split("\n");
  const blocks: FormattedBlock[] = [];
  let currentBullets: string[] = [];
  let currentNumbered: string[] = [];
  let currentParagraph: string[] = [];

  const flush = () => {
    if (currentParagraph.length > 0) {
      blocks.push({ kind: "paragraph", text: currentParagraph.join(" ").trim() });
      currentParagraph = [];
    }
    if (currentBullets.length > 0) {
      blocks.push({ kind: "bullets", items: currentBullets });
      currentBullets = [];
    }
    if (currentNumbered.length > 0) {
      blocks.push({ kind: "numbered", items: currentNumbered });
      currentNumbered = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flush();
      continue;
    }

    if (line.startsWith("• ")) {
      if (currentParagraph.length > 0 || currentNumbered.length > 0) flush();
      currentBullets.push(line.slice(2).trim());
      continue;
    }

    const numMatch = line.match(/^\d+[.)]\s+(.+)$/);
    if (numMatch) {
      if (currentParagraph.length > 0 || currentBullets.length > 0) flush();
      currentNumbered.push(numMatch[1].trim());
      continue;
    }

    // Short standalone line ending with ":" acts as a clean section heading
    if (line.endsWith(":") && line.length <= 72 && !line.includes(". ")) {
      flush();
      blocks.push({ kind: "heading", text: line.slice(0, -1).trim() });
      continue;
    }

    if (currentBullets.length > 0 || currentNumbered.length > 0) flush();
    currentParagraph.push(line);
  }

  flush();
  return blocks;
}
