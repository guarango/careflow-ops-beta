import React, { useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import MyShiftHeader from "./MyShiftHeader";
import MyShiftItemCard, { defaultDraft } from "./MyShiftItemCard";
import MyShiftMedsSection from "./MyShiftMedsSection";
import MyShiftReview from "./MyShiftReview";
import {
  closeShift,
  ensureShiftNote,
  goalsForShift,
  saveChartedItem,
  saveMissedItem,
  shiftItemState,
  sortShiftGoals,
} from "@/lib/myShift";

export default function MyShiftShiftSection({
  shift,
  client,
  goals = [],
  note,
  medications = [],
  medLogs = [],
  staffId,
  staffName,
  dateStr,
  onChanged,
}) {
  const items = useMemo(
    () => sortShiftGoals(goalsForShift({ goals, shift, dateStr })),
    [goals, shift, dateStr]
  );

  const [drafts, setDrafts] = useState({});
  const [errors, setErrors] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [localNote, setLocalNote] = useState(null);
  const [reviewing, setReviewing] = useState(false);
  const [handoff, setHandoff] = useState(shift.handoff_summary || "");
  const [signature, setSignature] = useState(false);
  const [closeError, setCloseError] = useState("");
  const [closing, setClosing] = useState(false);

  const activeNote = localNote || note;
  const closed = shift.status === "Completed";

  const states = items.map((goal) => ({
    goal,
    itemState: shiftItemState(goal, { dateStr, shiftId: shift.id, noteId: activeNote?.id }),
  }));
  const charted = states.filter((s) => s.itemState.state !== "todo").length;
  const left = items.length - charted;

  const save = async (goal) => {
    const draft = drafts[goal.id] || defaultDraft(goal);
    setSavingId(goal.id);
    setErrors((prev) => ({ ...prev, [goal.id]: "" }));
    try {
      const shiftNote = await ensureShiftNote({ shift, staffName, existing: activeNote });
      if (!activeNote) setLocalNote(shiftNote);
      const result =
        draft.outcome === "missed"
          ? await saveMissedItem({ goal, shift, note: shiftNote, draft, staffName })
          : await saveChartedItem({ goal, note: shiftNote, draft, staffName });
      if (!result.ok) {
        setErrors((prev) => ({ ...prev, [goal.id]: result.error }));
        return;
      }
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[goal.id];
        return next;
      });
      onChanged?.();
    } catch (err) {
      setErrors((prev) => ({ ...prev, [goal.id]: err?.message || "Could not save this item." }));
    } finally {
      setSavingId(null);
    }
  };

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
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <MyShiftHeader shift={shift} client={client} total={items.length} charted={charted} />

      <div className="space-y-3 p-3 sm:p-4">
        {closed && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-medium text-emerald-800">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            This shift is closed and signed.
          </div>
        )}

        {reviewing ? (
          <MyShiftReview
            shift={shift}
            items={states}
            handoff={handoff}
            setHandoff={setHandoff}
            signature={signature}
            setSignature={setSignature}
            onSign={sign}
            onBack={() => { setReviewing(false); setCloseError(""); }}
            saving={closing}
            error={closeError}
            note={activeNote}
          />
        ) : (
          <>
            <MyShiftMedsSection
              shift={shift}
              client={client}
              medications={medications}
              medLogs={medLogs}
              dateStr={dateStr}
              staffId={staffId}
              staffName={staffName}
              onChanged={onChanged}
            />

            {items.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No scheduled goals for this shift.
              </p>
            ) : (
              states.map(({ goal, itemState }) => (
                <MyShiftItemCard
                  key={goal.id}
                  goal={goal}
                  itemState={itemState}
                  draft={drafts[goal.id] || defaultDraft(goal)}
                  onChange={(patch) =>
                    setDrafts((prev) => ({
                      ...prev,
                      [goal.id]: { ...(prev[goal.id] || defaultDraft(goal)), ...patch },
                    }))
                  }
                  onSave={() => save(goal)}
                  saving={savingId === goal.id}
                  error={errors[goal.id]}
                />
              ))
            )}

            {items.length > 0 && !closed && (
              <Button
                variant="outline"
                className="w-full border-primary text-primary hover:bg-primary/5"
                onClick={() => setReviewing(true)}
              >
                Review &amp; sign shift{left > 0 ? ` · ${left} left` : ""}
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}