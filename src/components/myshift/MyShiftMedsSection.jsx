import React, { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Pill, Syringe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { formatTime } from "@/lib/myShift";
import {
  doseLogFor,
  isDoseOverdue,
  logMedicationDose,
  logPrnMedication,
  medsForShift,
  medsSummary,
  prnMedsForClient,
} from "@/lib/myShiftMeds";

const ACTIONS = [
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

function DoseRow({ dose, log, overdue, saving, onAction }) {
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
                {log.status === "Administered" ? "Passed" : log.status} at{" "}
                {formatTime(log.event_time || log.time)}
                {log.administered_by_name ? ` · ${log.administered_by_name}` : ""}
                {log.reason ? ` · ${log.reason}` : ""}
              </span>
            </p>
          ) : (
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {ACTIONS.map((a) => (
                <button
                  key={a.status}
                  type="button"
                  disabled={saving}
                  onClick={() => onAction(a, dose)}
                  className={cn(
                    "rounded-lg border py-1.5 text-[10px] font-bold transition-colors disabled:opacity-50",
                    ACTION_CLASS[a.status]
                  )}
                >
                  {a.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MyShiftMedsSection({
  shift,
  client,
  medications = [],
  medLogs = [],
  dateStr,
  staffId,
  staffName,
  onChanged,
}) {
  const doses = useMemo(() => medsForShift({ medications, shift, dateStr }), [medications, shift, dateStr]);
  const prns = useMemo(
    () => prnMedsForClient({ medications, clientId: shift.client_id, dateStr }),
    [medications, shift.client_id, dateStr]
  );
  const summary = medsSummary({ doses, logs: medLogs, clientId: shift.client_id, dateStr });

  const [prompt, setPrompt] = useState(null);
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [savingKey, setSavingKey] = useState(null);

  const closePrompt = () => {
    setPrompt(null);
    setReason("");
    setNotes("");
    setError("");
  };

  const writeDose = async (dose, status, why, note) => {
    setSavingKey(dose.key);
    try {
      await logMedicationDose({
        shift,
        client,
        med: dose.med,
        time: dose.time,
        status,
        reason: why,
        notes: note,
        staffId,
        staffName,
      });
      onChanged?.();
      return true;
    } catch (err) {
      setError(err?.message || "Could not record this medication.");
      return false;
    } finally {
      setSavingKey(null);
    }
  };

  const onAction = async (action, dose) => {
    setError("");
    if (!action.needsReason) {
      await writeDose(dose, action.status, "", "");
      return;
    }
    setReason("");
    setNotes("");
    setError("");
    setPrompt({ kind: "dose", dose, status: action.status });
  };

  const submitPrompt = async () => {
    if (!reason.trim()) {
      setError("Add a short reason.");
      return;
    }
    if (prompt.kind === "dose") {
      const ok = await writeDose(prompt.dose, prompt.status, reason.trim(), notes.trim());
      if (ok) closePrompt();
      return;
    }
    setSavingKey(`prn-${prompt.med.id}`);
    try {
      await logPrnMedication({
        shift,
        client,
        med: prompt.med,
        reason: reason.trim(),
        notes: notes.trim(),
        staffId,
        staffName,
      });
      onChanged?.();
      closePrompt();
    } catch (err) {
      setError(err?.message || "Could not record this medication.");
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-1 border-b border-border bg-muted/40 px-3 py-2">
        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
          <Pill className="h-3.5 w-3.5" />
          Medications · {summary.due} due · {summary.passed} passed
        </p>
      </div>

      <div className="space-y-2 p-3">
        {doses.length === 0 ? (
          <p className="py-2 text-center text-xs text-muted-foreground">No meds due this shift</p>
        ) : (
          doses.map((dose) => {
            const log = doseLogFor({
              logs: medLogs,
              clientId: shift.client_id,
              medId: dose.med.id,
              time: dose.time,
              dateStr,
            });
            return (
              <DoseRow
                key={dose.key}
                dose={dose}
                log={log}
                overdue={!log && isDoseOverdue({ dateStr, time: dose.time })}
                saving={savingKey === dose.key}
                onAction={onAction}
              />
            );
          })
        )}

        {prns.length > 0 && (
          <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50/50 p-2.5">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">
              <Syringe className="h-3 w-3" /> PRN · as needed
            </p>
            {prns.map((med) => {
              const givenToday = medLogs.filter(
                (l) => l.client_id === shift.client_id && l.medication_id === med.id && l.date === dateStr
              ).length;
              return (
                <div key={med.id} className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="break-words text-xs font-bold leading-snug">{med.medication_name}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {[med.dosage, med.route].filter(Boolean).join(" · ")}
                      {givenToday > 0 ? ` · ${givenToday} given today` : ""}
                    </p>
                    {med.prn_instructions && (
                      <p className="mt-0.5 break-words text-[10px] leading-relaxed text-muted-foreground">
                        {med.prn_instructions}
                      </p>
                    )}
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 shrink-0 border-amber-300 px-2 text-[10px] font-bold text-amber-800 hover:bg-amber-100"
                    disabled={savingKey === `prn-${med.id}`}
                    onClick={() => {
                      setReason("");
                      setNotes("");
                      setError("");
                      setPrompt({ kind: "prn", med });
                    }}
                  >
                    Give PRN
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={!!prompt} onOpenChange={(open) => { if (!open) closePrompt(); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-base">
              {prompt?.kind === "prn"
                ? `Give PRN · ${prompt.med.medication_name}`
                : `${prompt?.status} · ${prompt?.dose?.med?.medication_name}`}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {prompt?.kind === "prn"
                ? "Record why this PRN medication was given."
                : "Record a short reason for this outcome."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <div>
              <Label className="text-[11px] text-muted-foreground">
                {prompt?.kind === "prn" ? "Reason given · Required" : "Reason · Required"}
              </Label>
              <Textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={2}
                className="min-h-16 resize-none text-sm"
                placeholder={prompt?.kind === "prn" ? "What prompted this PRN?" : "Why?"}
              />
            </div>
            <div>
              <Label className="text-[11px] text-muted-foreground">Note (optional)</Label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className="min-h-14 resize-none text-sm"
              />
            </div>
            {error && <p className="text-[11px] font-medium text-red-600">{error}</p>}
          </div>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="ghost" size="sm" onClick={closePrompt}>Cancel</Button>
            <Button size="sm" onClick={submitPrompt} disabled={!!savingKey}>
              {savingKey ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}