export function safePublicUrl(value: string | null | undefined, allowInternal = true): string {
  const url = value?.trim() ?? "";
  if (!url) return "";
  if (allowInternal && url.startsWith("/") && !url.startsWith("//")) return url;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? url : "";
  } catch {
    return "";
  }
}
