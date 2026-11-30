import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export default function MyShiftSection({ icon: Icon, title, meta, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="space-y-2">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 py-0.5 text-left"
      >
        <span className="flex min-w-0 flex-1 items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
          {Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
          <span className="truncate">{title}</span>
        </span>
        {meta && <span className="shrink-0 text-[11px] text-muted-foreground">{meta}</span>}
        <ChevronDown
          className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")}
        />
      </button>

      {open && children}
    </section>
  );
}