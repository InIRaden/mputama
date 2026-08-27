type RichContentProps = {
  value?: string | null;
  className?: string;
};

const ENTITIES: Record<string, string> = {
  amp: "&",
  apos: "'",
  gt: ">",
  lt: "<",
  nbsp: " ",
  quot: '"',
};

function decodeEntities(value: string) {
  return value.replace(/&(#\d+|#x[0-9a-f]+|amp|apos|gt|lt|nbsp|quot);/gi, (match, code) => {
    if (code[0] === "#") {
      const numeric =
        code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : Number(code.slice(1));
      return Number.isFinite(numeric) ? String.fromCodePoint(numeric) : match;
    }
    return ENTITIES[code.toLowerCase()] ?? match;
  });
}

function richTextToParagraphs(value: string) {
  const decoded = decodeEntities(value);
  const withBreaks = decoded
    .replace(/<\s*br\s*\/?\s*>/gi, "\n")
    .replace(/<\s*li[^>]*>/gi, "\n• ")
    .replace(/<\s*\/\s*(p|div|h[1-6]|li|ul|ol)\s*>/gi, "\n\n");
  return decodeEntities(withBreaks.replace(/<[^>]*>/g, ""))
    .split(/\n\s*\n/)
    .map((part) => part.replace(/[ \t]+/g, " ").trim())
    .filter(Boolean);
}

export function RichContent({ value, className }: RichContentProps) {
  const paragraphs = richTextToParagraphs(value ?? "");
  if (paragraphs.length === 0) return null;
  return (
    <div className={className}>
      {paragraphs.map((paragraph, index) => (
        <p key={`${index}-${paragraph.slice(0, 24)}`} className={index > 0 ? "mt-4" : undefined}>
          {paragraph}
        </p>
      ))}
    </div>
  );
}
