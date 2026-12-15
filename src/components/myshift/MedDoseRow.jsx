import React, { useState } from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { formatTime } from "@/lib/myShift";
import { zonedTimeHHMM } from "@/lib/timezone";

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

function Field({ label, children }) {
  return (
    <div>
      <p className="mb-0.5 text-[9px] font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      {children}
    </div>
  );
}

function Value({ children }) {
  return <p className="break-words pt-1 text-[11px] font-medium text-foreground">{children || "—"}</p>;
}

function TimeBadge({ time, overdue }) {
  return (
    <span
      className={cn(
        "shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[11px] font-bold",
        overdue ? "bg-red-600 text-white" : "bg-muted text-foreground"
      )}
    >
      {time}
    </span>
  );
}

export default function MedDoseRow({ dose, log, overdue, saving, onAction }) {
  const { med, time } = dose;
  const [qty, setQty] = useState(log?.qty || "1");
  const [eventTime, setEventTime] = useState(log?.event_time || "");
  const [pendingPass, setPendingPass] = useState(false);

  // Pass pre-fills the actual time given with the current time so it can be
  // corrected before the dose is saved.
  const handleAction = (action) => {
    if (action.status === "Administered") {
      setEventTime((current) => current || zonedTimeHHMM());
      setPendingPass(true);
      return;
    }
    setPendingPass(false);
    onAction(action, dose, { qty, eventTime });
  };

  if (log) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3">
        <div className="flex items-start gap-2.5">
          <TimeBadge time={time} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <p className="break-words text-sm font-bold leading-snug">{med.medication_name}</p>
              <span className="rounded border border-emerald-300 bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-emerald-800">
                {log.status}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {[med.dosage, med.route].filter(Boolean).join(" · ")}
            </p>
            <p className="mt-2 flex items-start gap-1.5 text-[11px] font-semibold text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span className="break-words">
                {log.status === "Administered" ? "Passed" : log.status} at {formatTime(log.event_time || log.time)}
                {log.qty ? ` · Qty ${log.qty}` : ""}
                {log.administered_by_name ? ` · ${log.administered_by_name}` : ""}
                {log.reason ? ` · ${log.reason}` : ""}
              </span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("rounded-xl border p-3", overdue ? "border-red-300 bg-red-50/50" : "border-border bg-card")}>
      <div className="flex items-start gap-2.5">
        <TimeBadge time={time} overdue={overdue} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="break-words text-sm font-bold leading-snug">{med.medication_name}</p>
            {med.is_controlled && (
              <span className="rounded border border-red-300 bg-red-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-red-700">
                Controlled
              </span>
            )}
            {overdue && (
              <span className="inline-flex items-center gap-1 rounded bg-red-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-red-700">
                <AlertTriangle className="h-2.5 w-2.5" /> Overdue
              </span>
            )}
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Field label="Qty Admin">
              <Input
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                className="h-7 px-2 text-xs"
                inputMode="decimal"
              />
            </Field>
            <Field label="Qty/Unit">
              <Value>{med.dosage}</Value>
            </Field>
            <Field label="Route">
              <Value>{med.route}</Value>
            </Field>
            <Field label="Diagnosis">
              <Value>{med.diagnosis}</Value>
            </Field>
          </div>

          <div className="mt-2">
            <Field label="Time Given (actual)">
              <Input
                type="time"
                value={eventTime}
                onChange={(e) => setEventTime(e.target.value)}
                className="h-7 w-full px-2 text-xs sm:max-w-[140px]"
              />
              <p className="mt-0.5 text-[9px] text-muted-foreground">
                Fills with the current time when you pass — edit it if the dose was given earlier or later.
              </p>
            </Field>
          </div>

          {med.instructions && (
            <p className="mt-2 break-words rounded-md bg-muted/60 px-2 py-1.5 text-[11px] leading-relaxed text-muted-foreground">
              <span className="font-semibold text-foreground">Instructions: </span>
              {med.instructions}
            </p>
          )}

          <p className="mt-2 text-[9px] font-bold uppercase tracking-wide text-muted-foreground">Status</p>
          <div className="mt-1 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {DOSE_ACTIONS.map((action) => (
              <button
                key={action.status}
                type="button"
                disabled={saving}
                onClick={() => handleAction(action)}
                className={cn(
                  "rounded-lg border py-1.5 text-[10px] font-bold transition-colors disabled:opacity-50",
                  ACTION_CLASS[action.status],
                  pendingPass && action.status === "Administered" && "ring-2 ring-emerald-500 ring-offset-1"
                )}
              >
                {action.label}
              </button>
            ))}
          </div>

          {pendingPass && (
            <div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-2 py-1.5">
              <p className="min-w-0 flex-1 text-[10px] font-semibold text-emerald-800">
                Passing at {formatTime(eventTime)} — change the time above if it was different.
              </p>
              <button
                type="button"
                disabled={saving}
                onClick={() => onAction(DOSE_ACTIONS[0], dose, { qty, eventTime })}
                className="rounded-md bg-emerald-600 px-2.5 py-1 text-[10px] font-bold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
              >
                Save
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => setPendingPass(false)}
                className="rounded-md border border-border bg-card px-2.5 py-1 text-[10px] font-bold text-foreground disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}