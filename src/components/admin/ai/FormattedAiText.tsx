import { parseCleanAiBlocks } from "@/lib/ai-text-format";

export function FormattedAiText({ text }: { text: string }) {
  const blocks = parseCleanAiBlocks(text);

  if (blocks.length === 0) return null;

  return (
    <div className="space-y-3 text-sm leading-relaxed text-foreground">
      {blocks.map((block, index) => {
        if (block.kind === "heading") {
          return (
            <h4
              key={`h-${index}`}
              className="pt-1 text-xs font-bold uppercase tracking-wider text-primary"
            >
              {block.text}
            </h4>
          );
        }

        if (block.kind === "bullets") {
          return (
            <ul key={`ul-${index}`} className="space-y-1.5 pl-1">
              {block.items.map((item, idx) => (
                <li key={`li-${idx}`} className="flex items-start gap-2.5">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                  <span className="flex-1">{item}</span>
                </li>
              ))}
            </ul>
          );
        }

        if (block.kind === "numbered") {
          return (
            <ol key={`ol-${index}`} className="space-y-1.5 pl-1">
              {block.items.map((item, idx) => (
                <li key={`nli-${idx}`} className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary/10 text-[11px] font-bold text-primary">
                    {idx + 1}
                  </span>
                  <span className="flex-1">{item}</span>
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={`p-${index}`} className="whitespace-pre-line">
            {block.text}
          </p>
        );
      })}
    </div>
  );
}
