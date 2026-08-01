import { useEffect, useRef } from "react";
import { Bold, Italic, List, ListOrdered, Heading2, Link2, Undo2, Redo2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = { value: string; onChange: (html: string) => void };

export function RichTextEditor({ value, onChange }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) {
      ref.current.innerHTML = value || "";
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const exec = (command: string, arg?: string) => {
    ref.current?.focus();
    document.execCommand(command, false, arg);
    onChange(ref.current?.innerHTML ?? "");
  };

  const tools = [
    { icon: Bold, cmd: "bold", label: "Tebal" },
    { icon: Italic, cmd: "italic", label: "Miring" },
    { icon: Heading2, cmd: "formatBlock", arg: "<h2>", label: "Judul" },
    { icon: List, cmd: "insertUnorderedList", label: "Daftar" },
    { icon: ListOrdered, cmd: "insertOrderedList", label: "Daftar Angka" },
    { icon: Undo2, cmd: "undo", label: "Undo" },
    { icon: Redo2, cmd: "redo", label: "Redo" },
  ];

  return (
    <div className="rounded-md border">
      <div className="flex flex-wrap items-center gap-1 border-b bg-muted/40 p-1">
        {tools.map((t) => (
          <Button
            key={t.label}
            type="button"
            variant="ghost"
            size="icon"
            className="size-8"
            title={t.label}
            onClick={() => exec(t.cmd, t.arg)}
          >
            <t.icon className="size-4" />
          </Button>
        ))}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8"
          title="Tautan"
          onClick={() => {
            const url = window.prompt("URL tautan");
            if (url) exec("createLink", url);
          }}
        >
          <Link2 className="size-4" />
        </Button>
      </div>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        onInput={(e) => onChange((e.target as HTMLDivElement).innerHTML)}
        className="prose prose-sm max-w-none min-h-48 p-3 text-foreground focus:outline-none"
      />
    </div>
  );
}
