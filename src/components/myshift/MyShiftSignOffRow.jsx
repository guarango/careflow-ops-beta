import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import MyShiftClientLine from "./MyShiftClientLine";
import MyShiftReview from "./MyShiftReview";
import { closeShift, goalsForShift, shiftItemState, shiftRange, sortShiftGoals } from "@/lib/myShift";

export default function MyShiftSignOffRow({
  shift,
  client,
  goals = [],
  note,
  medications = [],
  medLogs = [],
  staffName,
  dateStr,
  onChanged,
}) {
  const [reviewing, setReviewing] = useState(false);
  const [handoff, setHandoff] = useState(shift.handoff_summary || "");
  const [signature, setSignature] = useState(false);
  const [closing, setClosing] = useState(false);
  const [closeError, setCloseError] = useState("");
  const [localNote, setLocalNote] = useState(null);

  const activeNote = localNote || note;
  const closed = shift.status === "Completed";

  const items = sortShiftGoals(goalsForShift({ goals, shift, dateStr })).map((goal) => ({
    goal,
    itemState: shiftItemState(goal, { dateStr, shiftId: shift.id, noteId: activeNote?.id }),
  }));
  const charted = items.filter((item) => item.itemState.state !== "todo").length;
  const left = items.length - charted;

  const sign = async () => {
    setClosing(true);
    setCloseError("");
    try {
      const result = await closeShift({
        shift,
        note: activeNote,
        medications,
        medLogs,
        handoff,
        signerName: staffName,
      });
      if (!result.ok) {
        setCloseError(result.error);
        return;
      }
      setReviewing(false);
      onChanged?.();
    } catch (err) {
      setCloseError(err?.message || "Could not close this shift.");
    } finally {
      setClosing(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card">
      {reviewing ? (
        <div className="p-3 sm:p-4">
          <MyShiftReview
            shift={shift}
            items={items}
            handoff={handoff}
            setHandoff={setHandoff}
            signature={signature}
            setSignature={setSignature}
            onSign={sign}
            onBack={() => {
              setReviewing(false);
              setCloseError("");
            }}
            saving={closing}
            error={closeError}
            note={activeNote}
          />
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-3">
          <div className="min-w-0 flex-1">
            <MyShiftClientLine client={client} shift={shift} />
            <p className="mt-1 truncate pl-9 text-[11px] text-muted-foreground">
              {shiftRange(shift)} · {charted} of {items.length} supports charted
            </p>
          </div>

          {closed ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-800">
              <CheckCircle2 className="h-3 w-3" /> Signed
            </span>
          ) : (
            items.length > 0 && (
              <Button
                size="sm"
                variant="outline"
                className="border-primary text-primary hover:bg-primary/5"
                onClick={() => setReviewing(true)}
              >
                Review &amp; sign shift{left > 0 ? ` · ${left} left` : ""}
              </Button>
            )
          )}
        </div>
      )}
    </div>
  );
}