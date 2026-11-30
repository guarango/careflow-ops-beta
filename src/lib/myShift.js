/**
 * My Shift — the DSP's own shift view of scheduled goals.
 *
 * An item is an Active Scheduled ClientGoal for the shift's client, whose
 * schedule day matches today and whose shift assignment (when set) matches
 * this shift. Charting writes the entry onto the shift's service note, so
 * every entry inherits the note's date, times, staff and service code.
 */
import { base44 } from "@/api/base44Client";
import { zonedTimeLabel } from "@/lib/timezone";
import { noteMinutes } from "@/lib/serviceNote";
import { hasMeasurement, validateEntry, syncNoteProgressEntries } from "@/lib/goalData";
import { shiftMissingDocs } from "@/lib/shiftCloseout";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const MISSED_REASONS = ["Client refused", "Client not home", "Client ill", "Other"];

const AVATAR_COLORS = [
  "bg-blue-100 text-blue-700", "bg-purple-100 text-purple-700",
  "bg-green-100 text-green-700", "bg-orange-100 text-orange-700",
  "bg-pink-100 text-pink-700", "bg-teal-100 text-teal-700",
  "bg-indigo-100 text-indigo-700", "bg-rose-100 text-rose-700",
];

export function avatarColor(id = "") {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = id.charCodeAt(i) + ((h << 5) - h);
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
}

export function weekdayOf(dateStr) {
  const d = new Date(`${dateStr}T12:00:00`);
  return WEEKDAYS[d.getDay()];
}

/** "09:00" -> "9:00 am" */
export function formatTime(hhmm) {
  if (!hhmm) return "";
  const [h, m] = String(hhmm).split(":").map(Number);
  if (Number.isNaN(h)) return hhmm;
  const suffix = h >= 12 ? "pm" : "am";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m || 0).padStart(2, "0")} ${suffix}`;
}

export function shiftRange(shift) {
  if (!shift?.start_time) return "";
  return `${formatTime(shift.start_time)} – ${formatTime(shift.end_time)}`;
}

/** Scheduled goals that belong on this shift. */
export function goalsForShift({ goals = [], shift, dateStr }) {
  if (!shift) return [];
  const weekday = weekdayOf(dateStr);
  return goals.filter((g) => {
    if (g.client_id !== shift.client_id) return false;
    if (g.status !== "Active") return false;
    if ((g.charting_mode || "Scheduled") !== "Scheduled") return false;
    const days = g.schedule_days || [];
    if (days.length && !days.includes(weekday)) return false;
    const shiftIds = g.schedule_shift_ids || [];
    if (shiftIds.length && !shiftIds.includes(shift.id)) return false;
    // A goal is only offered when its strategy covers the shift's service code.
    const codes = g.service_code_ids || [];
    if (shift.service_code_id && codes.length && !codes.includes(shift.service_code_id)) return false;
    return true;
  });
}

/** Timed goals first in time order; untimed goals after them. */
export function sortShiftGoals(goals = []) {
  return [...goals].sort((a, b) => {
    const at = a.scheduled_time || "99:99";
    const bt = b.scheduled_time || "99:99";
    if (at !== bt) return at.localeCompare(bt);
    return (a.goal_title || "").localeCompare(b.goal_title || "");
  });
}

/** Where one item stands for this shift. */
export function shiftItemState(goal, { dateStr, shiftId, noteId }) {
  const entries = (goal?.progress_entries || []).filter(
    (e) => (shiftId && e.shift_id === shiftId) || (noteId && e.session_note_id === noteId)
  );
  const missed = entries.find((e) => e.missed_reason);
  if (missed) return { state: "missed", entry: missed };
  const charted = entries.find((e) => e.date === dateStr && !e.missed_reason);
  if (charted) return { state: "done", entry: charted };
  return { state: "todo", entry: null };
}

/** The service note this shift charts into, created as a draft when missing. */
export async function ensureShiftNote({ shift, staffName, existing }) {
  if (existing?.id) return existing;
  return base44.entities.SessionNote.create({
    client_id: shift.client_id,
    client_name: shift.client_name,
    staff_id: shift.staff_id,
    staff_name: staffName,
    shift_id: shift.id,
    service_code_id: shift.service_code_id || "",
    service_code: shift.service_code || "",
    date: shift.date,
    start_time: shift.start_time || "",
    end_time: shift.end_time || "",
    status: "Draft",
    goal_data: [],
  });
}

const toNum = (v) => (v === "" || v === null || v === undefined ? null : Math.round(Number(v)));

/** Save a charted item onto the shift's service note. */
export async function saveChartedItem({ goal, note, draft, staffName }) {
  const goalEntry = {
    goal_id: goal.id,
    goal_title: goal.goal_title,
    skipped: false,
    trials_total: toNum(draft.trials_total),
    trials_correct: toNum(draft.trials_correct),
    duration_minutes: toNum(draft.duration_minutes),
    frequency_count: toNum(draft.frequency_count),
    rating: toNum(draft.rating),
    prompt_level: draft.prompt_level || "",
    narrative: (draft.notes || "").trim(),
  };

  if (!goalEntry.narrative) return { ok: false, error: "Add a short note about what happened." };
  if (!hasMeasurement(goalEntry, goal)) return { ok: false, error: "Enter the goal data before saving." };

  const { errors } = validateEntry(goalEntry, {
    goal,
    minutes: noteMinutes(note),
    serviceCodeId: note.service_code_id,
  });
  if (errors.length) return { ok: false, error: errors[0] };

  const goalData = [...(note.goal_data || []).filter((g) => g.goal_id !== goal.id), goalEntry];
  await base44.entities.SessionNote.update(note.id, { goal_data: goalData });
  await syncNoteProgressEntries({ ...note, goal_data: goalData }, [goal]);
  return { ok: true };
}

/** Record an item that could not be charted, with the reason. */
export async function saveMissedItem({ goal, shift, note, draft, staffName }) {
  if (!draft.missed_reason) return { ok: false, error: "Choose why this item was not charted." };
  const entry = {
    goal_id: goal.id,
    session_note_id: note?.id || "",
    shift_id: shift.id,
    date: shift.date,
    start_time: note?.start_time || shift.start_time || "",
    end_time: note?.end_time || shift.end_time || "",
    staff_id: shift.staff_id || "",
    staff_name: staffName,
    service_code_id: note?.service_code_id || shift.service_code_id || "",
    service_code: note?.service_code || shift.service_code || "",
    charting_mode: "Scheduled",
    recorded_by: staffName,
    status: "Valid",
    missed_reason: draft.missed_reason,
    missed_comment: (draft.notes || "").trim(),
  };
  const kept = (goal.progress_entries || []).filter(
    (e) => !(e.shift_id === shift.id && e.missed_reason)
  );
  await base44.entities.ClientGoal.update(goal.id, { progress_entries: [...kept, entry] });
  return { ok: true };
}

/** Sign off and close the shift, under the existing completion rules. */
export async function closeShift({ shift, note, medications = [], medLogs = [], handoff = "", signerName }) {
  const missing = shiftMissingDocs({
    shift,
    notes: note ? [note] : [],
    medLogs,
    medications,
  });
  if (missing.length > 0) {
    return { ok: false, error: `Cannot close this shift: ${missing.map((m) => m.label.toLowerCase()).join(", ")}.` };
  }
  if (!note) {
    return { ok: false, error: "Write the session note for this shift before closing it." };
  }
  if (!note.status || note.status === "Draft" || note.status === "Returned") {
    return { ok: false, error: "The session note for this shift still needs to be finished and submitted." };
  }
  if (!handoff.trim()) {
    return { ok: false, error: "Add the end-of-shift summary before closing." };
  }
  const now = new Date().toISOString();
  await base44.entities.ShiftSchedule.update(shift.id, {
    status: "Completed",
    handoff_summary: handoff.trim(),
    handoff_by: signerName,
    handoff_by_name: signerName,
    handoff_at: now,
    closeout_checked_at: now,
  });
  return { ok: true };
}

/** Working-timezone clock label for "charted at" style text. */
export const nowLabel = () => zonedTimeLabel();