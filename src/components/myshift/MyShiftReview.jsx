import React from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ArrowLeft, CheckCircle2, Circle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { shiftRange } from "@/lib/myShift";

function StatusIcon({ state }) {
  if (state === "done") return <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />;
  if (state === "missed") return <Clock className="h-3.5 w-3.5 shrink-0 text-amber-600" />;
  return <Circle className="h-3.5 w-3.5 shrink-0 text-muted-foreground/40" />;
}

export default function MyShiftReview({
  shift,
  items = [],
  handoff,
  setHandoff,
  signature,
  setSignature,
  onSign,
  onBack,
  saving,
  error,
  note,
}) {
  const charted = items.filter((i) => i.itemState.state === "done").length;
  const missed = items.filter((i) => i.itemState.state === "missed").length;
  const left = items.length - charted - missed;
  const noteNeedsWork = !note || !note.status || note.status === "Draft" || note.status === "Returned";

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to items
      </button>

      <div className="rounded-2xl border border-border bg-card p-4">
        <p className="text-sm font-bold">Review &amp; sign</p>
        <p className="text-[11px] text-muted-foreground">
          {shift.client_name} · {shiftRange(shift)}
        </p>

        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-emerald-50 py-2">
            <p className="text-lg font-bold text-emerald-700">{charted}</p>
            <p className="text-[10px] font-medium text-emerald-700">Charted</p>
          </div>
          <div className="rounded-lg bg-amber-50 py-2">
            <p className="text-lg font-bold text-amber-700">{missed}</p>
            <p className="text-[10px] font-medium text-amber-700">Not charted</p>
          </div>
          <div className="rounded-lg bg-muted py-2">
            <p className="text-lg font-bold">{left}</p>
            <p className="text-[10px] font-medium text-muted-foreground">Still left</p>
          </div>
        </div>

        <div className="mt-3 space-y-1.5">
          {items.map(({ goal, itemState }) => (
            <div key={goal.id} className="flex items-start gap-2 text-[11px]">
              <StatusIcon state={itemState.state} />
              <span className={cn("leading-snug", itemState.state === "todo" ? "text-foreground" : "text-muted-foreground")}>
                {goal.goal_title}
              </span>
            </div>
          ))}
        </div>

        {left > 0 && (
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              {left} item{left === 1 ? "" : "s"} still need charting. Chart {left === 1 ? "it" : "them"}, or mark
              {" "}{left === 1 ? "it" : "them"} as not charted with a reason.
            </span>
          </div>
        )}
      </div>

      <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
        <div>
          <Label className="text-xs">End-of-shift summary *</Label>
          <Textarea
            value={handoff}
            onChange={(e) => setHandoff(e.target.value)}
            rows={3}
            placeholder="Anything the next staff member needs to know…"
            className="mt-1 text-sm"
          />
        </div>

        {noteNeedsWork && (
          <p className="text-[11px] text-muted-foreground">
            {note ? "Your session note still needs to be finished and submitted" : "No session note yet for this shift"} —
            the shift closes once it is submitted.{" "}
            <Link to="/session-notes" className="font-semibold text-primary underline-offset-2 hover:underline">
              Open Session Notes
            </Link>
          </p>
        )}

        <label className="flex cursor-pointer items-start gap-2.5">
          <input
            type="checkbox"
            checked={signature}
            onChange={(e) => setSignature(e.target.checked)}
            className="mt-0.5 h-4 w-4 cursor-pointer accent-primary"
          />
          <span className="text-sm leading-snug">
            I confirm this shift's goal data and summary are accurate
          </span>
        </label>

        {error && <p className="text-[11px] font-medium text-red-600">{error}</p>}

        <Button onClick={onSign} disabled={!signature || saving || left > 0} className="w-full">
          {saving ? "Signing…" : "Sign & close shift"}
        </Button>
      </div>
    </div>
  );
}