import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatTime } from "@/lib/myShift";

export default function MyShiftEventGroup({ time, label, meta, complete, overdue, children }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border bg-card transition-colors",
        complete ? "border-emerald-200" : overdue ? "border-red-200" : "border-border"
      )}
    >
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center gap-3 px-3 py-3 text-left transition-colors hover:bg-muted/40"
      >
        <span
          className={cn(
            "w-[58px] shrink-0 whitespace-nowrap rounded-lg px-1 py-1 text-center font-mono text-[11px] font-bold",
            complete ? "bg-emerald-100 text-emerald-800" : overdue ? "bg-red-600 text-white" : "bg-muted text-foreground"
          )}
        >
          {time === "PRN" ? "PRN" : time ? formatTime(time) : "Anytime"}
        </span>

        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold leading-snug">{label}</span>
          <span className="block truncate text-[11px] text-muted-foreground">{meta}</span>
        </span>

        {overdue && !complete && (
          <span className="shrink-0 rounded bg-red-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-red-700">
            Overdue
          </span>
        )}

        <ChevronDown
          className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")}
        />
      </button>

      {open && <div className="space-y-2 border-t border-border bg-muted/20 p-2.5 sm:p-3">{children}</div>}
    </div>
  );
}