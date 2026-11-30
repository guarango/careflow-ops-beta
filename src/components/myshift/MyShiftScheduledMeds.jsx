import React, { useMemo } from "react";
import { Pill } from "lucide-react";
import MyShiftEventGroup from "./MyShiftEventGroup";
import MyShiftClientLine from "./MyShiftClientLine";
import MyShiftClientDoses from "./MyShiftClientDoses";
import MyShiftClientPrn from "./MyShiftClientPrn";
import { medEvents, prnEntries } from "@/lib/myShiftSchedule";
import { doseLogFor, isDoseOverdue } from "@/lib/myShiftMeds";

function groupLabel(doses) {
  const names = [...new Set(doses.map((dose) => dose.med.medication_name))];
  if (names.length === 0) return "Medications";
  if (names.length <= 2) return names.join(" · ");
  return `${names.length} medications`;
}

const clientCount = (n) => `${n} client${n === 1 ? "" : "s"}`;

export default function MyShiftScheduledMeds({
  shifts = [],
  clients = [],
  medications = [],
  medLogs = [],
  notes = [],
  dateStr,
  staffId,
  staffName,
  onChanged,
}) {
  const groups = useMemo(
    () => medEvents({ shifts, clients, medications, notes, dateStr }),
    [shifts, clients, medications, notes, dateStr]
  );
  const prns = useMemo(
    () => prnEntries({ shifts, clients, medications, notes, dateStr }),
    [shifts, clients, medications, notes, dateStr]
  );

  const scored = groups.map((group) => {
    const doses = group.entries.flatMap((entry) =>
      entry.doses.map((dose) => ({ dose, clientId: entry.shift.client_id }))
    );
    const passed = doses.filter(({ dose, clientId }) =>
      doseLogFor({ logs: medLogs, clientId, medId: dose.med.id, time: dose.time, dateStr })
    ).length;
    const overdue = doses.some(
      ({ dose, clientId }) =>
        !doseLogFor({ logs: medLogs, clientId, medId: dose.med.id, time: dose.time, dateStr }) &&
        isDoseOverdue({ dateStr, time: dose.time })
    );
    return { ...group, doses, passed, overdue };
  });

  const totalDue = scored.reduce((sum, group) => sum + group.doses.length, 0);
  const totalPassed = scored.reduce((sum, group) => sum + group.passed, 0);

  return (
    <section className="space-y-2">
      <div className="flex items-end justify-between gap-2">
        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
          <Pill className="h-3.5 w-3.5" /> Scheduled medications
        </p>
        {totalDue > 0 && (
          <p className="text-[11px] text-muted-foreground">
            {totalPassed} of {totalDue} charted
          </p>
        )}
      </div>

      {scored.length === 0 && prns.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-card py-6 text-center text-xs text-muted-foreground">
          No meds due this shift
        </p>
      ) : (
        <div className="space-y-2">
          {scored.map((group) => (
            <MyShiftEventGroup
              key={group.time}
              time={group.time}
              label={groupLabel(group.doses.map((item) => item.dose))}
              meta={`${clientCount(group.entries.length)} · ${group.passed} of ${group.doses.length} charted`}
              complete={group.passed === group.doses.length}
              overdue={group.overdue}
            >
              {group.entries.map((entry) => (
                <div key={entry.shift.id} className="space-y-2 rounded-xl border border-border bg-card p-2.5">
                  <MyShiftClientLine client={entry.client} shift={entry.shift} />
                  <MyShiftClientDoses
                    shift={entry.shift}
                    client={entry.client}
                    doses={entry.doses}
                    medLogs={medLogs}
                    dateStr={dateStr}
                    staffId={staffId}
                    staffName={staffName}
                    onChanged={onChanged}
                  />
                </div>
              ))}
            </MyShiftEventGroup>
          ))}

          {prns.length > 0 && (
            <MyShiftEventGroup
              time="PRN"
              label="As-needed medications"
              meta={`${clientCount(prns.length)} · chart when given`}
            >
              {prns.map((entry) => (
                <div key={entry.shift.id} className="space-y-2 rounded-xl border border-border bg-card p-2.5">
                  <MyShiftClientLine client={entry.client} shift={entry.shift} />
                  <MyShiftClientPrn
                    shift={entry.shift}
                    client={entry.client}
                    prns={entry.prns}
                    medLogs={medLogs}
                    dateStr={dateStr}
                    staffId={staffId}
                    staffName={staffName}
                    onChanged={onChanged}
                  />
                </div>
              ))}
            </MyShiftEventGroup>
          )}
        </div>
      )}
    </section>
  );
}