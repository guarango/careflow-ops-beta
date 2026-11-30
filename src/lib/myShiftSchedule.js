/**
 * My Shift — the day's scheduled events, grouped by scheduled time.
 *
 * A scheduled event is one time slot: every client on the DSP's shifts for
 * that date who has a dose (or a support) due at that time. Grouping keeps the
 * screen scannable while each client keeps their own charting controls.
 */
import { goalsForShift, sortShiftGoals } from "@/lib/myShift";
import { medsForShift, prnMedsForClient } from "@/lib/myShiftMeds";

export function noteForShift(notes = [], shiftId) {
  const forShift = notes.filter((n) => n.shift_id === shiftId);
  return forShift.find((n) => n.status !== "Returned") || forShift[0] || null;
}

function pushEntry(map, key, entry) {
  if (!map.has(key)) map.set(key, []);
  map.get(key).push(entry);
}

const clientOf = (clients, shift) => clients.find((c) => c.id === shift.client_id) || null;

/** [{ time, entries: [{ shift, client, note, doses }] }] sorted by time. */
export function medEvents({ shifts = [], clients = [], medications = [], notes = [], dateStr }) {
  const byTime = new Map();

  shifts.forEach((shift) => {
    const perTime = new Map();
    medsForShift({ medications, shift, dateStr }).forEach((dose) => {
      if (!perTime.has(dose.time)) perTime.set(dose.time, []);
      perTime.get(dose.time).push(dose);
    });
    perTime.forEach((doses, time) => {
      pushEntry(byTime, time, { shift, client: clientOf(clients, shift), note: noteForShift(notes, shift.id), doses });
    });
  });

  return [...byTime.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([time, entries]) => ({ time, entries }));
}

/** Clients with active PRN medications available this shift. */
export function prnEntries({ shifts = [], clients = [], medications = [], notes = [], dateStr }) {
  return shifts
    .map((shift) => ({
      shift,
      client: clientOf(clients, shift),
      note: noteForShift(notes, shift.id),
      prns: prnMedsForClient({ medications, clientId: shift.client_id, dateStr }),
    }))
    .filter((entry) => entry.prns.length > 0);
}

/** [{ time, entries: [{ shift, client, note, goals }] }] — untimed last. */
export function supportEvents({ shifts = [], clients = [], goals = [], notes = [], dateStr }) {
  const byTime = new Map();

  shifts.forEach((shift) => {
    const perTime = new Map();
    sortShiftGoals(goalsForShift({ goals, shift, dateStr })).forEach((goal) => {
      const time = goal.scheduled_time || "";
      if (!perTime.has(time)) perTime.set(time, []);
      perTime.get(time).push(goal);
    });
    perTime.forEach((list, time) => {
      pushEntry(byTime, time, { shift, client: clientOf(clients, shift), note: noteForShift(notes, shift.id), goals: list });
    });
  });

  return [...byTime.entries()]
    .sort(([a], [b]) => (a || "99:99").localeCompare(b || "99:99"))
    .map(([time, entries]) => ({ time, entries }));
}