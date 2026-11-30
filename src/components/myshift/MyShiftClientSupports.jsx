import React, { useState } from "react";
import MyShiftItemCard, { defaultDraft } from "./MyShiftItemCard";
import {
  ensureShiftNote,
  saveChartedItem,
  saveMissedItem,
  shiftItemState,
} from "@/lib/myShift";

export default function MyShiftClientSupports({ shift, client, goals = [], note, dateStr, staffName, onChanged }) {
  const [drafts, setDrafts] = useState({});
  const [errors, setErrors] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [localNote, setLocalNote] = useState(null);

  const activeNote = localNote || note;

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

  return (
    <div className="space-y-2">
      {goals.map((goal) => (
        <MyShiftItemCard
          key={goal.id}
          goal={goal}
          itemState={shiftItemState(goal, { dateStr, shiftId: shift.id, noteId: activeNote?.id })}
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
      ))}
    </div>
  );
}