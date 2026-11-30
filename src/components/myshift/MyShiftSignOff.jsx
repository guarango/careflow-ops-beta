import React from "react";
import { PenLine } from "lucide-react";
import MyShiftSignOffRow from "./MyShiftSignOffRow";
import { noteForShift } from "@/lib/myShiftSchedule";

export default function MyShiftSignOff({
  shifts = [],
  clients = [],
  goals = [],
  notes = [],
  medications = [],
  medLogs = [],
  staffName,
  dateStr,
  onChanged,
}) {
  return (
    <section className="space-y-2">
      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
        <PenLine className="h-3.5 w-3.5" /> Shift sign-off
      </p>

      <div className="space-y-2">
        {shifts.map((shift) => (
          <MyShiftSignOffRow
            key={shift.id}
            shift={shift}
            client={clients.find((c) => c.id === shift.client_id) || null}
            goals={goals}
            note={noteForShift(notes, shift.id)}
            medications={medications}
            medLogs={medLogs}
            staffName={staffName}
            dateStr={dateStr}
            onChanged={onChanged}
          />
        ))}
      </div>
    </section>
  );
}