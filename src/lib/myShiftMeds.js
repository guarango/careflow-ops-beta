/**
 * My Shift — medications due on a shift.
 *
 * A dose is one scheduled time of an Active scheduled Medication whose
 * schedule day and date range cover the shift date and whose time falls
 * inside the shift window. Charting writes a MedicationLog tagged with the
 * dose's scheduled_time so the same dose can only be charted once.
 */
import { base44 } from "@/api/base44Client";
import { weekdayOf } from "@/lib/myShift";

const toMinutes = (hhmm) => {
  const [h, m] = String(hhmm || "").split(":").map(Number);
  if (Number.isNaN(h)) return null;
  return h * 60 + (Number.isNaN(m) ? 0 : m);
};

function withinShift(time, shift) {
  const t = toMinutes(time);
  const s = toMinutes(shift?.start_time);
  const e = toMinutes(shift?.end_time);
  if (t == null || s == null || e == null) return true;
  if (e >= s) return t >= s && t <= e;
  return t >= s || t <= e; // overnight shift
}

export function medsForShift({ medications = [], shift, dateStr }) {
  if (!shift) return [];
  const weekday = weekdayOf(dateStr);
  return medications
    .filter((m) => m.client_id === shift.client_id && m.status === "Active" && !m.is_prn)
    .filter((m) => {
      const days = m.schedule_days || [];
      if (days.length && !days.includes(weekday)) return false;
      if (m.start_date && m.start_date > dateStr) return false;
      if (m.end_date && m.end_date < dateStr) return false;
      return true;
    })
    .flatMap((m) =>
      (m.scheduled_times || []).map((time) => ({ key: `${m.id}-${time}`, med: m, time }))
    )
    .filter((dose) => withinShift(dose.time, shift))
    .sort((a, b) => a.time.localeCompare(b.time));
}

export function prnMedsForClient({ medications = [], clientId, dateStr }) {
  return medications
    .filter((m) => m.client_id === clientId && m.status === "Active" && m.is_prn)
    .filter((m) => {
      if (m.start_date && m.start_date > dateStr) return false;
      if (m.end_date && m.end_date < dateStr) return false;
      return true;
    })
    .sort((a, b) => (a.medication_name || "").localeCompare(b.medication_name || ""));
}

/** The log that already charts this exact dose, if any. */
export function doseLogFor({ logs = [], clientId, medId, time, dateStr }) {
  return (
    logs.find(
      (l) =>
        l.client_id === clientId &&
        l.medication_id === medId &&
        l.date === dateStr &&
        (l.scheduled_time ? l.scheduled_time === time : l.time === time)
    ) || null
  );
}

export function medsSummary({ doses = [], logs = [], clientId, dateStr }) {
  const passed = doses.filter((d) =>
    doseLogFor({ logs, clientId, medId: d.med.id, time: d.time, dateStr })
  ).length;
  return { due: doses.length, passed };
}

/** True when the dose time is more than 30 minutes past and still uncharted. */
export function isDoseOverdue({ dateStr, time, now = new Date() }) {
  const t = toMinutes(time);
  if (t == null) return false;
  const [y, mo, d] = dateStr.split("-").map(Number);
  const scheduled = new Date(y, mo - 1, d, Math.floor(t / 60), t % 60, 0, 0);
  return now.getTime() - scheduled.getTime() > 30 * 60 * 1000;
}

const clockNow = (now) =>
  `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

const initialsOf = (name = "") =>
  name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

/** Write the outcome for one scheduled dose. */
export async function logMedicationDose({
  shift,
  client,
  med,
  time,
  status,
  reason = "",
  notes = "",
  qty = "1",
  eventTime = "",
  staffId,
  staffName,
}) {
  const now = new Date();
  const stamp = clockNow(now);
  const eventStamp = eventTime || stamp;
  const [y, mo, d] = String(shift.date).split("-").map(Number);
  const [eh, em] = eventStamp.split(":").map(Number);
  const givenAt = new Date(y, mo - 1, d, eh || 0, em || 0, 0, 0);
  const late = isDoseOverdue({ dateStr: shift.date, time, now: givenAt });
  return base44.entities.MedicationLog.create({
    medication_id: med.id,
    client_id: client?.id || shift.client_id,
    client_name: client ? `${client.first_name} ${client.last_name}` : shift.client_name,
    medication_name: med.medication_name,
    scheduled_time: time || "",
    date: shift.date,
    time: stamp,
    event_time: eventStamp,
    recorded_at: now.toISOString(),
    entered_by_name: staffName,
    administered_by: staffId || "",
    administered_by_name: staffName,
    staff_initials: initialsOf(staffName),
    status,
    reason: status === "Administered" ? "" : reason,
    notes,
    qty: qty || "1",
    signed: true,
    signed_by: staffName,
    signed_at: now.toISOString(),
    signature_timestamp: now.toISOString(),
    is_late: status === "Administered" && late,
    review_status: status === "Administered" ? null : "pending_review",
  });
}

/** Write a PRN administration, with the reason it was given. */
export async function logPrnMedication({ shift, client, med, reason, notes = "", staffId, staffName }) {
  const now = new Date();
  const stamp = clockNow(now);
  return base44.entities.MedicationLog.create({
    medication_id: med.id,
    client_id: client?.id || shift.client_id,
    client_name: client ? `${client.first_name} ${client.last_name}` : shift.client_name,
    medication_name: med.medication_name,
    scheduled_time: "",
    date: shift.date,
    time: stamp,
    event_time: stamp,
    recorded_at: now.toISOString(),
    entered_by_name: staffName,
    administered_by: staffId || "",
    administered_by_name: staffName,
    staff_initials: initialsOf(staffName),
    status: "Administered",
    prn_reason_given: reason,
    notes,
    qty: "1",
    signed: true,
    signed_by: staffName,
    signed_at: now.toISOString(),
    signature_timestamp: now.toISOString(),
  });
}