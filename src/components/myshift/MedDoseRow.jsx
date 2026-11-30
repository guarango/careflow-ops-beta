import React from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatTime } from "@/lib/myShift";

export const DOSE_ACTIONS = [
  { status: "Administered", label: "Pass", needsReason: false },
  { status: "Refused", label: "Refused", needsReason: true },
  { status: "Held", label: "Held", needsReason: true },
  { status: "Missed", label: "Missed", needsReason: true },
];

const ACTION_CLASS = {
  Administered: "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100",
  Refused: "border-border bg-card text-rose-700 hover:bg-rose-50",
  Held: "border-border bg-card text-amber-700 hover:bg-amber-50",
  Missed: "border-border bg-card text-slate-700 hover:bg-muted",
};

export default function MedDoseRow({ dose, log, overdue, saving, onAction }) {
  const { med, time } = dose;
  const meta = [med.dosage, med.route].filter(Boolean).join(" · ");

  return (
    <div
      className={cn(
        "rounded-xl border p-3",
        log ? "border-emerald-200 bg-emerald-50/40" : overdue ? "border-red-300 bg-red-50/50" : "border-border bg-card"
      )}
    >
      <div className="flex items-start gap-2.5">
        <span
          className={cn(
            "shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[11px] font-bold",
            overdue && !log ? "bg-red-600 text-white" : "bg-muted text-foreground"
          )}
        >
          {time}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="break-words text-sm font-bold leading-snug">{med.medication_name}</p>
            {med.is_controlled && (
              <span className="rounded border border-red-300 bg-red-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-red-700">
                Controlled
              </span>
            )}
            {overdue && !log && (
              <span className="inline-flex items-center gap-1 rounded bg-red-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-red-700">
                <AlertTriangle className="h-2.5 w-2.5" /> Overdue
              </span>
            )}
          </div>
          {meta && <p className="mt-0.5 text-[11px] text-muted-foreground">{meta}</p>}
          {med.instructions && (
            <p className="mt-1.5 break-words rounded-md bg-muted/60 px-2 py-1 text-[11px] leading-relaxed text-muted-foreground">
              {med.instructions}
            </p>
          )}

          {log ? (
            <p className="mt-2 flex items-start gap-1.5 text-[11px] font-semibold text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span className="break-words">
                {log.status === "Administered" ? "Passed" : log.status} at {formatTime(log.event_time || log.time)}
                {log.administered_by_name ? ` · ${log.administered_by_name}` : ""}
                {log.reason ? ` · ${log.reason}` : ""}
              </span>
            </p>
          ) : (
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {DOSE_ACTIONS.map((action) => (
                <button
                  key={action.status}
                  type="button"
                  disabled={saving}
                  onClick={() => onAction(action, dose)}
                  className={cn(
                    "rounded-lg border py-1.5 text-[10px] font-bold transition-colors disabled:opacity-50",
                    ACTION_CLASS[action.status]
                  )}
                >
                  {action.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}